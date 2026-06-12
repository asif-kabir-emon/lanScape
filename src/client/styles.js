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
  .toolbar,
  .panel-head {
    @apply flex flex-wrap items-center gap-2.5;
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

  .inspector,
  .single-panel {
    @apply rounded-lg border;
    background: rgba(29, 40, 57, 0.66);
    border-color: rgba(255, 255, 255, 0.115);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 12px 34px rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

  .toolbar {
    @apply mb-4 rounded-lg border p-3;
    background: rgba(29, 40, 57, 0.64);
    border-color: rgba(255, 255, 255, 0.11);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.07), 0 10px 28px rgba(0, 0, 0, 0.18);
    backdrop-filter: blur(24px) saturate(135%);
    -webkit-backdrop-filter: blur(24px) saturate(135%);
  }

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

  .inspector {
    @apply min-w-0 overflow-hidden;
  }

  .port-report-table {
    @apply w-full table-fixed border-collapse;
  }

  .port-report-table th,
  .port-report-table td {
    @apply overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-3 py-3 text-left align-middle text-sm;
  }

  .port-report-table th {
    @apply sticky top-0 z-10 text-xs font-bold uppercase text-slate-300;
    background: rgba(45, 59, 78, 0.84);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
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

  .inspector {
    @apply fixed inset-y-3 right-3 z-50 w-[min(390px,calc(100vw-24px))] overflow-y-auto rounded-xl border p-5 shadow-2xl;
    background: rgba(20, 31, 47, 0.94);
    border-color: rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(28px) saturate(140%);
    -webkit-backdrop-filter: blur(28px) saturate(140%);
  }

  .inspector-backdrop {
    @apply fixed inset-0 z-40 bg-black/40;
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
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

  .details dt {
    @apply text-xs font-black uppercase text-muted;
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

}
`;
