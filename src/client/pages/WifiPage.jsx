import { Fragment } from "react";
import { value } from "../utils.js";

export function WifiPage({ summary }) {
  const wifi = summary?.wifi || {};
  const iface = summary?.interfaces?.[0];
  const items = [
    ["SSID", wifi.ssid],
    ["BSSID", wifi.bssid],
    ["Channel", wifi.channel],
    ["Signal", wifi.signal],
    ["Noise", wifi.noise],
    ["TX rate", wifi.txRate],
    ["Security", wifi.security],
    ["Adapter", wifi.adapter],
    ["Gateway", summary?.gateway],
    ["Interface", iface ? `${iface.name} - ${iface.address}` : ""],
    ["CIDR", iface?.cidr]
  ];

  return (
    <section className="single-panel">
      <div className="panel-head">
        <h2>Wi-Fi details</h2>
        <span className="pill">{wifi.rawAvailable ? "Detected" : "Limited"}</span>
      </div>
      <dl className="details wifi-details">
        {items.map(([label, item]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value(item)}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
