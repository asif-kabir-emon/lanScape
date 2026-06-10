import { formatTime } from "../utils.js";

export function PageHeader({ title, subtitle, scanning, onScan, scanTime, activePage, onNavigate }) {
  return (
    <section className="topbar" aria-label="Scanner controls">
      <div>
        <p className="eyebrow">Local device tool</p>
        <h1>{title}</h1>
        <div className="top-meta">
          <span className="pill">{subtitle}</span>
          <span className="pill muted">
            {scanTime ? `Updated ${formatTime(scanTime)}` : "Not scanned yet"}
          </span>
        </div>
      </div>
      <div className="actions">
        {activePage !== "overview" && (
          <button onClick={() => onNavigate("overview")} type="button">
            Overview
          </button>
        )}
        <button className="primary" disabled={scanning} onClick={onScan} type="button">
          {scanning ? "Scanning..." : "Scan network"}
        </button>
      </div>
    </section>
  );
}
