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
    <section className="device-toolbar" aria-label="Device filters">
      <label className="device-search">
        <Search size={16} />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Search IP, MAC, host, model..."
          autoComplete="off"
        />
        {filter && (
          <button aria-label="Clear search" onClick={() => setFilter("")} type="button">
            <X size={14} />
          </button>
        )}
      </label>

      <div className="status-segments" aria-label="Filter by status">
        {[
          ["all", "All"],
          ["online", "Online"],
          ["offline", "Offline"]
        ].map(([id, label]) => (
          <button
            aria-pressed={statusFilter === id}
            className={statusFilter === id ? "active" : ""}
            key={id}
            onClick={() => setStatusFilter(id)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      <label className="select-control">
        <SlidersHorizontal size={15} />
        <select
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

      <label className="select-control">
        <ArrowUpDown size={15} />
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort devices">
          <option value="status">Status</option>
          <option value="ip">IP address</option>
          <option value="type">Device type</option>
          <option value="lastSeen">Last seen</option>
        </select>
      </label>

      <div className="device-filter-meta">
        <span>{resultCount === totalDeviceCount ? `${resultCount} devices` : `${resultCount} of ${totalDeviceCount}`}</span>
        {hasFilters && (
          <button onClick={clearFilters} type="button">
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
