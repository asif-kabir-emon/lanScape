import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { PageHeader } from "./components/PageHeader.jsx";
import { ScanActivity } from "./components/ScanActivity.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { NAV, pageFromPath, pathForPage } from "./constants.js";
import { INLINE_STYLES } from "./generatedStyles.js";
import { DevicesPage } from "./pages/DevicesPage.jsx";
import { OverviewPage } from "./pages/OverviewPage.jsx";
import { PortsPage } from "./pages/PortsPage.jsx";
import { SpeedPage } from "./pages/SpeedPage.jsx";
import { WifiPage } from "./pages/WifiPage.jsx";
import { ipKey, request, value } from "./utils.js";

function App() {
  const [activePage, setActivePage] = useState(() => pageFromPath(window.location.pathname));
  const [summary, setSummary] = useState(null);
  const [devices, setDevices] = useState([]);
  const [activeIp, setActiveIp] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [scanPhase, setScanPhase] = useState("discovery");
  const [scanProgress, setScanProgress] = useState(0);
  const [scanTime, setScanTime] = useState("");
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sort, setSort] = useState("status");
  const [portHost, setPortHost] = useState("");
  const [portList, setPortList] = useState("22,80,443,445,8080,9100");
  const [portResult, setPortResult] = useState(null);
  const [portError, setPortError] = useState("");
  const [scanningPorts, setScanningPorts] = useState(false);
  const [speedResult, setSpeedResult] = useState(null);
  const [testingSpeed, setTestingSpeed] = useState(false);
  const [speedPhase, setSpeedPhase] = useState("ready");
  const [speedProgress, setSpeedProgress] = useState(0);
  const [speedLive, setSpeedLive] = useState({});
  const speedSourceRef = useRef(null);

  useEffect(() => {
    Promise.all([request("/api/summary"), request("/api/devices")])
      .then(([summaryData, savedData]) => {
        const savedDevices = savedData.devices || [];
        setSummary(summaryData);
        setDevices(savedDevices);
        setScanTime(savedData.updatedAt || "");
        setPortHost(summaryData.gateway || summaryData.interfaces?.[0]?.address || savedDevices[0]?.ip || "");
        if (savedDevices.length) {
          setScanStatus(`Loaded last scan: ${savedData.onlineCount || 0} live then, ${savedData.deviceCount} known locally.`);
        }
      })
      .catch((error) => setScanStatus(error.message));
    return () => speedSourceRef.current?.close();
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const page = pageFromPath(window.location.pathname);
      if (page === "devices") resetDeviceFilters();
      setActivePage(page);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const label = NAV.find((item) => item.id === activePage)?.label || "Overview";
    const canonicalPath = pathForPage(activePage);
    if (window.location.pathname !== canonicalPath) {
      window.history.replaceState({ page: activePage }, "", canonicalPath);
    }
    document.title = `${label} · LANScope`;
  }, [activePage]);

  const types = useMemo(
    () => [...new Set(devices.map((device) => device.type).filter(Boolean))].sort(),
    [devices]
  );

  const visibleDevices = useMemo(() => devices
    .filter((device) => {
      if (statusFilter !== "all" && device.status !== statusFilter) return false;
      if (typeFilter !== "all" && device.type !== typeFilter) return false;
      if (!filter.trim()) return true;
      return [
        device.status,
        device.type,
        device.hostName,
        device.name,
        device.operatingSystem,
        device.hardwareVersion,
        device.model,
        device.vendor,
        device.ip,
        device.mac
      ].join(" ").toLowerCase().includes(filter.trim().toLowerCase());
    })
    .sort((a, b) => {
      if (sort === "lastSeen") {
        return String(b.lastSeen || b.firstSeen || "").localeCompare(String(a.lastSeen || a.firstSeen || ""));
      }
      if (sort === "ip") return ipKey(a.ip).localeCompare(ipKey(b.ip));
      if (sort === "type") {
        return value(a.type).localeCompare(value(b.type)) || ipKey(a.ip).localeCompare(ipKey(b.ip));
      }
      return Number(b.status === "online") - Number(a.status === "online") || ipKey(a.ip).localeCompare(ipKey(b.ip));
    }), [devices, filter, sort, statusFilter, typeFilter]);

  function resetDeviceFilters() {
    setFilter("");
    setStatusFilter("all");
    setTypeFilter("all");
    setSort("status");
    setActiveIp("");
  }

  function navigate(page, options = {}) {
    if (page === "devices" && !options.preserveFilters) resetDeviceFilters();
    const nextPath = pathForPage(page);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page }, "", nextPath);
    }
    setActivePage(page);
  }

  async function runScan() {
    setScanning(true);
    setDevices([]);
    resetDeviceFilters();
    setScanTime("");
    setScanResult(null);
    setScanPhase("discovery");
    setScanProgress(3);
    setScanStatus("Scanning network, pinging each known device, and updating local records.");
    const started = Date.now();
    const progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - started;
      if (elapsed < 3500) setScanPhase("discovery");
      else if (elapsed < 9000) setScanPhase("ping");
      else if (elapsed < 14000) setScanPhase("fingerprint");
      else setScanPhase("saving");
      setScanProgress(Math.min(94, Math.round(8 + elapsed / 180)));
    }, 250);
    try {
      const data = await request("/api/scan");
      setDevices(data.devices || []);
      setScanTime(data.finishedAt);
      setScanResult(data);
      setScanProgress(100);
      setScanStatus(`${data.onlineCount} online, ${data.offlineCount} offline across ${data.deviceCount} known devices.`);
    } catch (error) {
      setScanStatus(error.message);
    } finally {
      window.clearInterval(progressTimer);
      setScanning(false);
    }
  }

  async function scanPorts(event) {
    event.preventDefault();
    setScanningPorts(true);
    setPortResult(null);
    setPortError("");
    try {
      const data = await request("/api/ports", {
        method: "POST",
        body: JSON.stringify({ host: portHost.trim(), ports: portList.trim() })
      });
      setPortResult(data);
    } catch (error) {
      setPortError(error.message);
    } finally {
      setScanningPorts(false);
    }
  }

  function runSpeedTest() {
    speedSourceRef.current?.close();
    setTestingSpeed(true);
    setSpeedResult(null);
    setSpeedPhase("server");
    setSpeedProgress(0);
    setSpeedLive({});

    const source = new EventSource("/api/speed/stream");
    speedSourceRef.current = source;
    const finish = () => {
      source.close();
      if (speedSourceRef.current === source) speedSourceRef.current = null;
      setTestingSpeed(false);
    };

    source.addEventListener("progress", (event) => {
      const progress = JSON.parse(event.data);
      setSpeedPhase(progress.phase || "latency");
      setSpeedProgress(progress.progress || 0);
      setSpeedLive((current) => ({ ...current, ...progress }));
    });
    source.addEventListener("complete", (event) => {
      const result = JSON.parse(event.data);
      setSpeedResult(result);
      setSpeedLive((current) => ({ ...current, ...result, currentMbps: result.uploadMbps }));
      setSpeedProgress(100);
      setSpeedPhase("complete");
      finish();
    });
    source.addEventListener("failure", (event) => {
      const failure = JSON.parse(event.data);
      setSpeedResult({ error: failure.error });
      setSpeedPhase("error");
      finish();
    });
    source.onerror = () => {
      if (speedSourceRef.current !== source) return;
      setSpeedResult((current) => current || { error: "The speed test connection closed unexpectedly." });
      setSpeedPhase("error");
      finish();
    };
  }

  const subtitle = summary?.wifi?.signal || summary?.wifi?.txRate || "Adapter details";
  const pageTitle = activePage === "overview"
    ? "Network overview"
    : `${NAV.find((item) => item.id === activePage)?.label || "Network"} of ${summary?.wifi?.ssid || "Local network"}`;
  const tableProps = {
    devices: visibleDevices,
    activeIp,
    setActiveIp,
    setPortHost,
    filter,
    setFilter,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    sort,
    setSort,
    types
  };

  return (
    <>
      <style>{INLINE_STYLES}</style>
      <div className="grid h-screen min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-[#0d1420] xl:grid-cols-[256px_minmax(0,1fr)] xl:grid-rows-1">
        <Sidebar activePage={activePage} onNavigate={navigate} summary={summary} />
        <main className="min-h-0 w-full overflow-y-auto bg-[#121b29]/75 px-4 py-5 [scrollbar-color:#46566d_transparent] md:px-8 md:py-7 xl:h-screen">
          <PageHeader
            title={pageTitle}
            subtitle={subtitle}
            scanning={scanning}
            onScan={runScan}
            scanTime={scanTime}
            activePage={activePage}
            onNavigate={navigate}
          />
          <ScanActivity scanning={scanning} phase={scanPhase} progress={scanProgress} result={scanResult} />

          {activePage === "overview" && (
            <OverviewPage
              devices={devices}
              summary={summary}
              onNavigate={navigate}
              scanStatus={scanStatus}
              scanResult={scanResult}
              setStatusFilter={setStatusFilter}
            />
          )}
          {activePage === "devices" && <DevicesPage {...tableProps} />}
          {activePage === "ports" && (
            <PortsPage
              devices={devices}
              portHost={portHost}
              setPortHost={setPortHost}
              portList={portList}
              setPortList={setPortList}
            portResult={portResult}
            portError={portError}
              scanPorts={scanPorts}
              scanningPorts={scanningPorts}
            />
          )}
          {activePage === "speed" && (
            <SpeedPage
              speedResult={speedResult}
              runSpeedTest={runSpeedTest}
              testingSpeed={testingSpeed}
              speedPhase={speedPhase}
              speedProgress={speedProgress}
              speedLive={speedLive}
            />
          )}
          {activePage === "wifi" && <WifiPage summary={summary} />}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
