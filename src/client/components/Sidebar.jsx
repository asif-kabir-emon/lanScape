import {
  Activity,
  Gauge,
  LayoutDashboard,
  Laptop,
  Network,
  RadioTower,
  Router,
  Wifi
} from "lucide-react";
import { NAV } from "../constants.js";
import { value } from "../utils.js";

const NAV_ICONS = {
  overview: LayoutDashboard,
  devices: Laptop,
  ports: Network,
  speed: Gauge,
  wifi: Wifi
};

export function Sidebar({ activePage, onNavigate, summary }) {
  const wifiLabel = summary?.wifi?.ssid || "Local network";
  const interfaceAddress = summary?.interfaces?.[0]?.address;

  return (
    <aside
      className="grid min-h-0 shrink-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 overflow-hidden border-b border-white/10 bg-[#080d17]/85 px-4 py-3 shadow-[inset_0_-1px_rgba(255,255,255,0.03)] backdrop-blur-2xl backdrop-saturate-150 xl:sticky xl:top-0 xl:h-screen xl:grid-cols-1 xl:grid-rows-[auto_minmax(0,1fr)_auto] xl:items-stretch xl:gap-0 xl:border-r xl:border-b-0 xl:px-4 xl:py-5"
      aria-label="Sections"
    >
      <div className="flex min-w-0 items-center gap-3 xl:border-b xl:border-white/8 xl:px-2 xl:pb-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-sky-300/25 bg-sky-500/90 text-white shadow-[inset_0_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,102,255,0.3)]">
          <RadioTower size={19} strokeWidth={2.2} />
        </span>
        <div className="min-w-0">
          <strong className="block truncate text-[15px] font-semibold text-white">LANScope</strong>
          <small className="mt-0.5 block truncate text-xs text-slate-400">{wifiLabel}</small>
        </div>
      </div>

      <nav className="col-span-2 flex min-h-0 min-w-0 gap-1.5 overflow-x-auto xl:col-span-1 xl:grid xl:content-start xl:gap-1 xl:overflow-x-visible xl:overflow-y-auto xl:py-5">
        <p className="hidden px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 xl:block">
          Network
        </p>
        {NAV.map((item) => {
          const Icon = NAV_ICONS[item.id] || Activity;
          const active = activePage === item.id;
          return (
            <a
              aria-current={active ? "page" : undefined}
              className={`group relative min-h-10 shrink-0 justify-start gap-2.5 whitespace-nowrap rounded-xl border px-3 text-sm font-medium shadow-none transition xl:w-full ${
                active
                  ? "border-white/15 bg-white/12 text-white shadow-[inset_0_1px_rgba(255,255,255,0.08),0_5px_16px_rgba(0,0,0,0.16)]"
                  : "border-transparent bg-transparent text-slate-400 hover:border-white/8 hover:bg-white/6 hover:text-slate-100"
              } inline-flex items-center`}
              href={item.path}
              key={item.id}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.id);
              }}
            >
              <Icon
                className={active ? "text-sky-300" : "text-slate-500 group-hover:text-slate-300"}
                size={17}
                strokeWidth={2}
              />
              <span>{item.label}</span>
              {active && (
                <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]" />
              )}
            </a>
          );
        })}
      </nav>

      <div className="relative z-10 hidden border-t border-white/8 bg-[#080d17]/90 px-2 pt-4 backdrop-blur-2xl xl:block">
        <div className="rounded-xl border border-white/8 bg-white/[0.045] p-3 shadow-[inset_0_1px_rgba(255,255,255,0.04)]">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/7 text-slate-300">
              <Router size={16} />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-xs font-semibold text-slate-100">
                {value(summary?.hostname)}
              </span>
              <small className="mt-0.5 block truncate text-[11px] text-slate-500">
                {interfaceAddress || value(summary?.platform)}
              </small>
            </div>
            <span className="ml-auto size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]" />
          </div>
        </div>
      </div>
    </aside>
  );
}
