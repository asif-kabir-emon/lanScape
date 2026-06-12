import { ArrowUpDown, Search, SlidersHorizontal, X } from "lucide-react";

export function DeviceFilters({
  filter,
  setFilter,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  sort,
  setSort,
  types,
  resultCount,
  totalDeviceCount
}) {
  const hasFilters = Boolean(filter || statusFilter !== "all" || typeFilter !== "all" || sort !== "status");
  const clearFilters = () => {
    setFilter("");
    setStatusFilter("all");
    setTypeFilter("all");
    setSort("status");
  };

  return (
    <section
      className="mb-4 rounded-xl border border-white/[0.11] bg-[#1d2839]/65 p-3 shadow-[inset_0_1px_rgba(255,255,255,0.07),0_10px_28px_rgba(0,0,0,0.18)] backdrop-blur-2xl"
      aria-label="Device filters"
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_auto_minmax(150px,0.38fr)_minmax(150px,0.38fr)_auto]">
        <label className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-white/12 bg-[#070c15]/80 px-3 text-slate-400 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22),0_1px_rgba(255,255,255,0.04)] focus-within:border-blue-400/90 focus-within:shadow-[0_0_0_3px_rgba(10,132,255,0.14)]">
          <Search size={16} />
          <input
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-slate-100 shadow-none outline-none placeholder:text-slate-500 focus:border-0 focus:shadow-none"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Search IP, MAC, host, model..."
            autoComplete="off"
          />
          {filter && (
            <button
              aria-label="Clear search"
              className="min-h-6 w-6 shrink-0 rounded-md border-0 bg-transparent p-0 text-slate-500 shadow-none hover:bg-white/8 hover:text-white"
              onClick={() => setFilter("")}
              type="button"
            >
              <X size={14} />
            </button>
          )}
        </label>

        <div
          className="grid grid-cols-3 rounded-lg border border-white/10 bg-[#070c15]/75 p-1"
          aria-label="Filter by status"
        >
        {[
          ["all", "All"],
          ["online", "Online"],
          ["offline", "Offline"]
        ].map(([id, label]) => (
          <button
            className={`min-h-8 rounded-md border-0 bg-transparent px-3 text-xs font-semibold shadow-none backdrop-blur-none transition ${
              statusFilter === id ? "bg-white/12 text-white shadow-[inset_0_1px_rgba(255,255,255,0.08),0_2px_7px_rgba(0,0,0,0.18)]" : "text-slate-400 hover:bg-white/6 hover:text-white"
            }`}
            aria-pressed={statusFilter === id}
            key={id}
            onClick={() => setStatusFilter(id)}
            type="button"
          >
            {label}
          </button>
        ))}
        </div>

        <label className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-white/12 bg-[#070c15]/80 px-3 text-slate-400 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22),0_1px_rgba(255,255,255,0.04)] focus-within:border-blue-400/90 focus-within:shadow-[0_0_0_3px_rgba(10,132,255,0.14)]">
          <SlidersHorizontal size={15} />
          <select
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-slate-100 shadow-none outline-none focus:border-0 focus:shadow-none"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Type filter"
          >
            <option value="all">All types</option>
            {types.map((type) => (
              <option value={type} key={type}>{type}</option>
            ))}
          </select>
        </label>

        <label className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-white/12 bg-[#070c15]/80 px-3 text-slate-400 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22),0_1px_rgba(255,255,255,0.04)] focus-within:border-blue-400/90 focus-within:shadow-[0_0_0_3px_rgba(10,132,255,0.14)]">
          <ArrowUpDown size={15} />
          <select
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-slate-100 shadow-none outline-none focus:border-0 focus:shadow-none"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort devices"
          >
            <option value="status">Status</option>
            <option value="ip">IP address</option>
            <option value="type">Device type</option>
            <option value="lastSeen">Last seen</option>
          </select>
        </label>

        <div className="col-span-full flex min-h-8 items-center justify-between gap-2 px-1 text-xs text-slate-500 lg:col-span-1 lg:justify-end lg:px-0">
          <span className="whitespace-nowrap tabular-nums">
            {resultCount === totalDeviceCount ? `${resultCount} devices` : `${resultCount} of ${totalDeviceCount}`}
          </span>
          {hasFilters && (
            <button
              className="min-h-7 rounded-md border-0 bg-transparent px-2 text-xs text-sky-300 shadow-none hover:bg-sky-400/10"
              onClick={clearFilters}
              type="button"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
