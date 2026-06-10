export const INLINE_CSS_SOURCE = String.raw`
@import "tailwindcss";

@source "../src/client/**/*.jsx";

@theme {
  --color-ink: #f5f7fb;
  --color-muted: #aab4c5;
  --color-panel: #172131;
  --color-panel2: #202c3d;
  --color-panel3: #293649;
  --color-line: #3b485a;
  --color-good: #32d583;
}

@layer base {
  * {
    @apply box-border;
  }

  html,
  body,
  #root {
    height: 100%;
    overflow: hidden;
    color-scheme: dark;
  }

  body {
    @apply m-0 min-w-80 bg-[#0b1019] text-ink;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  button,
  input,
  select {
    font: inherit;
  }

  h1,
  h2,
  p {
    @apply m-0;
  }

  h1 {
    @apply max-w-3xl text-3xl font-bold leading-tight tracking-normal md:text-5xl;
  }

  h2 {
    @apply text-base font-bold;
  }

  ::selection {
    background: rgba(10, 132, 255, 0.34);
    color: white;
  }
}

@layer components {
  .topbar {
    @apply mb-5 grid gap-4 md:flex md:items-start md:justify-between;
  }

  .eyebrow {
    @apply mb-2 text-xs font-bold uppercase text-sky-300;
    letter-spacing: 0.04em;
  }

  .top-meta,
  .actions,
  .toolbar,
  .panel-head {
    @apply flex flex-wrap items-center gap-2.5;
  }

  .top-meta {
    @apply mt-3;
  }

  .actions {
    @apply justify-start md:justify-end;
  }

  button {
    @apply inline-flex min-h-9 cursor-pointer items-center justify-center rounded-lg border px-3 font-bold text-ink disabled:cursor-wait disabled:opacity-60;
    background: rgba(255, 255, 255, 0.075);
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.08), 0 2px 8px rgba(0, 0, 0, 0.12);
    backdrop-filter: blur(16px) saturate(135%);
    -webkit-backdrop-filter: blur(16px) saturate(135%);
    transition: background-color 150ms ease, border-color 150ms ease, transform 150ms ease;
  }

  button:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.18);
  }

  button:active {
    transform: scale(0.985);
  }

  .primary {
    @apply text-white;
    background: rgba(10, 132, 255, 0.9);
    border-color: rgba(110, 190, 255, 0.74);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.24), 0 6px 20px rgba(0, 98, 230, 0.3);
  }

  .primary:hover {
    background: rgba(28, 145, 255, 0.96);
  }

  .toggle {
    @apply inline-flex min-h-9 items-center gap-2 font-extrabold text-muted;
  }

  .toggle input {
    @apply h-4 w-4 accent-blue-500;
  }

  .pill {
    @apply inline-flex min-h-6 items-center rounded-md px-2 text-xs font-bold text-emerald-300;
    background: rgba(48, 209, 88, 0.13);
    border: 1px solid rgba(48, 209, 88, 0.14);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.06);
  }

  .pill.muted {
    @apply text-slate-300;
    background: rgba(255, 255, 255, 0.075);
    border-color: rgba(255, 255, 255, 0.08);
  }

  .status-grid {
    @apply mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4;
  }

  .dashboard-grid {
    @apply mb-5;
  }

  .status-grid article,
  .devices,
  .inspector,
  .summary-panel,
  .single-panel {
    @apply rounded-lg border;
    background: rgba(29, 40, 57, 0.66);
    border-color: rgba(255, 255, 255, 0.115);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 12px 34px rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

  .status-grid article {
    @apply grid min-h-24 content-between p-4;
  }

  .clickable-card {
    @apply cursor-pointer transition hover:-translate-y-0.5;
  }

  .clickable-card:hover {
    background: rgba(39, 54, 76, 0.76);
    border-color: rgba(105, 180, 255, 0.36);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.1), 0 16px 40px rgba(0, 0, 0, 0.24);
  }

  .status-grid span,
  .details dt {
    @apply text-xs font-black uppercase text-muted;
  }

  .status-grid strong {
    @apply break-words text-2xl font-black;
  }

  .status-grid small,
  .table-head p,
  .port-results,
  .speed-hero span,
  .error-text {
    @apply text-muted;
  }

  .toolbar {
    @apply mb-4 rounded-lg border p-3;
    background: rgba(29, 40, 57, 0.64);
    border-color: rgba(255, 255, 255, 0.11);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 10px 28px rgba(0, 0, 0, 0.18);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

  .overview-actions {
    @apply mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4;
  }

  .overview-actions button {
    @apply grid min-h-32 content-start items-start justify-start justify-items-start gap-2.5 rounded-lg border p-5 text-left;
    background: rgba(29, 40, 57, 0.66);
    border-color: rgba(255, 255, 255, 0.115);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 12px 34px rgba(0, 0, 0, 0.18);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

  .overview-actions button:hover {
    background: rgba(39, 54, 76, 0.76);
    border-color: rgba(105, 180, 255, 0.36);
  }

  .overview-actions strong {
    @apply text-base font-black;
  }

  .overview-actions span,
  .summary-panel p {
    @apply leading-6 text-muted;
  }

  .summary-panel,
  .single-panel {
    @apply p-5;
  }

  .single-panel {
    @apply max-w-3xl;
  }

  input,
  select {
    @apply min-h-9 rounded-lg border px-3 text-ink outline-none;
    background: rgba(7, 12, 21, 0.52);
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.22), 0 1px rgba(255, 255, 255, 0.04);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  input:focus,
  select:focus {
    border-color: rgba(10, 132, 255, 0.9);
    box-shadow: 0 0 0 4px rgba(10, 132, 255, 0.18), inset 0 1px 2px rgba(0, 0, 0, 0.18);
  }

  .toolbar input {
    @apply min-w-0 flex-1 md:min-w-80;
  }

  .content-grid {
    @apply grid items-start gap-4;
  }

  .content-grid.with-inspector {
    @apply xl:grid-cols-[minmax(0,1fr)_330px];
  }

  .devices,
  .inspector {
    @apply min-w-0 overflow-hidden;
  }

  .table-head {
    @apply flex items-center justify-between gap-3 border-b border-line px-5 py-4;
  }

  .table-head p {
    @apply mt-1;
  }

  .table-wrap {
    @apply overflow-x-auto;
    scrollbar-color: #46566d transparent;
  }

  table {
    @apply w-full table-fixed border-collapse;
    min-width: 1480px;
  }

  th,
  td {
    @apply overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-3 py-3 text-left align-middle text-sm;
  }

  th {
    @apply text-xs font-bold uppercase text-slate-300;
    background: rgba(45, 59, 78, 0.84);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  th:nth-child(1),
  td:nth-child(1) {
    width: 92px;
  }

  th:nth-child(2),
  td:nth-child(2) {
    width: 126px;
  }

  th:nth-child(3),
  td:nth-child(3) {
    width: 164px;
  }

  th:nth-child(4),
  td:nth-child(4) {
    width: 112px;
  }

  th:nth-child(5),
  td:nth-child(5) {
    width: 136px;
  }

  th:nth-child(6),
  td:nth-child(6) {
    width: 180px;
  }

  th:nth-child(7),
  td:nth-child(7) {
    width: 170px;
  }

  th:nth-child(8),
  td:nth-child(8) {
    width: 200px;
  }

  th:nth-child(9),
  td:nth-child(9) {
    width: 210px;
  }

  th:nth-child(10),
  td:nth-child(10) {
    width: 110px;
  }

  .port-report-table {
    min-width: 780px;
  }

  .port-report-table th:nth-child(1),
  .port-report-table td:nth-child(1) {
    width: 100px;
  }

  .port-report-table th:nth-child(2),
  .port-report-table td:nth-child(2) {
    width: 150px;
  }

  .port-report-table th:nth-child(3),
  .port-report-table td:nth-child(3) {
    width: 120px;
  }

  .port-report-table th:nth-child(4),
  .port-report-table td:nth-child(4) {
    width: 110px;
  }

  .port-report-table th:nth-child(5),
  .port-report-table td:nth-child(5) {
    width: 300px;
  }

  tbody tr {
    @apply cursor-pointer odd:bg-white/[0.01];
    transition: background-color 140ms ease;
  }

  tbody tr:hover {
    background: rgba(255, 255, 255, 0.065);
  }

  .active-row {
    background: rgba(10, 132, 255, 0.14);
  }

  .status {
    @apply inline-flex min-h-6 items-center whitespace-nowrap rounded-md px-2 text-xs font-bold text-slate-300;
    background: rgba(255, 255, 255, 0.075);
    border: 1px solid rgba(255, 255, 255, 0.07);
  }

  .status.online {
    @apply text-good;
    background: rgba(48, 209, 88, 0.14);
    border-color: rgba(48, 209, 88, 0.13);
  }

  .linklike {
    @apply min-h-0 whitespace-nowrap border-0 bg-transparent p-0 text-left font-extrabold text-sky-300 hover:bg-transparent;
  }

  .empty {
    @apply h-44 text-center align-middle text-muted;
  }

  .inspector {
    @apply p-4;
  }

  .panel-head {
    @apply justify-between;
  }

  .inspector-actions {
    @apply flex items-center gap-2;
  }

  .ghost-button {
    @apply min-h-7 rounded-md px-2 text-xs text-slate-300;
  }

  .details {
    @apply mt-4 grid grid-cols-[104px_minmax(0,1fr)] gap-x-3 gap-y-2.5;
  }

  .details.compact {
    @apply grid-cols-[96px_minmax(0,1fr)];
  }

  .details dd {
    @apply m-0 min-w-0 break-words font-bold text-slate-100;
  }

  .port-form {
    @apply mt-3 grid gap-3;
  }

  .port-form.wide {
    @apply items-end lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px];
  }

  .port-form label {
    @apply grid gap-1.5 text-sm font-extrabold text-muted;
  }

  .port-form input,
  .port-form button {
    @apply w-full;
  }

  .port-form button {
    @apply border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-500;
  }

  .quick-hosts {
    @apply mt-4 flex flex-wrap gap-2;
  }

  .quick-hosts button {
    @apply min-h-8 text-sky-300;
  }

  .speed-panel {
    @apply grid gap-5;
  }

  .cloudflare-speed {
    @apply rounded-lg border p-5;
    background: rgba(29, 40, 57, 0.66);
    border-color: rgba(255, 255, 255, 0.115);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 12px 34px rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

  .duration-control {
    @apply grid max-w-xs gap-1.5 text-sm font-extrabold text-muted;
  }

  .speed-stage {
    @apply grid items-center gap-8 border-y border-line py-8 lg:grid-cols-[minmax(280px,420px)_minmax(0,1fr)];
  }

  .speed-gauge {
    @apply mx-auto grid aspect-square w-full max-w-96 place-items-center rounded-full;
    background: conic-gradient(
      #f59e0b 0deg,
      #f97316 var(--speed-progress),
      #273449 var(--speed-progress),
      #273449 360deg
    );
  }

  .speed-gauge-inner {
    @apply grid h-[82%] w-[82%] place-content-center rounded-full border text-center;
    background: rgba(12, 18, 29, 0.82);
    border-color: rgba(255, 255, 255, 0.13);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.08), 0 18px 45px rgba(0, 0, 0, 0.34);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  .speed-gauge-inner span,
  .quality-grid span {
    @apply text-xs font-black uppercase text-muted;
  }

  .speed-gauge-inner strong {
    @apply mt-2 block text-5xl font-black md:text-6xl;
  }

  .speed-gauge-inner small,
  .quality-grid small {
    @apply mt-1 text-sm font-bold text-muted;
  }

  .speed-controls {
    @apply grid content-center gap-5;
  }

  .speed-controls p {
    @apply max-w-xl text-lg leading-7 text-slate-300;
  }

  .speed-start {
    @apply min-h-14 max-w-xs text-base text-white;
    background: rgba(255, 149, 0, 0.9);
    border-color: rgba(255, 190, 86, 0.72);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.24), 0 7px 22px rgba(220, 98, 0, 0.26);
  }

  .speed-start:hover {
    background: rgba(255, 159, 18, 0.96);
  }

  .quality-grid {
    @apply grid grid-cols-2 gap-px overflow-hidden rounded-lg border sm:grid-cols-3 xl:grid-cols-6;
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.11);
  }

  .quality-grid > div {
    @apply grid min-h-28 content-center p-4;
    background: rgba(26, 37, 53, 0.78);
  }

  .quality-grid strong {
    @apply mt-2 text-2xl font-black;
  }

  .speed-details {
    @apply max-w-2xl;
  }
}
`;
