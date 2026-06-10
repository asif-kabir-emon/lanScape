export const NAV = [
  { id: "overview", label: "Overview", path: "/overview" },
  { id: "devices", label: "Devices", path: "/devices" },
  { id: "ports", label: "Ports", path: "/ports" },
  { id: "speed", label: "Speed", path: "/speed" },
  { id: "wifi", label: "Wi-Fi", path: "/wifi" }
];

export function pageFromPath(pathname) {
  const normalized = String(pathname || "/").replace(/\/+$/, "") || "/";
  return NAV.find((item) => item.path === normalized)?.id || "overview";
}

export function pathForPage(page) {
  return NAV.find((item) => item.id === page)?.path || "/overview";
}
