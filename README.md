# LANScope

LANScope is a local network utility with a React web interface and an optional
Electron desktop application. It discovers devices on the current LAN, checks
their status, inspects TCP ports, displays Wi-Fi information, and runs a live
internet speed test.

## Features

- LAN device discovery with Nmap, ARP, ping, and saved scan results
- Up to four ping attempts per device, stopping after the first reply
- Hostname, vendor, device type, model, operating system, and hardware details
  when the network exposes them
- Selected-port scans and an Nmap-powered scan of all 65,535 TCP ports
- Wi-Fi adapter, gateway, SSID, channel, signal, and connection information
- Live ping, download, upload, jitter, and loaded-latency speed testing
- Separate routes for Overview, Devices, Ports, Speed, and Wi-Fi
- Local JSON persistence and a macOS desktop/DMG build

The complete implementation flow is documented in
[WORKING_LOGIC.md](./WORKING_LOGIC.md).

## First Run After Clone

### 1. Install prerequisites

Required:

- macOS, Linux, or Windows
- Node.js 20 or newer; the current Node.js LTS release is recommended
- npm

Recommended:

- Nmap, for better device discovery, service fingerprinting, vendor data, and
  full-range port scans

On macOS with Homebrew:

```bash
brew install nvm nmap
```

Configure `nvm` if it is not already available in your terminal, then install
and use Node.js LTS:

```bash
nvm install --lts
nvm use --lts
node --version
npm --version
nmap --version
```

You can run LANScope without Nmap, but discovery and device identification will
be less complete, and the **All 65,535** port scan will not work.

LANScope automatically checks the standard Homebrew installation paths when
running as a desktop application. A custom executable can be supplied through
the `NMAP_PATH` environment variable.

### 2. Clone and install dependencies

```bash
git clone https://github.com/asif-kabir-emon/lanScape.git scan-local-network
cd scan-local-network
npm ci
```

Use `npm install` instead when intentionally updating dependencies or when the
lockfile is unavailable.

### 3. Start the local web application

```bash
npm start
```

Open:

```text
http://127.0.0.1:4173/overview
```

The first build can take a few seconds because Tailwind CSS and the React
bundle are generated before the server starts.

### 4. Grant macOS permissions

When macOS asks, allow LANScope, Electron, Node, or your terminal to access the
local network. The exact prompt depends on how the application was launched.

If discovery remains empty, check:

```text
System Settings > Privacy & Security > Local Network
```

Enable access for the relevant application, then restart LANScope.

## Available Commands

```bash
# Build the frontend and run the local web server
npm start

# Rebuild and restart the Node server when server-side files change
npm run dev

# Compile Tailwind CSS and bundle React without starting a server
npm run build

# Run LANScope as an Electron desktop application
npm run desktop

# Create an unsigned Apple Silicon macOS DMG
npm run dmg
```

The DMG is written to:

```text
dist/LANScope-1.0.0-arm64.dmg
```

## Local Data

Web mode stores the latest device scan at:

```text
.scanner-data/devices.json
```

The packaged desktop application stores it under Electron's user-data
directory. On macOS this is normally:

```text
~/Library/Application Support/LANScope/scanner-data/devices.json
```

Deleting the file clears saved device history. The next completed network scan
creates a fresh file.

LANScope also clears this snapshot automatically when the connected network
changes. Starting a scan removes the previous snapshot immediately, and only
the newly completed response is saved and displayed.

## Troubleshooting

### Port 4173 is already in use

LANScope may already be running. Open `http://127.0.0.1:4173/overview`, or find
the process:

```bash
lsof -nP -iTCP:4173 -sTCP:LISTEN
```

Stop the old process using its PID:

```bash
kill <PID>
```

Alternatively, use another port:

```bash
PORT=4174 npm start
```

### Few devices are detected

Confirm that:

- The computer is connected to the intended LAN.
- Local Network permission is enabled.
- Nmap is installed and available through `nmap --version`.
- The router does not use client isolation.
- Devices are awake and not blocking ICMP ping or discovery traffic.

A device can be online while rejecting ping. LANScope uses several discovery
sources, but network privacy settings can still hide its identity or status.

### Wi-Fi fields show `-`

Modern macOS versions can restrict SSID, BSSID, and radio details for normal
processes. LANScope displays every value the operating system exposes, but it
does not bypass macOS privacy controls.

### macOS blocks the DMG application

The generated DMG is unsigned. For local testing, right-click LANScope and
choose **Open**, then confirm the security prompt. Public distribution requires
Apple Developer signing and notarization.

## Safety

Only scan networks and devices you own or are authorized to test. LANScope binds
its web server to `127.0.0.1`, so the UI is not exposed to other LAN devices.
Speed testing sends test traffic to Cloudflare; local device scan results remain
on the computer.
