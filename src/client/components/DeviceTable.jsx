import { ChevronRight } from "lucide-react";
import { formatLastSeen, value } from "../utils.js";

const headerCell = "sticky top-0 z-10 overflow-hidden whitespace-nowrap border-b border-line bg-[#2d3b4e]/85 px-3 py-3 text-left align-middle text-xs font-bold uppercase text-slate-300 backdrop-blur-lg";
const bodyCell = "overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-3 py-3 text-left align-middle text-sm";

export function DeviceTable({ devices, activeIp, setActiveIp, setPortHost }) {
  return (
    <section
      className="min-w-0 overflow-hidden rounded-lg border border-white/[0.115] bg-[#1d2839]/65 shadow-[inset_0_1px_rgba(255,255,255,0.07),0_12px_34px_rgba(0,0,0,0.2)] backdrop-blur-2xl"
      aria-label="Discovered devices"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2>Devices</h2>
          <p className="mt-1 text-muted">{devices.length} devices found</p>
        </div>
      </div>
      <div className="max-w-full overflow-x-auto overscroll-x-contain [scrollbar-color:#46566d_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-[#172131] [&::-webkit-scrollbar-thumb]:bg-[#46566d] [&::-webkit-scrollbar-track]:bg-white/[0.025] [&::-webkit-scrollbar]:h-2.5">
        <table className="w-full min-w-[860px] table-fixed border-collapse">
          <thead>
            <tr>
              <th className={`${headerCell} w-[78px]`}>Status</th>
              <th className={`${headerCell} w-[132px] overflow-visible text-clip`}>IP address</th>
              <th className={`${headerCell} w-[146px]`}>MAC</th>
              <th className={`${headerCell} w-[92px]`}>Last seen</th>
              <th className={`${headerCell} w-[170px]`}>Device</th>
              <th className={`${headerCell} w-[242px]`}>System details</th>
              <th className={`${headerCell} w-11 overflow-visible px-1.5 text-center text-clip`} aria-label="Open details" />
            </tr>
          </thead>
          <tbody>
            {devices.length ? devices.map((device) => (
              <tr
                className={`cursor-pointer odd:bg-white/[0.01] transition-colors hover:bg-white/[0.065] ${
                  device.ip === activeIp ? "bg-blue-500/15" : ""
                }`}
                key={device.ip}
                onClick={(event) => {
                  if (event.target.closest("input, button")) return;
                  setActiveIp(device.ip);
                }}
              >
                <td className={`${bodyCell} w-[78px]`}>
                  <span className={`inline-flex min-h-6 items-center whitespace-nowrap rounded-md border px-2 text-xs font-bold ${
                    device.status === "online"
                      ? "border-emerald-400/15 bg-emerald-400/15 text-good"
                      : "border-white/[0.07] bg-white/[0.075] text-slate-300"
                  }`}>
                    {device.status}
                  </span>
                </td>
                <td className={`${bodyCell} w-[132px] overflow-visible text-clip`}>
                  <button
                    className="min-h-0 w-auto max-w-none overflow-visible whitespace-nowrap border-0 bg-transparent p-0 text-left font-extrabold text-sky-300 shadow-none [backdrop-filter:none] [-webkit-backdrop-filter:none] hover:bg-transparent"
                    type="button"
                    onClick={() => {
                      setActiveIp(device.ip);
                      setPortHost(device.ip);
                    }}
                  >
                    {device.ip}
                  </button>
                </td>
                <td className={`${bodyCell} w-[146px]`} title={value(device.mac)}>{value(device.mac)}</td>
                <td className={`${bodyCell} w-[92px]`}>{formatLastSeen(device)}</td>
                <td className={`${bodyCell} w-[170px]`}>
                  <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-slate-100" title={value(device.type)}>
                    {value(device.type)}
                  </strong>
                  <span className="mt-1 block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-normal text-slate-500" title={value(device.hostName || device.name)}>
                    {value(device.hostName || device.name, "No host name")}
                  </span>
                </td>
                <td className={`${bodyCell} w-[242px]`}>
                  <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-slate-100" title={value(device.model)}>
                    {value(device.model, "Unknown model")}
                  </strong>
                  <span
                    className="mt-1 block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-normal text-slate-500"
                    title={[device.operatingSystem, device.hardwareVersion].filter(Boolean).join(" · ")}
                  >
                    {[device.operatingSystem, device.hardwareVersion].filter(Boolean).join(" · ") || "No system details"}
                  </span>
                </td>
                <td className={`${bodyCell} w-11 overflow-visible px-1.5 text-center text-clip`}>
                  <button
                    aria-label={`Inspect ${device.ip}`}
                    className="min-h-7 w-7 overflow-visible rounded-md border-0 bg-transparent p-0 text-slate-500 shadow-none [backdrop-filter:none] [-webkit-backdrop-filter:none] hover:bg-white/8 hover:text-sky-300"
                    onClick={() => setActiveIp(device.ip)}
                    type="button"
                  >
                    <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" className="h-44 border-b border-line text-center align-middle text-muted">
                  No matching devices.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
