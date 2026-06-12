import { DeviceFilters } from "../components/DeviceFilters.jsx";
import { DeviceInspector } from "../components/DeviceInspector.jsx";
import { DeviceTable } from "../components/DeviceTable.jsx";

export function DevicesPage(props) {
  const selectedDevice = props.devices.find((device) => device.ip === props.activeIp);

  return (
    <>
      <DeviceFilters {...props} resultCount={props.devices.length} />
      <section className="grid items-start gap-4">
        <DeviceTable {...props} />
      </section>
      {selectedDevice && (
        <DeviceInspector device={selectedDevice} onClose={() => props.setActiveIp("")} />
      )}
    </>
  );
}
