import { formatLastSeen, value } from "../utils.js";

export function DeviceTable({ devices, activeIp, setActiveIp, setPortHost }) {
  return (
    <section className="devices" aria-label="Discovered devices">
      <div className="table-head">
        <div>
          <h2>Devices</h2>
          <p>{devices.length} devices found</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>IP address</th>
              <th>MAC</th>
              <th>Last seen</th>
              <th>Type</th>
              <th>Host name</th>
              <th>Model</th>
              <th>Operating system</th>
              <th>Hardware ID</th>
              <th>Ping</th>
            </tr>
          </thead>
          <tbody>
            {devices.length ? devices.map((device) => (
              <tr
                className={device.ip === activeIp ? "active-row" : ""}
                key={device.ip}
                onClick={(event) => {
                  if (event.target.closest("input, button")) return;
                  setActiveIp(device.ip);
                }}
              >
                <td>
                  <span className={`status ${device.status === "online" ? "online" : ""}`}>
                    {device.status}
                  </span>
                </td>
                <td>
                  <button
                    className="linklike"
                    type="button"
                    onClick={() => {
                      setActiveIp(device.ip);
                      setPortHost(device.ip);
                    }}
                  >
                    {device.ip}
                  </button>
                </td>
                <td title={value(device.mac)}>{value(device.mac)}</td>
                <td>{formatLastSeen(device)}</td>
                <td title={value(device.type)}>{value(device.type)}</td>
                <td title={value(device.hostName || device.name)}>{value(device.hostName || device.name)}</td>
                <td title={value(device.model)}>{value(device.model)}</td>
                <td title={value(device.operatingSystem)}>{value(device.operatingSystem)}</td>
                <td title={value(device.hardwareVersion)}>{value(device.hardwareVersion)}</td>
                <td>{device.pingAttempts ? `${device.pingAttempts}/4` : "-"}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan="10" className="empty">No matching devices.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
