import { value } from "../utils.js";

function StatCard({ label, value: cardValue, note, onClick }) {
  return (
    <article className={onClick ? "clickable-card" : ""} onClick={onClick}>
      <span>{label}</span>
      <strong>{cardValue}</strong>
      <small>{note}</small>
    </article>
  );
}

export function OverviewPage({ devices, summary, onNavigate, scanStatus, scanResult, setStatusFilter }) {
  const online = devices.filter((device) => device.status === "online").length;
  const offline = Math.max(devices.length - online, 0);
  const showDevices = (status) => {
    setStatusFilter(status);
    onNavigate("devices", { preserveFilters: true });
  };

  return (
    <>
      <section className="status-grid dashboard-grid" aria-label="Network dashboard">
        <StatCard label="Gateway" value={value(summary?.gateway)} note="Default route" onClick={() => onNavigate("wifi")} />
        <StatCard label="Known" value={devices.length} note="Saved locally" onClick={() => showDevices("all")} />
        <StatCard label="Online" value={online} note="Live after ping checks" onClick={() => showDevices("online")} />
        <StatCard label="Offline" value={offline} note="No ping reply" onClick={() => showDevices("offline")} />
      </section>

      <section className="overview-actions" aria-label="Dashboard navigation">
        <button type="button" onClick={() => onNavigate("devices")}>
          <strong>Review devices</strong>
          <span>Search, filter, open port scans, and inspect known devices.</span>
        </button>
        <button type="button" onClick={() => onNavigate("ports")}>
          <strong>Scan ports</strong>
          <span>Check TCP ports for a host or router.</span>
        </button>
        <button type="button" onClick={() => onNavigate("wifi")}>
          <strong>Wi-Fi details</strong>
          <span>View adapter, gateway, channel, and connection info.</span>
        </button>
        <button type="button" onClick={() => onNavigate("speed")}>
          <strong>Internet speed</strong>
          <span>Run timed download and upload speed tests.</span>
        </button>
      </section>

      <section className="summary-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2>Latest scan</h2>
            <p className="mt-1">{scanStatus || "Run a scan to update the dashboard."}</p>
          </div>
          {scanResult && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="pill muted">{scanResult.newCount} new</span>
              <span className="pill">{scanResult.recoveredCount} recovered</span>
              <span className="pill muted">{scanResult.wentOfflineCount} went offline</span>
            </div>
          )}
        </div>
        {scanResult?.typeCounts?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/8 pt-4">
            {scanResult.typeCounts.map((item) => (
              <button
                className="min-h-8 rounded-lg px-2.5 text-xs text-slate-300"
                key={item.type}
                onClick={() => onNavigate("devices")}
                type="button"
              >
                {item.type} <strong className="ml-1 text-white">{item.count}</strong>
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
