export function value(text, fallback = "-") {
  return text || fallback;
}

export function formatTime(iso) {
  if (!iso) return "-";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(iso));
}

export function formatLastSeen(device) {
  if (device.status === "online") return "Now";
  return formatTime(device.lastSeen || device.firstSeen);
}

export function ipKey(ip) {
  return String(ip || "")
    .split(".")
    .map((part) => part.padStart(3, "0"))
    .join(".");
}

export async function request(path, options) {
  const response = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...options
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${response.status}`);
  }

  return response.json();
}
