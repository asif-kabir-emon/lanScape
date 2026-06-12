import {
  Activity,
  ArrowDown,
  ArrowUp,
  Gamepad2,
  Globe2,
  Radio,
  RotateCcw,
  Server,
  Video,
  Zap
} from "lucide-react";
import { formatTime, value } from "../utils.js";

function qualityFor(result) {
  if (!result) return null;
  const latency = result.latencyMs || 999;
  const loaded = Math.max(result.downloadLatencyMs || 999, result.uploadLatencyMs || 999);
  const speed = Math.min(result.downloadMbps || 0, (result.uploadMbps || 0) * 2);
  if (latency < 35 && loaded < 120 && speed >= 50) return { label: "Excellent", color: "text-emerald-300" };
  if (latency < 60 && loaded < 220 && speed >= 20) return { label: "Good", color: "text-sky-300" };
  if (latency < 100 && speed >= 8) return { label: "Fair", color: "text-amber-300" };
  return { label: "Limited", color: "text-red-300" };
}

function ResultMetric({ icon: Icon, label, number, unit, color }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className={`grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.06] ${color}`}>
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <span className="block text-[11px] font-bold uppercase text-slate-500">{label}</span>
        <strong className="block truncate text-xl font-semibold tabular-nums text-white">
          {value(number)} <small className="text-xs font-medium text-slate-400">{unit}</small>
        </strong>
      </div>
    </div>
  );
}

function phaseText(phase) {
  if (phase === "server") return "Selecting the best server";
  if (phase === "latency") return "Testing ping";
  if (phase === "download") return "Testing download";
  if (phase === "upload") return "Testing upload";
  if (phase === "complete") return "Test complete";
  if (phase === "error") return "Test failed";
  return "Ready to test";
}

function Gauge({ testing, phase, progress, liveSpeed, onStart, hasResult }) {
  const transferActive = phase === "download" || phase === "upload";
  const normalized = Math.min(Math.log10(Math.max(liveSpeed, 1)) / 3, 1);
  const needleAngle = -128 + normalized * 256;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[390px]">
      <div
        className="absolute inset-0 rounded-full p-[9px] shadow-[0_28px_80px_rgba(0,0,0,0.38)]"
        style={{
          background: `conic-gradient(from 225deg, #16a8f4 0deg, #3ddbd9 ${Math.max(progress, 1) * 2.7}deg, rgba(255,255,255,.075) 0deg, rgba(255,255,255,.075) 270deg, transparent 270deg)`
        }}
      >
        <div className="size-full rounded-full border border-white/10 bg-[#0c1522]/95 shadow-[inset_0_1px_rgba(255,255,255,0.08)]" />
      </div>

      <div className="absolute inset-[13%] rounded-full border border-white/[0.07] bg-white/[0.025]" />
      {[0, 1, 5, 10, 50, 100, 500, 1000].map((mark, index) => {
        const angle = -128 + index * (256 / 7);
        return (
          <span
            className="absolute left-1/2 top-1/2 hidden text-[10px] font-semibold tabular-nums text-slate-600 sm:block"
            key={mark}
            style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-166px) rotate(${-angle}deg)` }}
          >
            {mark}
          </span>
        );
      })}

      {testing && transferActive && (
        <div
          className="absolute left-1/2 top-1/2 h-[31%] w-0.5 origin-bottom rounded-full bg-gradient-to-t from-sky-300 to-white shadow-[0_0_14px_rgba(125,211,252,0.9)] transition-transform duration-200"
          style={{ transform: `translate(-50%, -100%) rotate(${needleAngle}deg)` }}
        />
      )}

      <div className="absolute inset-[25%] grid place-items-center text-center">
        {testing ? (
          <div>
            <Activity className="mx-auto mb-3 animate-pulse text-sky-300" size={23} />
            <span className="text-xs font-bold uppercase text-slate-500">{phaseText(phase)}</span>
            <strong className="mt-2 block text-5xl font-semibold tabular-nums text-white">
              {transferActive ? Number(liveSpeed || 0).toFixed(2) : phase === "latency" ? "PING" : "..."}
            </strong>
            <small className="mt-1 block text-sm text-slate-400">{transferActive ? "Mbps" : "Please wait"}</small>
          </div>
        ) : (
          <button
            aria-label={hasResult ? "Run speed test again" : "Start speed test"}
            className="grid size-36 place-content-center rounded-full border border-sky-300/60 bg-sky-400/10 p-0 text-sky-200 shadow-[inset_0_1px_rgba(255,255,255,0.14),0_0_42px_rgba(14,165,233,0.2)] hover:scale-[1.03] hover:bg-sky-400/20"
            onClick={onStart}
            type="button"
          >
            {hasResult ? <RotateCcw className="mx-auto mb-2" size={24} /> : <Zap className="mx-auto mb-2" size={27} />}
            <strong className="text-3xl font-semibold">{hasResult ? "Again" : "GO"}</strong>
          </button>
        )}
      </div>
    </div>
  );
}

export function SpeedPage({
  speedResult,
  runSpeedTest,
  testingSpeed,
  speedPhase,
  speedProgress,
  speedLive
}) {
  const quality = qualityFor(speedResult);
  const download = speedResult?.downloadMbps ?? speedLive.downloadMbps;
  const upload = speedResult?.uploadMbps ?? speedLive.uploadMbps;
  const latency = speedResult?.latencyMs ?? speedLive.latencyMs;
  const jitter = speedResult?.jitterMs ?? speedLive.jitterMs;
  const liveSpeed = speedPhase === "download"
    ? speedLive.currentMbps || download || 0
    : speedPhase === "upload"
      ? speedLive.currentMbps || upload || 0
      : 0;

  return (
    <section className="grid gap-4">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#172334]/70 shadow-[inset_0_1px_rgba(255,255,255,0.07),0_18px_48px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
        <div className="border-b border-white/10 px-5 py-4">
          <div className="grid gap-4 md:grid-cols-3">
            <ResultMetric icon={Activity} label="Ping" number={latency} unit="ms" color="text-emerald-300" />
            <ResultMetric icon={ArrowDown} label="Download" number={download} unit="Mbps" color="text-sky-300" />
            <ResultMetric icon={ArrowUp} label="Upload" number={upload} unit="Mbps" color="text-violet-300" />
          </div>
        </div>

        <div className="grid min-h-[510px] items-center gap-8 p-6 lg:grid-cols-[minmax(360px,0.95fr)_minmax(300px,0.75fr)] lg:p-10">
          <Gauge
            testing={testingSpeed}
            phase={speedPhase}
            progress={speedProgress}
            liveSpeed={liveSpeed}
            onStart={runSpeedTest}
            hasResult={Boolean(speedResult && !speedResult.error)}
          />

          <div className="max-w-lg">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.04em] text-sky-300">Internet performance</p>
            <h2 className="text-3xl font-semibold text-white">{phaseText(speedPhase)}</h2>
            <p className="mt-3 text-base leading-7 text-slate-400">
              A one-click multi-connection test measures idle ping, sustained download and upload speed, and latency while the connection is busy.
            </p>

            <div className="mt-7 grid gap-3">
              <div className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.035] p-3">
                <Server className="text-sky-300" size={19} />
                <div>
                  <span className="block text-xs font-bold uppercase text-slate-500">Test server</span>
                  <strong className="text-sm text-white">
                    {speedResult?.provider || speedLive.provider || "Automatic"}
                    {(speedResult?.serverLocation || speedLive.serverLocation) ? ` · ${speedResult?.serverLocation || speedLive.serverLocation}` : ""}
                  </strong>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.035] p-3">
                <Globe2 className="text-emerald-300" size={19} />
                <div>
                  <span className="block text-xs font-bold uppercase text-slate-500">Public IP</span>
                  <strong className="text-sm text-white">{speedResult?.clientIp || speedLive.clientIp || "Detected when test starts"}</strong>
                </div>
              </div>
            </div>

            {!testingSpeed && (
              <button
                className="mt-5 min-h-12 w-full gap-2 border-sky-300/70 bg-blue-500/90 text-white shadow-[inset_0_1px_rgba(255,255,255,0.24),0_6px_20px_rgba(0,98,230,0.3)] hover:bg-blue-400"
                onClick={runSpeedTest}
                type="button"
              >
                {speedResult ? <RotateCcw size={17} /> : <Zap size={17} />}
                {speedResult ? "Run again" : "Start speed test"}
              </button>
            )}
            {testingSpeed && (
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs font-semibold text-slate-400">
                  <span>{phaseText(speedPhase)}</span>
                  <span>{Math.round(speedProgress)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-[width] duration-200" style={{ width: `${speedProgress}%` }} />
                </div>
              </div>
            )}
            {speedResult && !speedResult.error && (
              <p className="mt-4 text-xs text-slate-500">
                {speedResult.totalDurationSeconds}s total · finished {formatTime(speedResult.finishedAt)}
              </p>
            )}
          </div>
        </div>
      </div>

      {speedResult?.error && (
        <p className="rounded-xl border border-red-300/15 bg-red-400/8 p-4 text-red-200">{speedResult.error}</p>
      )}

      {speedResult && !speedResult.error && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#1d2839]/65 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <h2>Responsiveness</h2>
              <strong className={`text-sm ${quality?.color}`}>{quality?.label}</strong>
            </div>
            <div className="mt-4 grid gap-3">
              {[
                ["Idle connection", speedResult.latencyMs, speedResult.jitterMs],
                ["During download", speedResult.downloadLatencyMs, speedResult.downloadJitterMs],
                ["During upload", speedResult.uploadLatencyMs, speedResult.uploadJitterMs]
              ].map(([label, resultLatency, resultJitter]) => (
                <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 rounded-lg border border-white/8 bg-white/[0.035] p-3" key={label}>
                  <span className="text-sm text-slate-300">{label}</span>
                  <strong className="tabular-nums text-white">{resultLatency} ms</strong>
                  <small className="text-slate-500">{resultJitter} ms jitter</small>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#1d2839]/65 p-5 backdrop-blur-xl">
            <h2>Connection experience</h2>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                [Video, "Streaming", speedResult.downloadMbps >= 25 ? "Great" : "Limited"],
                [Gamepad2, "Gaming", speedResult.latencyMs < 60 ? "Responsive" : "Lag likely"],
                [Radio, "Video calls", speedResult.uploadMbps >= 5 && speedResult.jitterMs < 30 ? "Stable" : "Unstable"]
              ].map(([Icon, label, verdict]) => (
                <div className="rounded-lg border border-white/8 bg-white/[0.035] p-3" key={label}>
                  <Icon className="mx-auto text-sky-300" size={18} />
                  <span className="mt-2 block text-xs text-slate-500">{label}</span>
                  <strong className="mt-1 block text-sm text-white">{verdict}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
