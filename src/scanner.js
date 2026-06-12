import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import dns from "node:dns/promises";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const rootDir = fileURLToPath(new URL("..", import.meta.url));
let ouiVendorsPromise;
let activeScanPromise;
let nmapCommandPromise;
const COMMON_PORTS = [
  20, 21, 22, 23, 25, 53, 80, 110, 123, 135, 139, 143, 389, 443, 445, 465,
  500, 515, 548, 554, 587, 631, 993, 995, 1433, 1521, 1723, 1883, 2049, 3000,
  3306, 3389, 5000, 5432, 5900, 5985, 6379, 8000, 8080, 8443, 9000, 9100
];

const PORT_LABELS = {
  20: "FTP data",
  21: "FTP",
  22: "SSH",
  23: "Telnet",
  25: "SMTP",
  53: "DNS",
  80: "HTTP",
  110: "POP3",
  123: "NTP",
  135: "MS RPC",
  139: "NetBIOS",
  143: "IMAP",
  389: "LDAP",
  443: "HTTPS",
  445: "SMB",
  465: "SMTPS",
  500: "IKE",
  515: "LPD print",
  548: "AFP",
  554: "RTSP",
  587: "SMTP submit",
  631: "IPP print",
  993: "IMAPS",
  995: "POP3S",
  1433: "SQL Server",
  1521: "Oracle DB",
  1723: "PPTP",
  1883: "MQTT",
  2049: "NFS",
  3000: "Dev server",
  3306: "MySQL",
  3389: "RDP",
  4173: "Local scanner",
  4174: "Local scanner",
  5000: "UPnP/dev",
  5432: "Postgres",
  5900: "VNC",
  5985: "WinRM",
  6379: "Redis",
  8000: "HTTP alt",
  8080: "HTTP proxy",
  8443: "HTTPS alt",
  9000: "App server",
  9100: "JetDirect"
};

function now() {
  return new Date().toISOString();
}

function getHistoryPath() {
  const dataDir = process.env.SCANNER_DATA_DIR || join(rootDir, ".scanner-data");
  return join(dataDir, "devices.json");
}

function emptyDevice(ip) {
  return {
    ip,
    mac: "",
    name: "",
    hostName: "",
    operatingSystem: "",
    hardwareVersion: "",
    type: "Generic",
    model: "",
    vendor: "",
    isLocal: false,
    status: "seen",
    ports: []
  };
}

async function run(command, args = [], options = {}) {
  try {
    const { stdout, stderr } = await execFileAsync(command, args, {
      timeout: options.timeout || 5000,
      maxBuffer: 1024 * 1024
    });
    return { ok: true, stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (error) {
    return {
      ok: false,
      code: error.code || "",
      stdout: String(error.stdout || "").trim(),
      stderr: String(error.stderr || error.message || "").trim()
    };
  }
}

async function resolveNmapCommand() {
  const windowsProgramFiles = [
    process.env.ProgramFiles,
    process.env["ProgramFiles(x86)"]
  ]
    .filter(Boolean)
    .map((directory) => join(directory, "Nmap", "nmap.exe"));
  const candidates = [
    process.env.NMAP_PATH,
    "/opt/homebrew/bin/nmap",
    "/usr/local/bin/nmap",
    "/usr/bin/nmap",
    ...windowsProgramFiles,
    "nmap"
  ].filter(Boolean);

  for (const command of [...new Set(candidates)]) {
    const result = await run(command, ["--version"], { timeout: 4000 });
    if (result.ok && /Nmap version/i.test(result.stdout)) return command;
  }

  return "";
}

async function runNmap(args, options = {}) {
  nmapCommandPromise ||= resolveNmapCommand();
  const command = await nmapCommandPromise;
  if (!command) {
    return {
      ok: false,
      code: "NMAP_NOT_FOUND",
      stdout: "",
      stderr: "Nmap was not found."
    };
  }
  return run(command, args, options);
}

function privateIPv4ToCidr(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) return null;
  if (parts[0] === 10) return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  if (parts[0] === 192 && parts[1] === 168) return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
}

function getActiveInterfaces() {
  const interfaces = os.networkInterfaces();
  return Object.entries(interfaces).flatMap(([name, values = []]) =>
    values
      .filter((value) => value.family === "IPv4" && !value.internal)
      .map((value) => ({
        name,
        address: value.address,
        netmask: value.netmask,
        mac: value.mac,
        cidr: value.cidr || privateIPv4ToCidr(value.address)
      }))
  );
}

function parseArpTable(output) {
  const devices = new Map();
  const ipRegex = /\((\d{1,3}(?:\.\d{1,3}){3})\)|^(\d{1,3}(?:\.\d{1,3}){3})\s+/;
  const macRegex = /([0-9a-f]{1,2}(?::[0-9a-f]{1,2}){5}|[0-9a-f]{2}(?:-[0-9a-f]{2}){5})/i;

  for (const line of output.split(/\r?\n/)) {
    const ipMatch = line.match(ipRegex);
    if (!ipMatch) continue;

    const ip = ipMatch[1] || ipMatch[2];
    const macMatch = line.match(macRegex);
    const mac = macMatch ? normalizeMac(macMatch[1]) : "";
    const arpName = line.match(/^([^\s]+)\s+\(/)?.[1] || "";
    if (!isUsefulMac(mac)) continue;

    if (!devices.has(ip)) {
      devices.set(ip, {
        ...emptyDevice(ip),
        mac,
        name: arpName === "?" ? "" : arpName,
        hostName: arpName === "?" ? "" : arpName,
        type: inferDeviceType({ ip, mac })
      });
    } else if (mac) {
      devices.get(ip).mac = mac;
    }
  }

  return devices;
}

function isUsefulMac(mac) {
  return Boolean(
    mac &&
      mac !== "ff:ff:ff:ff:ff:ff" &&
      mac !== "00:00:00:00:00:00" &&
      !mac.startsWith("01:00:5e")
  );
}

function parseNmapPingScan(output) {
  const devices = new Map();
  let current = null;

  for (const line of output.split(/\r?\n/)) {
    const reportMatch =
      line.match(/^Nmap scan report for (.+) \((\d{1,3}(?:\.\d{1,3}){3})\)$/) ||
      line.match(/^Nmap scan report for (\d{1,3}(?:\.\d{1,3}){3})$/);

    if (reportMatch) {
      const ip = reportMatch[2] || reportMatch[1];
      const name = reportMatch[2] ? reportMatch[1] : "";
      current = {
        ...emptyDevice(ip),
        name,
        hostName: name,
        status: "online",
        source: "nmap"
      };
      devices.set(ip, current);
      continue;
    }

    if (!current) continue;

    const macMatch = line.match(/^MAC Address:\s+([0-9A-F:]{17})\s*(?:\((.+)\))?/i);
    if (macMatch) {
      current.mac = normalizeMac(macMatch[1]);
      current.vendor = macMatch[2] || "";
    }
  }

  return devices;
}

function normalizeMac(mac) {
  return mac
    .replaceAll("-", ":")
    .split(":")
    .map((part) => part.padStart(2, "0"))
    .join(":")
    .toLowerCase();
}

function isPrivateMac(mac) {
  const firstByte = Number.parseInt(mac.split(":")[0], 16);
  return Number.isFinite(firstByte) && Boolean(firstByte & 2);
}

async function loadOuiVendors() {
  if (ouiVendorsPromise) return ouiVendorsPromise;
  ouiVendorsPromise = (async () => {
    const candidates = [
      process.env.NMAPDIR && join(process.env.NMAPDIR, "nmap-mac-prefixes"),
      "/opt/homebrew/share/nmap/nmap-mac-prefixes",
      "/usr/local/share/nmap/nmap-mac-prefixes",
      "/usr/share/nmap/nmap-mac-prefixes"
    ].filter(Boolean);

    for (const path of candidates) {
      try {
        const raw = await readFile(path, "utf8");
        const vendors = new Map();
        for (const line of raw.split(/\r?\n/)) {
          if (!/^[0-9A-Fa-f]{6}\s+/.test(line)) continue;
          const [prefix, ...vendor] = line.trim().split(/\s+/);
          vendors.set(prefix.toUpperCase(), vendor.join(" "));
        }
        return vendors;
      } catch {
        // Try the next standard Nmap data location.
      }
    }
    return new Map();
  })();
  return ouiVendorsPromise;
}

async function vendorFromMac(mac) {
  if (!isUsefulMac(mac) || isPrivateMac(mac)) return "";
  const prefix = mac.replaceAll(":", "").slice(0, 6).toUpperCase();
  return (await loadOuiVendors()).get(prefix) || "";
}

function inferDeviceType(device) {
  if (!device.ip) return "Generic";
  const lastOctet = Number(device.ip.split(".").at(-1));
  if (lastOctet === 1 || lastOctet === 254) return "Router / gateway";

  const hint = [
    device.name,
    device.hostName,
    device.model,
    device.vendor,
    device.operatingSystem,
    device.hardwareVersion
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const ports = device.servicePorts || device.ports || [];

  if (/router|gateway|access point|wireless ap|firewall|mesh|wi-?fi extender|switch/.test(hint)) {
    return "Network infrastructure";
  }
  if (
    /printer|jetdirect|laserjet|officejet|deskjet|brother|canon|epson|xerox|lexmark|ricoh|konica|minolta/.test(
      hint
    ) ||
    ports.some((port) => [515, 631, 9100].includes(port))
  ) {
    return "Printer";
  }
  if (/iphone|android|pixel|galaxy|oneplus|phone|mobile|oppo|vivo|redmi/.test(hint)) return "Mobile";
  if (/ipad|tablet|kindle/.test(hint)) return "Tablet";
  if (/macbook|laptop|notebook|thinkpad|latitude|inspiron|elitebook|surface book/.test(hint)) return "Laptop";
  if (/imac|mac mini|mac studio|desktop|workstation|windows pc/.test(hint)) return "Desktop";
  if (/apple ?tv|chromecast|fire ?tv|roku|television|smart ?tv|media player/.test(hint)) return "TV / media";
  if (/synology|qnap|network storage|\bnas\b/.test(hint)) return "Network storage";
  if (/camera|doorbell|thermostat|smart plug|homepod|alexa|amazon echo|iot|mqtt/.test(hint)) {
    return "Smart device";
  }
  if (/server/.test(hint) || ports.some((port) => [2049, 3306, 5432, 5985].includes(port))) return "Server";
  if (/computer|macos|windows|linux/.test(hint) || ports.some((port) => [445, 548, 5900].includes(port))) {
    return "Computer";
  }
  return "Generic";
}

async function reverseLookup(ip) {
  try {
    const names = await dns.reverse(ip);
    return names[0] || "";
  } catch {
    return "";
  }
}

function decodeXml(value = "") {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function parseXmlAttributes(source = "") {
  const attributes = {};
  for (const match of source.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    attributes[match[1]] = decodeXml(match[2]);
  }
  return attributes;
}

function typeFromFingerprint({ deviceType, ports, product }) {
  const hint = `${deviceType} ${product}`.toLowerCase();
  if (/router|switch|bridge|access point|wap|firewall/.test(hint)) return "Network infrastructure";
  if (/printer|jetdirect|cups/.test(hint) || ports.some((port) => [515, 631, 9100].includes(port))) return "Printer";
  if (/phone|mobile/.test(hint)) return "Mobile";
  if (/tablet/.test(hint)) return "Tablet";
  if (/laptop|notebook/.test(hint)) return "Laptop";
  if (/media|television|streaming/.test(hint) || ports.some((port) => [8008, 8009, 8060].includes(port))) {
    return "TV / media";
  }
  if (/storage|nas/.test(hint)) return "Network storage";
  if (/computer|workstation|server/.test(hint) || ports.includes(445) || ports.includes(548)) return "Computer";
  return "";
}

function modelFromServices(services) {
  const serviceSoftware = /^(apache|nginx|openssh|dropbear|dnsmasq|samba|microsoft|lighttpd|miniupnp|upnp|httpd|sshd|cups)/i;
  return (
    services
      .map((service) => service.product || "")
      .find((product) => product && !serviceSoftware.test(product)) || ""
  );
}

async function fingerprintDevice(device) {
  if (device.status !== "online" || device.isLocal) return;

  const ports = "22,53,80,139,443,445,515,548,554,631,8008,8009,8060,9100,62078";
  const result = await runNmap(
    ["-Pn", "-sV", "--version-light", "--host-timeout", "12s", "-p", ports, "-oX", "-", device.ip],
    { timeout: 15000 }
  );
  if (!result.stdout.includes("<nmaprun")) return;

  const hostname = result.stdout.match(/<hostname\s+([^>]+)>/)?.[1];
  if (hostname) {
    const parsed = parseXmlAttributes(hostname);
    device.hostName ||= parsed.name || "";
    device.name ||= parsed.name || "";
  }

  const openPorts = [];
  const services = [];
  for (const portMatch of result.stdout.matchAll(/<port\s+([^>]+)>([\s\S]*?)<\/port>/g)) {
    if (!/<state\s+[^>]*state="open"/.test(portMatch[2])) continue;
    const port = Number(parseXmlAttributes(portMatch[1]).portid);
    if (port) openPorts.push(port);
    const serviceTag = portMatch[2].match(/<service\s+([^>]+)\/?>/)?.[1];
    if (serviceTag) services.push(parseXmlAttributes(serviceTag));
  }

  const product = services.map((service) => service.product).find(Boolean) || "";
  const model = modelFromServices(services);
  const version = model
    ? services.find((service) => service.product === model)?.version || ""
    : "";
  const osType = services.map((service) => service.ostype).find(Boolean) || "";
  const deviceType = services.map((service) => service.devicetype).find(Boolean) || "";
  const fingerprintType = typeFromFingerprint({ deviceType, ports: openPorts, product });

  if (fingerprintType) device.type = fingerprintType;
  device.operatingSystem ||= osType;
  device.model ||= model;
  device.hardwareVersion ||= version;
  device.servicePorts = openPorts;
}

function checkPort(host, port, timeout = 650) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const started = performance.now();

    function finish(open) {
      if (done) return;
      done = true;
      socket.destroy();
      resolve({
        port,
        service: PORT_LABELS[port] || "Unknown",
        open,
        latencyMs: open ? Number((performance.now() - started).toFixed(1)) : null
      });
    }

    socket.setTimeout(timeout);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}

async function runLimited(items, limit, worker) {
  const results = [];
  let index = 0;

  async function next() {
    while (index < items.length) {
      const item = items[index++];
      results.push(await worker(item));
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
  return results;
}

function parsePorts(ports) {
  if (Array.isArray(ports)) {
    return ports.map(Number).filter((port) => port > 0 && port <= 65535);
  }

  if (typeof ports !== "string") return COMMON_PORTS;

  const parsed = new Set();
  for (const token of ports.split(",")) {
    const trimmed = token.trim();
    if (!trimmed) continue;
    if (trimmed.includes("-")) {
      const [start, end] = trimmed.split("-").map(Number);
      if (start > 0 && end <= 65535 && end >= start && end - start <= 500) {
        for (let port = start; port <= end; port += 1) parsed.add(port);
      }
    } else {
      const port = Number(trimmed);
      if (port > 0 && port <= 65535) parsed.add(port);
    }
  }

  return parsed.size ? [...parsed] : COMMON_PORTS;
}

function portReportItem(port, latencyMs = null) {
  const [exposure = "Unknown", description = "Unidentified TCP service"] = PORT_EXPOSURE[port] || [];
  return {
    port,
    service: PORT_LABELS[port] || "Unknown",
    open: true,
    latencyMs,
    exposure,
    description
  };
}

async function scanAllPortsWithNmap(host) {
  const result = await runNmap(
    [
      "-Pn",
      "-sT",
      "-T4",
      "--max-retries",
      "1",
      "--host-timeout",
      "90s",
      "-p-",
      "-oX",
      "-",
      host
    ],
    { timeout: 100000 }
  );

  if (!result.stdout.includes("<nmaprun")) {
    if (result.code === "NMAP_NOT_FOUND") {
      throw new Error("Nmap was not found. Install it with `brew install nmap`, then reopen LANScope.");
    }
    const detail = result.stderr.split(/\r?\n/).filter(Boolean).at(-1);
    throw new Error(
      detail
        ? `Nmap could not complete the all-port scan: ${detail}`
        : "Nmap could not complete the all-port scan. Confirm that the target is reachable."
    );
  }

  const openPorts = [];
  for (const match of result.stdout.matchAll(/<port\s+[^>]*portid="(\d+)"[^>]*>([\s\S]*?)<\/port>/g)) {
    if (!/<state\s+[^>]*state="open"/.test(match[2])) continue;
    openPorts.push(portReportItem(Number(match[1])));
  }

  return openPorts.sort((a, b) => a.port - b.port);
}

async function pingSubnet(interfaceInfo) {
  const base = interfaceInfo.address.split(".").slice(0, 3).join(".");
  const targets = Array.from({ length: 254 }, (_, index) => `${base}.${index + 1}`);
  const platform = os.platform();

  await runLimited(targets, 64, async (ip) => {
    if (ip === interfaceInfo.address) return;
    if (platform === "win32") {
      await run("ping", ["-n", "1", "-w", "350", ip], { timeout: 900 });
    } else {
      await run("ping", ["-c", "1", "-W", "1", ip], { timeout: 1200 });
    }
  });
}

async function pingHost(ip) {
  const platform = os.platform();
  const args = platform === "win32" ? ["-n", "1", "-w", "700"] : ["-c", "1", "-W", "1"];

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const result = await run("ping", [...args, ip], { timeout: 1600 });
    const output = `${result.stdout}\n${result.stderr}`;
    const responded =
      platform === "win32"
        ? result.ok && /TTL=/i.test(output)
        : result.ok && /1 packets received|1 received|bytes from/i.test(output);

    if (responded) {
      return { online: true, attempts: attempt };
    }
  }

  return { online: false, attempts: 4 };
}

async function getArpDevices() {
  const arp = await run("arp", ["-an"], { timeout: 5000 });
  return parseArpTable(`${arp.stdout}\n${arp.stderr}`);
}

async function getNmapDevices(interfaces) {
  const devices = new Map();

  await runLimited(interfaces, 2, async (interfaceInfo) => {
    const target = interfaceInfo.cidr || privateIPv4ToCidr(interfaceInfo.address);
    if (!target) return;

    const scan = await runNmap(["-sn", target], { timeout: 25000 });
    if (!scan.ok && !scan.stdout) return;

    for (const [ip, device] of parseNmapPingScan(scan.stdout).entries()) {
      devices.set(ip, device);
    }
  });

  return devices;
}

async function readHistorySnapshot() {
  try {
    const raw = await readFile(getHistoryPath(), "utf8");
    const parsed = JSON.parse(raw);
    return {
      networkId: parsed.networkId || "",
      updatedAt: parsed.updatedAt || "",
      devices: Array.isArray(parsed.devices) ? parsed.devices : []
    };
  } catch {
    return {
      networkId: "",
      updatedAt: "",
      devices: []
    };
  }
}

function sortDevices(devices) {
  return [...devices].sort((a, b) => a.ip.localeCompare(b.ip, undefined, { numeric: true }));
}

export async function getSavedDevices() {
  const snapshot = await readHistorySnapshot();
  const { networkId } = await getNetworkContext();
  if (!snapshot.networkId || snapshot.networkId !== networkId) {
    await writeHistory([], networkId);
    return {
      networkId,
      reset: Boolean(snapshot.updatedAt || snapshot.devices.length),
      updatedAt: "",
      deviceCount: 0,
      onlineCount: 0,
      devices: []
    };
  }
  const devices = sortDevices(snapshot.devices.filter((device) => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(device.ip || "")));

  return {
    networkId,
    reset: false,
    updatedAt: snapshot.updatedAt,
    deviceCount: devices.length,
    onlineCount: devices.filter((device) => device.status === "online").length,
    devices
  };
}

async function writeHistory(devices, networkId = "") {
  const historyPath = getHistoryPath();
  const temporaryPath = `${historyPath}.${process.pid}.tmp`;
  await mkdir(dirname(historyPath), { recursive: true });
  await writeFile(
    temporaryPath,
    JSON.stringify(
      {
        networkId,
        updatedAt: now(),
        devices
      },
      null,
      2
    )
  );
  await rename(temporaryPath, historyPath);
}

function mergeDevice(target, source) {
  for (const key of ["mac", "name", "hostName", "operatingSystem", "hardwareVersion", "type", "model", "vendor", "source"]) {
    if (!target[key] && source[key]) target[key] = source[key];
  }

  if (source.status === "online") target.status = "online";
  if (source.ports?.length) target.ports = source.ports;
  return target;
}

async function getLocalSystemDetails() {
  const platform = os.platform();
  const details = {
    hostName: os.hostname(),
    operatingSystem: `${os.type()} ${os.release()}`,
    hardwareVersion: os.arch(),
    model: "",
    chip: ""
  };

  if (platform === "darwin") {
    const [product, version, build, model, hardwareProfile] = await Promise.all([
      run("sw_vers", ["-productName"]),
      run("sw_vers", ["-productVersion"]),
      run("sw_vers", ["-buildVersion"]),
      run("sysctl", ["-n", "hw.model"]),
      run("system_profiler", ["SPHardwareDataType", "-json"], { timeout: 10000 })
    ]);

    details.operatingSystem = [product.stdout, version.stdout, build.stdout && `(${build.stdout})`].filter(Boolean).join(" ");
    details.hardwareVersion = model.stdout || details.hardwareVersion;
    try {
      const hardware = JSON.parse(hardwareProfile.stdout).SPHardwareDataType?.[0] || {};
      details.model = hardware.machine_name || "";
      details.hardwareVersion = hardware.machine_model || details.hardwareVersion;
      details.chip = hardware.chip_type || "";
    } catch {
      // Keep the sysctl fallback when system_profiler is unavailable.
    }
  }

  return details;
}

function mergeLocalDevice(target, interfaceInfo, localDetails) {
  const localDevice = {
    ...target,
    ip: interfaceInfo.address,
    mac: interfaceInfo.mac || target.mac,
    name: localDetails.hostName,
    hostName: localDetails.hostName,
    type: "Computer",
    model: localDetails.model,
    operatingSystem: localDetails.operatingSystem,
    hardwareVersion: [localDetails.hardwareVersion, localDetails.chip].filter(Boolean).join(" · "),
    vendor: "Apple",
    isLocal: true,
    status: "online",
    ports: target.ports || []
  };
  localDevice.type = inferDeviceType(localDevice);
  return localDevice;
}

async function getGateway() {
  const platform = os.platform();
  if (platform === "darwin") {
    const route = await run("route", ["-n", "get", "default"]);
    const match = route.stdout.match(/gateway:\s+([^\s]+)/);
    return match ? match[1] : "";
  }

  if (platform === "linux") {
    const route = await run("ip", ["route", "show", "default"]);
    const match = route.stdout.match(/default via\s+([^\s]+)/);
    return match ? match[1] : "";
  }

  if (platform === "win32") {
    const ipconfig = await run("ipconfig", []);
    const match = ipconfig.stdout.match(/Default Gateway[ .]*:\s*([0-9.]+)/i);
    return match ? match[1] : "";
  }

  return "";
}

async function getMacWifiDevice() {
  const ports = await run("networksetup", ["-listallhardwareports"]);
  const blocks = ports.stdout.split(/\n\s*\n/);

  for (const block of blocks) {
    if (!/Hardware Port:\s*Wi-Fi/i.test(block)) continue;
    return block.match(/Device:\s*(\S+)/)?.[1] || "en0";
  }

  return "en0";
}

async function getMacWifiInfo() {
  const device = await getMacWifiDevice();
  const networksetup = await run("networksetup", ["-getairportnetwork", device]);
  const airport = await run(
    "/System/Library/PrivateFrameworks/Apple80211.framework/Versions/Current/Resources/airport",
    ["-I"],
    { timeout: 4000 }
  );
  const ssid = networksetup.stdout.match(/Current Wi-Fi Network:\s*(.+)$/)?.[1] || "";
  const fields = {};

  for (const line of airport.stdout.split(/\r?\n/)) {
    const [key, ...value] = line.trim().split(":");
    if (key && value.length) fields[key.trim()] = value.join(":").trim();
  }

  return {
    ssid: ssid || fields.SSID || "",
    adapter: device,
    bssid: fields.BSSID || "",
    channel: fields.channel || "",
    signal: fields.agrCtlRSSI ? `${fields.agrCtlRSSI} dBm` : "",
    noise: fields.agrCtlNoise ? `${fields.agrCtlNoise} dBm` : "",
    txRate: fields.lastTxRate ? `${fields.lastTxRate} Mbps` : "",
    security: fields.link || "",
    rawAvailable: Boolean(networksetup.ok || airport.ok)
  };
}

async function getLinuxWifiInfo() {
  const iwgetid = await run("iwgetid", ["-r"]);
  const iwconfig = await run("iwconfig", []);
  const ssid = iwgetid.stdout;
  const signal = iwconfig.stdout.match(/Signal level=([^\s]+)/)?.[1] || "";
  const txRate = iwconfig.stdout.match(/Bit Rate[=:]([^\s]+ [^\s]+)/)?.[1] || "";
  const channel = iwconfig.stdout.match(/Channel:(\d+)/)?.[1] || "";

  return {
    ssid,
    bssid: iwconfig.stdout.match(/Access Point:\s*([0-9A-F:]+)/i)?.[1] || "",
    channel,
    signal,
    noise: "",
    txRate,
    security: "",
    rawAvailable: Boolean(iwgetid.ok || iwconfig.ok)
  };
}

async function getWindowsWifiInfo() {
  const wlan = await run("netsh", ["wlan", "show", "interfaces"]);
  const fields = {};
  for (const line of wlan.stdout.split(/\r?\n/)) {
    const [key, ...value] = line.trim().split(":");
    if (key && value.length) fields[key.trim().toLowerCase()] = value.join(":").trim();
  }

  return {
    ssid: fields.ssid || "",
    bssid: fields.bssid || "",
    channel: fields.channel || "",
    signal: fields.signal || "",
    noise: "",
    txRate: fields["receive rate (mbps)"] ? `${fields["receive rate (mbps)"]} Mbps` : "",
    security: fields.authentication || "",
    rawAvailable: wlan.ok
  };
}

async function getWifiInfo() {
  const platform = os.platform();
  if (platform === "darwin") return getMacWifiInfo();
  if (platform === "linux") return getLinuxWifiInfo();
  if (platform === "win32") return getWindowsWifiInfo();

  return {
    ssid: "",
    bssid: "",
    channel: "",
    signal: "",
    noise: "",
    txRate: "",
    security: "",
    rawAvailable: false
  };
}

function createNetworkId({ gateway, gatewayMac, interfaces, wifi }) {
  const radioIdentity = wifi?.bssid
    ? `bssid:${wifi.bssid.toLowerCase()}`
    : wifi?.ssid
      ? `ssid:${wifi.ssid}`
      : "radio:unknown";
  const networks = interfaces
    .map((item) => privateIPv4ToCidr(item.address) || item.cidr || item.address)
    .filter(Boolean)
    .sort()
    .join(",");
  return [
    radioIdentity,
    `gateway:${gateway || "none"}`,
    `gateway-mac:${gatewayMac || "unknown"}`,
    `networks:${networks || "none"}`
  ].join("|");
}

async function getNetworkContext() {
  const [gateway, wifi] = await Promise.all([getGateway(), getWifiInfo()]);
  const interfaces = getActiveInterfaces();
  const gatewayMac = gateway ? (await getArpDevices()).get(gateway)?.mac || "" : "";
  return {
    gateway,
    gatewayMac,
    wifi,
    interfaces,
    networkId: createNetworkId({ gateway, gatewayMac, interfaces, wifi })
  };
}

export async function getNetworkSummary() {
  const { gateway, wifi, interfaces, networkId } = await getNetworkContext();

  return {
    scannedAt: now(),
    hostname: os.hostname(),
    platform: `${os.type()} ${os.release()}`,
    gateway,
    interfaces,
    wifi,
    networkId,
    commonPorts: COMMON_PORTS
  };
}

async function performLocalNetworkScan({ deep = false } = {}) {
  const startedAt = now();
  const startedTime = performance.now();
  const { gateway, interfaces, networkId } = await getNetworkContext();
  const devices = new Map();
  const historySnapshot = await readHistorySnapshot();
  const historyDevices = historySnapshot.networkId === networkId ? historySnapshot.devices : [];
  const previousByIp = new Map(historyDevices.map((device) => [device.ip, device]));

  // A scan is a fresh snapshot. Clear persisted rows before discovery begins.
  await writeHistory([], networkId);

  const [nmapDevices, localDetails] = await Promise.all([
    getNmapDevices(interfaces),
    getLocalSystemDetails()
  ]);

  for (const [ip, device] of nmapDevices.entries()) {
    devices.set(ip, mergeDevice(devices.get(ip) || emptyDevice(ip), device));
  }

  if (!nmapDevices.size) {
    await Promise.all(interfaces.map((item) => pingSubnet(item)));
  }

  const arpDevices = await getArpDevices();

  for (const [ip, device] of arpDevices.entries()) {
    devices.set(ip, mergeDevice(devices.get(ip) || emptyDevice(ip), device));
  }

  for (const interfaceInfo of interfaces) {
    devices.set(
      interfaceInfo.address,
      mergeLocalDevice(devices.get(interfaceInfo.address) || emptyDevice(interfaceInfo.address), interfaceInfo, localDetails)
    );
  }

  if (gateway && devices.has(gateway)) {
    const router = devices.get(gateway);
    router.type = "Router / gateway";
    router.status = "online";
  }

  const list = sortDevices([...devices.values()].filter((device) => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(device.ip)));

  await runLimited(list, 48, async (device) => {
    const ping = await pingHost(device.ip);
    device.pingAttempts = ping.attempts;

    if (ping.online) {
      device.status = "online";
      device.source = device.source || "ping";
    } else if (device.source !== "nmap") {
      device.status = "offline";
    }
  });

  await runLimited(
    list.filter((device) => device.status === "online"),
    4,
    fingerprintDevice
  );

  await runLimited(list, 20, async (device) => {
    device.name ||= await reverseLookup(device.ip);
    device.hostName ||= device.name;
    device.vendor ||= await vendorFromMac(device.mac);
    if (device.model === device.vendor) device.model = "";
    if (device.hardwareVersion === device.vendor) device.hardwareVersion = "";
    device.operatingSystem ||= device.isLocal ? localDetails.operatingSystem : "";
    device.type = inferDeviceType(device);
    device.status = device.status === "online" ? "online" : "offline";
    device.lastSeen = device.status === "online" ? startedAt : device.lastSeen;
    device.firstSeen ||= startedAt;
  });

  if (deep) {
    await runLimited(list, 8, async (device) => {
      const ports = await scanPortsForHost(device.ip, COMMON_PORTS);
      device.ports = ports.openPorts;
      if (device.ports.length) device.status = "online";
    });
  }

  await writeHistory(
    list.map((device) => ({
      ...device,
      ports: []
    })),
    networkId
  );

  const onlineDevices = list.filter((device) => device.status === "online");
  const typeCounts = Object.entries(
    list.reduce((counts, device) => {
      counts[device.type] = (counts[device.type] || 0) + 1;
      return counts;
    }, {})
  )
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));

  return {
    startedAt,
    finishedAt: now(),
    durationMs: Math.round(performance.now() - startedTime),
    networkId,
    deviceCount: list.length,
    onlineCount: onlineDevices.length,
    offlineCount: list.length - onlineDevices.length,
    newCount: list.filter((device) => !previousByIp.has(device.ip)).length,
    recoveredCount: list.filter(
      (device) => device.status === "online" && previousByIp.get(device.ip)?.status === "offline"
    ).length,
    wentOfflineCount: list.filter(
      (device) => device.status === "offline" && previousByIp.get(device.ip)?.status === "online"
    ).length,
    network: privateIPv4ToCidr(interfaces[0]?.address || "") || interfaces[0]?.cidr || "",
    typeCounts,
    devices: list
  };
}

export async function scanLocalNetwork(options = {}) {
  if (activeScanPromise) return activeScanPromise;
  activeScanPromise = performLocalNetworkScan(options);
  try {
    return await activeScanPromise;
  } finally {
    activeScanPromise = null;
  }
}

const STANDARD_SPEED_DURATION_SECONDS = 8;

async function measureLatencySamples(count = 6, deadline = 0, onSample = null) {
  const samples = [];
  for (let index = 0; index < count || (deadline && Date.now() < deadline); index += 1) {
    const started = performance.now();
    try {
      const response = await fetch(`https://speed.cloudflare.com/cdn-cgi/trace?t=${Date.now()}-${index}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000)
      });
      if (response.ok) {
        await response.arrayBuffer();
        samples.push(performance.now() - started);
        if (onSample) {
          const average = samples.reduce((total, sample) => total + sample, 0) / samples.length;
          onSample({
            average: Number(average.toFixed(1)),
            latest: Number(samples.at(-1).toFixed(1)),
            samples: samples.length
          });
        }
      }
    } catch {
      // A missed HTTP probe is excluded from latency aggregates.
    }
    if (deadline && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 120));
  }

  if (!samples.length) return { average: 0, jitter: 0, minimum: 0, maximum: 0, samples: 0 };
  const average = samples.reduce((total, sample) => total + sample, 0) / samples.length;
  const differences = samples.slice(1).map((sample, index) => Math.abs(sample - samples[index]));
  const jitter = differences.length
    ? differences.reduce((total, sample) => total + sample, 0) / differences.length
    : 0;

  return {
    average: Number(average.toFixed(1)),
    jitter: Number(jitter.toFixed(1)),
    minimum: Number(Math.min(...samples).toFixed(1)),
    maximum: Number(Math.max(...samples).toFixed(1)),
    samples: samples.length
  };
}

function parseCloudflareTrace(trace) {
  const fields = {};
  for (const line of trace.split(/\r?\n/)) {
    const separator = line.indexOf("=");
    if (separator > 0) fields[line.slice(0, separator)] = line.slice(separator + 1);
  }
  return fields;
}

function isSpeedTimeout(error) {
  return error?.name === "AbortError"
    || error?.name === "TimeoutError"
    || error?.code === "ABORT_ERR"
    || /aborted|timeout/i.test(error?.message || "");
}

async function fetchSpeedTrace() {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(`https://speed.cloudflare.com/cdn-cgi/trace?t=${Date.now()}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error(`Speed test server returned HTTP ${response.status}.`);
      return parseCloudflareTrace(await response.text());
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    isSpeedTimeout(lastError)
      ? "The speed test server did not respond in time. Check the internet connection and try again."
      : lastError?.message || "Unable to reach the speed test server."
  );
}

export async function testInternetSpeed({ onProgress = null } = {}) {
  const startedAt = now();
  const totalStarted = performance.now();
  const testDurationSeconds = STANDARD_SPEED_DURATION_SECONDS;
  const downloadChunkBytes = 512 * 1024;
  const uploadChunkBytes = 256 * 1024;
  const notify = (payload) => {
    if (!onProgress) return;
    try {
      onProgress(payload);
    } catch {
      // A disconnected UI must not interrupt the network measurement.
    }
  };

  notify({ phase: "server", progress: 1 });
  const trace = await fetchSpeedTrace();
  notify({
    phase: "latency",
    progress: 4,
    provider: "Cloudflare",
    serverLocation: trace.colo || "",
    clientIp: trace.ip || ""
  });
  const unloadedLatency = await measureLatencySamples(8, 0, ({ average, samples }) => {
    notify({
      phase: "latency",
      progress: Math.min(16, 4 + samples * 1.5),
      latencyMs: average
    });
  });
  notify({
    phase: "latency",
    progress: 17,
    latencyMs: unloadedLatency.average,
    jitterMs: unloadedLatency.jitter
  });

  const downloadStart = Date.now();
  const downloadDeadline = downloadStart + testDurationSeconds * 1000;
  let downloadedBytes = 0;
  const downloadLatencyPromise = measureLatencySamples(0, downloadDeadline);
  const downloadReporter = setInterval(() => {
    const elapsedSeconds = Math.max((Date.now() - downloadStart) / 1000, 0.001);
    const completion = Math.min(elapsedSeconds / testDurationSeconds, 1);
    notify({
      phase: "download",
      progress: Math.round(18 + completion * 40),
      currentMbps: Number(((downloadedBytes * 8) / elapsedSeconds / 1_000_000).toFixed(2)),
      downloadedBytes
    });
  }, 160);
  const downloadOutcomes = await Promise.allSettled(
    Array.from({ length: 4 }, async (_, worker) => {
      while (Date.now() < downloadDeadline) {
        try {
          const remaining = Math.max(downloadDeadline - Date.now(), 0);
          const response = await fetch(
            `https://speed.cloudflare.com/__down?bytes=${downloadChunkBytes}&stream=${worker}&t=${Date.now()}`,
            {
              cache: "no-store",
              signal: AbortSignal.timeout(Math.max(remaining + 3000, 5000))
            }
          );
          if (!response.ok) throw new Error(`Download speed test failed: HTTP ${response.status}`);
          const byteLength = (await response.arrayBuffer()).byteLength;
          downloadedBytes += byteLength;
        } catch (error) {
          if (isSpeedTimeout(error) || Date.now() >= downloadDeadline) return;
          throw error;
        }
      }
    })
  );
  clearInterval(downloadReporter);

  if (!downloadedBytes) {
    const failure = downloadOutcomes.find((outcome) => outcome.status === "rejected");
    throw new Error(
      failure?.reason?.message
        ? `Download measurement failed: ${failure.reason.message}`
        : "Download measurement timed out before any data was received."
    );
  }

  const downloadDurationSeconds = Math.max((Date.now() - downloadStart) / 1000, 0.001);
  const downloadMbps = (downloadedBytes * 8) / downloadDurationSeconds / 1_000_000;
  const downloadLatency = await downloadLatencyPromise;
  notify({
    phase: "download",
    progress: 59,
    currentMbps: Number(downloadMbps.toFixed(2)),
    downloadMbps: Number(downloadMbps.toFixed(2)),
    downloadLatencyMs: downloadLatency.average
  });

  const uploadBody = randomBytes(uploadChunkBytes);
  const uploadStart = Date.now();
  const uploadDeadline = uploadStart + testDurationSeconds * 1000;
  let uploadedBytes = 0;
  const uploadLatencyPromise = measureLatencySamples(0, uploadDeadline);
  const uploadReporter = setInterval(() => {
    const elapsedSeconds = Math.max((Date.now() - uploadStart) / 1000, 0.001);
    const completion = Math.min(elapsedSeconds / testDurationSeconds, 1);
    notify({
      phase: "upload",
      progress: Math.round(60 + completion * 38),
      currentMbps: Number(((uploadedBytes * 8) / elapsedSeconds / 1_000_000).toFixed(2)),
      uploadedBytes,
      downloadMbps: Number(downloadMbps.toFixed(2))
    });
  }, 160);
  const uploadOutcomes = await Promise.allSettled(
    Array.from({ length: 3 }, async () => {
      while (Date.now() < uploadDeadline) {
        try {
          const remaining = Math.max(uploadDeadline - Date.now(), 0);
          const uploadResponse = await fetch("https://speed.cloudflare.com/__up", {
            method: "POST",
            body: uploadBody,
            headers: { "content-type": "application/octet-stream" },
            signal: AbortSignal.timeout(Math.max(remaining + 3000, 5000))
          });
          if (!uploadResponse.ok) throw new Error(`Upload speed test failed: HTTP ${uploadResponse.status}`);
          await uploadResponse.arrayBuffer();
          uploadedBytes += uploadChunkBytes;
        } catch (error) {
          if (isSpeedTimeout(error) || Date.now() >= uploadDeadline) return;
          throw error;
        }
      }
    })
  );
  clearInterval(uploadReporter);

  if (!uploadedBytes) {
    const failure = uploadOutcomes.find((outcome) => outcome.status === "rejected");
    throw new Error(
      failure?.reason?.message
        ? `Upload measurement failed: ${failure.reason.message}`
        : "Upload measurement timed out before any data was sent."
    );
  }

  const uploadDurationSeconds = Math.max((Date.now() - uploadStart) / 1000, 0.001);
  const uploadMbps = (uploadedBytes * 8) / uploadDurationSeconds / 1_000_000;
  const uploadLatency = await uploadLatencyPromise;

  const result = {
    startedAt,
    finishedAt: now(),
    provider: "Cloudflare",
    serverLocation: trace.colo || "",
    clientIp: trace.ip || "",
    targetDurationSeconds: testDurationSeconds,
    latencyMs: unloadedLatency.average,
    jitterMs: unloadedLatency.jitter,
    minLatencyMs: unloadedLatency.minimum,
    maxLatencyMs: unloadedLatency.maximum,
    downloadLatencyMs: downloadLatency.average,
    downloadJitterMs: downloadLatency.jitter,
    uploadLatencyMs: uploadLatency.average,
    uploadJitterMs: uploadLatency.jitter,
    downloadedBytes,
    uploadedBytes,
    downloadDurationSeconds,
    uploadDurationSeconds,
    downloadMbps: Number(downloadMbps.toFixed(2)),
    uploadMbps: Number(uploadMbps.toFixed(2)),
    totalDurationSeconds: Number(((performance.now() - totalStarted) / 1000).toFixed(2))
  };
  return result;
}

const PORT_EXPOSURE = {
  21: ["High", "Unencrypted file transfer"],
  22: ["Medium", "Remote shell access"],
  23: ["High", "Unencrypted remote access"],
  25: ["Medium", "Mail transfer service"],
  53: ["Low", "DNS service"],
  80: ["Low", "Unencrypted web service"],
  139: ["High", "Legacy Windows file sharing"],
  443: ["Low", "Encrypted web service"],
  445: ["High", "Windows file sharing"],
  548: ["Medium", "Apple file sharing"],
  554: ["Medium", "Streaming or camera service"],
  631: ["Low", "Network printing"],
  1883: ["High", "Unencrypted MQTT messaging"],
  2049: ["High", "Network file system"],
  3306: ["High", "MySQL database"],
  3389: ["High", "Remote desktop"],
  4173: ["Low", "LANScope local web interface"],
  4174: ["Low", "LANScope local web interface"],
  5000: ["Medium", "Alternate application or discovery service"],
  5432: ["High", "PostgreSQL database"],
  5900: ["High", "VNC remote desktop"],
  6379: ["High", "Redis database"],
  8080: ["Medium", "Alternate web service"],
  9100: ["Medium", "Raw printer service"]
};

export async function scanPortsForHost(host, ports) {
  if (!host || typeof host !== "string") {
    throw new Error("A host IP or hostname is required.");
  }

  const startedAt = now();
  const started = performance.now();
  const portList = parsePorts(ports);
  let resolvedAddress = host;
  try {
    resolvedAddress = (await dns.lookup(host)).address;
  } catch {
    throw new Error(`Could not resolve host: ${host}`);
  }

  if (String(ports).trim().toLowerCase() === "all") {
    const openPorts = await scanAllPortsWithNmap(host);
    return {
      host,
      resolvedAddress,
      startedAt,
      scannedAt: now(),
      durationMs: Math.round(performance.now() - started),
      scanMode: "all",
      totalChecked: 65535,
      openCount: openPorts.length,
      closedCount: 65535 - openPorts.length,
      openPorts,
      checkedPorts: []
    };
  }

  const checks = await runLimited(portList, 80, (port) => checkPort(host, port));
  const openPorts = checks
    .filter((item) => item.open)
    .map((item) => ({ ...portReportItem(item.port, item.latencyMs), service: item.service }))
    .sort((a, b) => a.port - b.port);

  return {
    host,
    resolvedAddress,
    startedAt,
    scannedAt: now(),
    durationMs: Math.round(performance.now() - started),
    scanMode: "selected",
    totalChecked: portList.length,
    openCount: openPorts.length,
    closedCount: portList.length - openPorts.length,
    openPorts,
    checkedPorts: checks.sort((a, b) => a.port - b.port)
  };
}
