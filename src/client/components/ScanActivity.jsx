import { CheckCircle2, LoaderCircle, Radar } from "lucide-react";

const PHASE_LABELS = {
  discovery: "Discovering devices and reading neighbor tables",
  ping: "Testing each saved address with up to four pings",
  fingerprint: "Identifying responsive hosts and services",
  saving: "Saving the refreshed network inventory"
};

export function ScanActivity({ scanning, phase, progress, result }) {
  if (!scanning && !result) return null;

  if (scanning) {
    return (
      <section className="mb-4 rounded-xl border border-sky-300/15 bg-sky-400/[0.07] p-4 shadow-[inset_0_1px_rgba(255,255,255,0.05)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sky-400/15 text-sky-300">
            <LoaderCircle className="animate-spin" size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <strong className="text-sm font-semibold text-white">Network scan in progress</strong>
              <span className="text-xs font-semibold tabular-nums text-sky-300">{progress}%</span>
            </div>
            <p className="mt-1 truncate text-xs text-slate-400">{PHASE_LABELS[phase] || PHASE_LABELS.discovery}</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/7">
          <div className="h-full rounded-full bg-sky-400 transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </section>
    );
  }

  return (
    <section className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-300/12 bg-emerald-400/[0.055] px-4 py-3 backdrop-blur-xl">
      <CheckCircle2 className="text-emerald-300" size={18} />
      <strong className="text-sm font-semibold text-white">Scan complete</strong>
      <span className="text-xs text-slate-400">
        {result.onlineCount} online · {result.offlineCount} offline · {(result.durationMs / 1000).toFixed(1)}s
      </span>
      <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-500">
        <Radar size={14} /> {result.network || "Local network"}
      </span>
    </section>
  );
}
