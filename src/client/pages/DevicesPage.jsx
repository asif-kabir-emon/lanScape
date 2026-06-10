import { DeviceFilters } from "../components/DeviceFilters.jsx";
import { DeviceInspector } from "../components/DeviceInspector.jsx";
import { DeviceTable } from "../components/DeviceTable.jsx";

export function DevicesPage(props) {
  const selectedDevice = props.devices.find((device) => device.ip === props.activeIp);

  return (
    <>
      <DeviceFilters {...props} />
      <section className={`content-grid ${selectedDevice ? "with-inspector" : ""}`}>
        <DeviceTable {...props} />
        {selectedDevice && (
          <DeviceInspector device={selectedDevice} onClose={() => props.setActiveIp("")} />
        )}
      </section>
    </>
  );
}
