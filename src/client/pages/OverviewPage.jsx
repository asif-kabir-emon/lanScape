import { ArrowRight, LayoutDashboard, Radar, WifiHigh, Waves } from "lucide-react";
import { value } from "../utils.js";

function StatCard({ label, value: cardValue, note, icon: Icon, onClick }) {
  return (
    <article
      className={`group rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-4 shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.2)] backdrop-blur-2xl transition ${
        onClick ? "cursor-pointer hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#27364c]/80" : ""
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-black uppercase text-slate-400">{label}</span>
          <strong className="mt-1 block break-words text-2xl font-black text-white">{cardValue}</strong>
          <small className="mt-1 block text-slate-400">{note}</small>
        </div>
        {Icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
            <Icon size={17} />
          </span>
        )}
      </div>
    </article>
  );
}

export function OverviewPage({ devices, summary, onNavigate, scanStatus, scanResult, setStatusFilter }) {
  const online = devices.filter((device) => device.status === "online").length;
  const showDevices = (status) => {
    setStatusFilter(status);
    onNavigate("devices", { preserveFilters: true });
  };

  return (
    <>
      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Network dashboard">
        <StatCard label="Gateway" value={value(summary?.gateway)} note="Default route" icon={WifiHigh} onClick={() => onNavigate("wifi")} />
        <StatCard label="Known" value={devices.length} note="Saved locally" icon={LayoutDashboard} onClick={() => showDevices("all")} />
        <StatCard label="Live" value={online} note="Responsive after ping checks" icon={Radar} onClick={() => showDevices("online")} />
        <StatCard label="Scan" value={scanResult ? "Ready" : "Idle"} note="Run a fresh inventory" icon={Waves} onClick={() => onNavigate("devices")} />
      </section>

      <section className="mb-5 grid gap-3 md:grid-cols-2 2xl:grid-cols-4" aria-label="Dashboard navigation">
        <button
          className="grid min-h-32 items-start justify-items-start gap-2.5 rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-5 text-left shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#27364c]/80"
          type="button"
          onClick={() => onNavigate("devices")}
        >
          <span className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-300">
            <LayoutDashboard size={18} />
          </span>
          <strong className="text-base font-black text-white">Review devices</strong>
          <span className="text-sm leading-6 text-slate-400">Search, inspect, and open host details from a focused inventory view.</span>
        </button>
        <button
          className="grid min-h-32 items-start justify-items-start gap-2.5 rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-5 text-left shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#27364c]/80"
          type="button"
          onClick={() => onNavigate("ports")}
        >
          <span className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-300">
            <ArrowRight size={18} />
          </span>
          <strong className="text-base font-black text-white">Scan ports</strong>
          <span className="text-sm leading-6 text-slate-400">Check TCP services for a router or device without leaving the dashboard.</span>
        </button>
        <button
          className="grid min-h-32 items-start justify-items-start gap-2.5 rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-5 text-left shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#27364c]/80"
          type="button"
          onClick={() => onNavigate("wifi")}
        >
          <span className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-300">
            <WifiHigh size={18} />
          </span>
          <strong className="text-base font-black text-white">Wi-Fi details</strong>
          <span className="text-sm leading-6 text-slate-400">Inspect adapter state, gateway, signal, and connection metadata.</span>
        </button>
        <button
          className="grid min-h-32 items-start justify-items-start gap-2.5 rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-5 text-left shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#27364c]/80"
          type="button"
          onClick={() => onNavigate("speed")}
        >
          <span className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-sky-300">
            <Radar size={18} />
          </span>
          <strong className="text-base font-black text-white">Internet speed</strong>
          <span className="text-sm leading-6 text-slate-400">Run a live latency, download, and upload test from the speed page.</span>
        </button>
      </section>

      <section className="rounded-lg border border-white/[0.115] bg-[#1d2839]/65 p-5 shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.2)] backdrop-blur-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white">Latest scan</h2>
            <p className="mt-1 text-slate-400">{scanStatus || "Run a scan to update the dashboard."}</p>
          </div>
          {scanResult && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex min-h-6 items-center rounded-md border border-white/8 bg-white/8 px-2 text-xs font-bold text-slate-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
                {scanResult.newCount} new
              </span>
              <span className="inline-flex min-h-6 items-center rounded-md border border-emerald-400/15 bg-emerald-400/13 px-2 text-xs font-bold text-emerald-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
                {scanResult.recoveredCount} recovered
              </span>
              <span className="inline-flex min-h-6 items-center rounded-md border border-white/8 bg-white/8 px-2 text-xs font-bold text-slate-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
                {scanResult.deviceCount} known
              </span>
            </div>
          )}
        </div>
        {scanResult?.typeCounts?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/8 pt-4">
            {scanResult.typeCounts.map((item) => (
              <button
                className="inline-flex min-h-8 items-center rounded-lg border border-white/8 bg-white/[0.045] px-2.5 text-xs font-semibold text-slate-300 transition hover:border-sky-300/25 hover:bg-sky-400/10 hover:text-white"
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
