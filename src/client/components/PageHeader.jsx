import { formatTime } from "../utils.js";

export function PageHeader({ title, subtitle, scanning, onScan, scanTime, activePage, onNavigate }) {
  return (
    <section className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between" aria-label="Scanner controls">
      <div className="min-w-0">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-sky-300">Local device tool</p>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-normal md:text-5xl">{title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex min-h-6 items-center rounded-md border border-emerald-400/15 bg-emerald-400/13 px-2 text-xs font-bold text-emerald-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
            {subtitle}
          </span>
          <span className="inline-flex min-h-6 items-center rounded-md border border-white/8 bg-white/8 px-2 text-xs font-bold text-slate-300 shadow-[inset_0_1px_rgba(255,255,255,0.06)]">
            {scanTime ? `Updated ${formatTime(scanTime)}` : "Not scanned yet"}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
        {activePage !== "overview" && (
          <button
            className="min-h-10 rounded-lg border border-white/12 bg-white/[0.08] px-4 font-bold text-slate-100 shadow-[inset_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.12)] backdrop-blur-[16px] backdrop-saturate-[135%] transition hover:border-white/18 hover:bg-white/[0.12]"
            onClick={() => onNavigate("overview")}
            type="button"
          >
            Overview
          </button>
        )}
        <button
          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-sky-300/70 bg-blue-500/90 px-4 font-bold text-white shadow-[inset_0_1px_rgba(255,255,255,0.24),0_6px_20px_rgba(0,98,230,0.3)] transition hover:bg-blue-400 disabled:cursor-wait disabled:opacity-60"
          disabled={scanning}
          onClick={onScan}
          type="button"
        >
          {scanning ? "Scanning..." : "Scan network"}
        </button>
      </div>
    </section>
  );
}
