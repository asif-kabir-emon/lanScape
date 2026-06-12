import { Clock3, Network, Play, Radar, Server, ShieldAlert, ShieldCheck } from "lucide-react";
import { formatTime } from "../utils.js";

const PRESETS = [
  { label: "Common", ports: "22,53,80,139,443,445,548,631,8080,9100" },
  { label: "Web", ports: "80,443,3000,4173,5000,8000,8080,8443,9000" },
  { label: "Remote access", ports: "22,23,3389,5900,5985" },
  { label: "Databases", ports: "1433,1521,3306,5432,6379" },
  { label: "All 65,535", ports: "all", highlighted: true }
];

function ExposureBadge({ level }) {
  const colors = level === "High"
    ? "border-red-300/15 bg-red-400/10 text-red-300"
    : level === "Medium"
      ? "border-amber-300/15 bg-amber-400/10 text-amber-300"
      : "border-emerald-300/15 bg-emerald-400/10 text-emerald-300";
  return <span className={`inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${colors}`}>{level}</span>;
}

export function PortsPage({
  portHost,
  setPortHost,
  portList,
  setPortList,
  portResult,
  portError,
  scanPorts,
  scanningPorts,
  devices
}) {
  return (
    <section className="grid gap-4">
      <div className="rounded-xl border border-white/10 bg-[#1d2839]/65 p-5 shadow-[inset_0_1px_rgba(255,255,255,0.06),0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-sky-300">TCP diagnostics</p>
            <h2 className="text-xl">Port scanner</h2>
            <p className="mt-1 text-sm text-slate-400">Inspect a device for reachable TCP services on your local network.</p>
          </div>
          <span className="pill muted"><Network className="mr-1.5" size={14} /> Local only</span>
        </div>

        <form className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_150px]" onSubmit={scanPorts}>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-400">
            Target host
            <input value={portHost} onChange={(event) => setPortHost(event.target.value)} placeholder="192.168.1.1" autoComplete="off" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-400">
            TCP ports
            <input value={portList} onChange={(event) => setPortList(event.target.value)} placeholder="80,443 or all" autoComplete="off" />
          </label>
          <button className="primary self-end gap-2" type="submit" disabled={scanningPorts}>
            <Play size={15} /> {scanningPorts ? "Scanning..." : "Run scan"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              className={`min-h-8 gap-1.5 px-2.5 text-xs ${preset.highlighted ? "border-sky-300/20 bg-sky-400/10 text-sky-300" : "text-slate-300"}`}
              type="button"
              key={preset.label}
              onClick={() => setPortList(preset.ports)}
            >
              {preset.highlighted && <Radar size={14} />}
              {preset.label}
            </button>
          ))}
        </div>

        {portList.trim().toLowerCase() === "all" && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-sky-300/12 bg-sky-400/[0.06] p-3 text-xs leading-5 text-slate-400">
            <Radar className="mt-0.5 shrink-0 text-sky-300" size={15} />
            Quick full-range mode checks all 65,535 TCP ports with Nmap. Most local devices finish in under two minutes.
          </div>
        )}

        {scanningPorts && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.035] p-3">
            <Radar className="animate-pulse text-sky-300" size={17} />
            <div>
              <strong className="block text-xs font-semibold text-white">
                {portList.trim().toLowerCase() === "all" ? "Scanning all TCP ports" : "Checking selected TCP ports"}
              </strong>
              <span className="text-xs text-slate-500">Results appear when the target scan completes.</span>
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {devices.slice(0, 10).map((device) => (
            <button className="min-h-8 shrink-0 gap-2 px-2.5 text-xs text-sky-300" type="button" key={device.ip} onClick={() => setPortHost(device.ip)}>
              <span className={`size-1.5 rounded-full ${device.status === "online" ? "bg-emerald-400" : "bg-slate-500"}`} />
              {device.ip}
            </button>
          ))}
        </div>
      </div>

      {portError && <div className="rounded-xl border border-red-300/15 bg-red-400/8 p-4 text-sm text-red-200">{portError}</div>}

      {portResult && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [Server, "Target", portResult.resolvedAddress],
              [ShieldCheck, "Open", portResult.openCount],
              [ShieldAlert, "Closed", portResult.closedCount],
              [Clock3, "Duration", `${portResult.durationMs} ms`]
            ].map(([Icon, label, metric]) => (
              <article className="rounded-xl border border-white/10 bg-[#1d2839]/65 p-4 backdrop-blur-xl" key={label}>
                <Icon className="mb-3 text-sky-300" size={18} />
                <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">{label}</span>
                <strong className="mt-1 block truncate text-lg text-white">{metric}</strong>
              </article>
            ))}
          </section>

          <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1d2839]/65 backdrop-blur-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h2>Open services</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {portResult.openCount ? `${portResult.openCount} reachable service${portResult.openCount === 1 ? "" : "s"}` : "No reachable services detected"}
                </p>
              </div>
              <span className="text-xs text-slate-500">
                {portResult.scanMode === "all" ? "Full range · " : ""}{portResult.totalChecked.toLocaleString()} ports · finished {formatTime(portResult.scannedAt)}
              </span>
            </div>
            {portResult.openPorts.length ? (
              <div className="overflow-x-auto">
                <table className="port-report-table min-w-[780px]">
                  <thead><tr><th>Port</th><th>Service</th><th>Exposure</th><th>Response</th><th>What it means</th></tr></thead>
                  <tbody>
                    {portResult.openPorts.map((port) => (
                      <tr key={port.port}>
                        <td className="font-semibold text-sky-300">{port.port}/tcp</td>
                        <td>{port.service}</td>
                        <td><ExposureBadge level={port.exposure} /></td>
                        <td>{port.latencyMs == null ? "Detected" : `${port.latencyMs} ms`}</td>
                        <td title={port.description}>{port.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid min-h-40 place-items-center p-6 text-center">
                <div>
                  <ShieldCheck className="mx-auto text-emerald-300" size={28} />
                  <strong className="mt-3 block text-white">No open ports in this selection</strong>
                  <p className="mt-1 text-sm text-slate-400">The target did not accept TCP connections on the tested ports.</p>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}
