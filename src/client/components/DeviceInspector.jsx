import { Fragment, useEffect } from "react";
import { X } from "lucide-react";
import { formatLastSeen, value } from "../utils.js";

export function DeviceInspector({ device, onClose }) {
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const items = [
    ["Status", device?.status],
    ["Type", device?.type],
    ["Host name", device?.hostName || device?.name],
    ["Model", device?.model],
    ["Operating system", device?.operatingSystem],
    ["Hardware ID", device?.hardwareVersion],
    ["Vendor", device?.vendor],
    ["IP", device?.ip],
    ["MAC", device?.mac],
    ["Ping", device?.pingAttempts ? `${device.pingAttempts}/4` : ""],
    ["Last seen", device ? formatLastSeen(device) : ""],
    ["Source", device?.source]
  ];

  return (
    <div className="inspector-backdrop" onClick={onClose} role="presentation">
      <aside
        aria-label="Selected device"
        aria-modal="true"
        className="inspector"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="panel-head">
          <h2>Device inspector</h2>
          <div className="inspector-actions">
            <span className={`pill ${device?.status === "online" ? "" : "muted"}`}>
              {device?.status === "online" ? "Live" : "Known"}
            </span>
            <button className="ghost-button" onClick={onClose} type="button" aria-label="Close device inspector">
              <X size={16} />
            </button>
          </div>
        </div>
        <dl className="details compact">
          {items.map(([label, item]) => (
            <Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value(item)}</dd>
            </Fragment>
          ))}
        </dl>
      </aside>
    </div>
  );
}
