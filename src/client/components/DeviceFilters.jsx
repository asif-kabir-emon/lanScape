export function DeviceFilters({
  filter,
  setFilter,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  sort,
  setSort,
  types
}) {
  return (
    <section className="toolbar" aria-label="Device filters">
      <input
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder="Search devices"
        autoComplete="off"
      />
      <select
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value)}
        aria-label="Status filter"
      >
        <option value="all">All status</option>
        <option value="online">Online</option>
        <option value="offline">Offline</option>
      </select>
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
      <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort devices">
        <option value="status">Sort by status</option>
        <option value="ip">Sort by IP</option>
        <option value="type">Sort by type</option>
        <option value="lastSeen">Sort by last seen</option>
      </select>
    </section>
  );
}
