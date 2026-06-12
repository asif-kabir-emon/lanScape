# LANScope Working Logic

This document describes how LANScope works from startup through network
discovery, device classification, port scanning, speed testing, persistence,
and desktop packaging.

## 1. Application Architecture

LANScope has four main layers:

1. **React client** in `src/client`
2. **Local Node.js HTTP server** in `src/server.js`
3. **Network scanner and diagnostics** in `src/scanner.js`
4. **Electron desktop shell** in `src/desktop/main.js`

The frontend is built by `scripts/build.mjs`. Tailwind reads class names from
the React components, compiles the CSS, and stores it in
`src/client/generatedStyles.js`. Esbuild bundles React into `public/app.js`.
The browser receives `public/index.html`, and the generated CSS is inserted by
React through a `<style>` element.

The HTTP server listens on `127.0.0.1`, not on every network interface. This
keeps the UI accessible only from the local computer.

## 2. Page Routing

Each sidebar entry has its own URL:

| Page | Route |
| --- | --- |
| Overview | `/overview` |
| Devices | `/devices` |
| Ports | `/ports` |
| Speed | `/speed` |
| Wi-Fi | `/wifi` |

The client uses the browser History API. Sidebar clicks call `pushState`,
browser back/forward is handled through `popstate`, and the active page is
derived from `window.location.pathname`.

The Node server returns `public/index.html` for every application route. This
allows a direct visit or refresh on `/devices`, `/speed`, or another page
without producing a 404 response.

## 3. Startup Flow

When React starts, it requests:

- `GET /api/summary`
- `GET /api/devices`

The summary contains the hostname, platform, active IPv4 interfaces, default
gateway, Wi-Fi details, and the common-port list.

The devices endpoint reads the latest saved scan only when its stored network
identity matches the currently connected network. A mismatched or legacy
snapshot is cleared instead of being displayed.

While LANScope is open, the client checks the active network every five
seconds. The identity combines the Wi-Fi BSSID or SSID when available, default
gateway address and MAC, and active IPv4 networks. The gateway MAC helps
distinguish different routers that both use an address such as `192.168.0.1`.
When the identity changes, LANScope clears device, scan, port, speed-test,
selection, and filter state. Results returned by a scan that started on the
previous network are ignored.

## 4. Network Scan Flow

The scan button calls:

```text
GET /api/scan
```

Only one network scan can run at a time. If another request arrives while a
scan is active, it receives the same in-progress promise instead of starting a
second scan.

### 4.1 Clear the current interface

Before requesting a new scan, React clears the old device rows, selected
device, filters, scan timestamp, and previous scan summary. The backend also
atomically writes an empty snapshot before discovery begins. This prevents
stale devices from remaining in either the UI or `devices.json` during a scan.

If discovery fails, the old snapshot remains cleared. Only a successfully
completed scan writes new device rows.

### 4.2 Load scan inputs

The scanner collects these inputs in parallel:

- Active non-loopback IPv4 interfaces
- Previous same-network snapshot, used only for change counters
- Local computer hardware and operating-system details
- Nmap host-discovery results, when Nmap is installed

Private IPv4 interfaces are scanned as `/24` networks. For example,
`192.168.0.97` becomes `192.168.0.0/24`.

### 4.3 Discard previous rows

Saved devices are not copied into the new working device map. They are used
only to calculate change counters such as new, recovered, or newly offline.
Every visible row must come from the current Nmap, ping/ARP, gateway, or local
interface discovery process.

### 4.4 Discover devices

Discovery uses several sources:

1. **Nmap ping scan:** `nmap -sn <subnet>`
2. **Ping sweep fallback:** pings addresses 1 through 254 when Nmap discovery
   returns no devices
3. **ARP table:** reads `arp -an` after discovery traffic populates the table
4. **Local interfaces:** always inserts the current computer
5. **Default gateway:** marks the gateway as a router when its address is known

Current discovery-source results are merged by IPv4 address. Non-empty
metadata found earlier in the same scan is retained, while a positive online
result can promote the device to online.

### 4.5 Verify live status

Every known address is tested with up to four ICMP ping attempts:

```text
attempt 1 -> success: stop and mark online
attempt 1 -> failure: try attempt 2
...
attempt 4 -> failure: mark offline
```

The `pingAttempts` value records which attempt succeeded, or `4` when every
attempt failed.

Ping is not perfect evidence that a device is offline. Some devices and
firewalls block ICMP while still accepting TCP connections. Nmap discovery and
ARP data help reduce that limitation.

### 4.6 Fingerprint online devices

Non-local online devices receive a lightweight Nmap service scan against a
small set of identifying ports. LANScope parses open services, products,
versions, hostnames, OS hints, and Nmap device-type hints.

The scanner then performs:

- Reverse DNS lookup for missing hostnames
- OUI vendor lookup from the MAC address
- Type inference from gateway status, local hardware, vendor, hostname, model,
  Nmap hints, and known service ports
- Model cleanup when a detected model is only a duplicate vendor name

When there is not enough reliable information, the type is **Generic** rather
than guessing that it is a laptop, phone, or another specific device.

Model, OS, and hardware fields can remain blank because many consumer devices
do not advertise these details without authenticated protocols.

### 4.7 Save the completed result

The result is sorted by IP and written as formatted JSON. Persistence uses:

1. Create the data directory if necessary.
2. Write a process-specific temporary file.
3. Atomically rename the temporary file to `devices.json`.

This avoids leaving a truncated JSON file if writing is interrupted.

Web mode uses:

```text
<project>/.scanner-data/devices.json
```

Desktop mode sets `SCANNER_DATA_DIR` to Electron's user-data directory before
starting the server. This prevents attempts to write inside the read-only
packaged `app.asar`.

## 5. Device Status and History

For an online device, `status` becomes `online` and `lastSeen` is set to the
current scan start time. For a device discovered by a current source but not
answering ping, `status` becomes `offline`.

Identity and timestamps are created from the current scan rather than copied
into the result from historical rows.

The scan response also calculates:

- New devices
- Recovered devices
- Devices that went offline
- Online and offline totals
- Counts grouped by inferred device type

## 6. Port Scan Logic

The port page sends:

```text
POST /api/ports
Content-Type: application/json

{
  "host": "192.168.0.1",
  "ports": "22,80,443"
}
```

The hostname is resolved before scanning.

### 6.1 Selected-port mode

Inputs may contain comma-separated ports and ranges, such as:

```text
22,80,443,8000-8010
```

Each range is limited to 501 ports to prevent an accidental enormous expansion.
LANScope opens TCP sockets with a short timeout and checks up to 80 ports
concurrently. Open ports include response latency, a service label, an exposure
level, and a short explanation.

### 6.2 Full-range mode

Entering `all` or choosing **All 65,535** runs:

```text
nmap -Pn -sT -T4 --max-retries 1 --host-timeout 90s -p- <host>
```

Nmap XML output is parsed into the same report format. Full-range mode requires
Nmap and a reachable target. It can take up to about 90 seconds, depending on
the device and network.

Finder-launched macOS applications do not normally inherit the shell PATH.
Before running any Nmap operation, LANScope therefore resolves and caches the
executable from `NMAP_PATH`, standard Homebrew paths such as
`/opt/homebrew/bin/nmap` and `/usr/local/bin/nmap`, common system/Windows
locations, and finally the current PATH.

Exposure labels are guidance, not proof of a vulnerability. An open port is
only evidence that a TCP service accepted the connection.

## 7. Internet Speed Test Logic

The speed page opens an EventSource connection to:

```text
GET /api/speed/stream
```

The server streams Server-Sent Events so React receives real measurements
during the test instead of displaying simulated progress.

### 7.1 Server selection

LANScope requests Cloudflare's trace endpoint. Cloudflare automatically routes
the request to a nearby edge location. The result provides the edge code and
the public IP visible to the test service.

LANScope does not use or imitate Ookla's proprietary server network.

### 7.2 Idle latency and jitter

Eight small HTTP requests are measured before transfer load begins.

The result includes:

- Average latency
- Minimum latency
- Maximum latency
- Jitter, calculated from differences between consecutive samples

### 7.3 Download measurement

Four parallel workers repeatedly download 2 MB payloads for eight seconds.
Every 160 ms, the server reports:

```text
Mbps = downloaded bytes * 8 / elapsed seconds / 1,000,000
```

Latency probes also run during download to measure responsiveness under load.

### 7.4 Upload measurement

Three parallel workers repeatedly upload 512 KB random payloads for eight
seconds. Live Mbps is calculated from confirmed uploaded bytes. Separate
latency probes measure responsiveness while the upload is saturated.

### 7.5 Result delivery

SSE progress events update the phase, gauge, percentage, live throughput,
server, IP, and intermediate latency. A final `complete` event contains:

- Download and upload Mbps
- Idle, download-loaded, and upload-loaded latency
- Jitter values
- Bytes transferred
- Test durations
- Server location and public IP

If the transfer fails, the stream sends a `failure` event and the UI displays
the error.

## 8. Wi-Fi Information

Wi-Fi data is collected with platform-specific commands:

### macOS

- `networksetup -listallhardwareports`
- `networksetup -getairportnetwork <adapter>`
- Apple's `airport -I` utility when available

### Linux

- `iwgetid`
- `iwconfig`

### Windows

- `netsh wlan show interfaces`

Operating-system privacy restrictions may hide SSID, BSSID, signal, noise, or
security information. Missing values are displayed as `-`.

## 9. Desktop Application

Electron starts the Node server on an automatically selected free loopback
port, then loads that URL in a `BrowserWindow`.

Important desktop behaviors:

- Only one LANScope instance is allowed.
- The application server closes before Electron quits.
- External links open in the default browser.
- Node integration is disabled in the renderer.
- Context isolation and renderer sandboxing are enabled.
- Scan data is stored outside `app.asar`.

The DMG build is configured for Apple Silicon (`arm64`) and uses
`build/icon.icns`. The current build is unsigned and intended for local testing.

## 10. API Reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/summary` | Host, interface, gateway, and Wi-Fi information |
| `GET` | `/api/devices` | Latest saved device snapshot |
| `GET` | `/api/scan` | Run a standard LAN scan |
| `GET` | `/api/scan?deep=true` | Scan devices and common ports |
| `POST` | `/api/ports` | Scan selected ports or all TCP ports |
| `GET` | `/api/speed` | Run a speed test and return one JSON response |
| `GET` | `/api/speed/stream` | Run a speed test with live SSE events |

## 11. Important Limitations

- Device identity depends on information exposed by the LAN and target device.
- Randomized/private MAC addresses can prevent vendor identification.
- ICMP-blocking devices may appear offline.
- ARP normally reveals only devices on the local broadcast network.
- Client isolation can hide devices from one another.
- Nmap improves results but cannot guarantee an exact model or OS.
- A speed test measures the path from this computer to the selected Cloudflare
  edge at that moment; it is not a guaranteed ISP line-rate measurement.
- Port scanning must only be used on systems the user is authorized to test.
