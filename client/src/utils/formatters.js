export function formatTime(timestamp) {
  if (!timestamp || !Number.isFinite(Number(timestamp))) return "--:--:--";
  const d = new Date(Number(timestamp));
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function formatDateTime(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "--";
  const datePart = d.toLocaleDateString([], {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return `${datePart} · ${timePart}`;
}

export function formatDuration(startedAt, now = Date.now()) {
  if (!startedAt || !Number.isFinite(Number(startedAt))) return "0s";
  const elapsedSec = Math.max(0, Math.floor((now - Number(startedAt)) / 1000));
  const hours = Math.floor(elapsedSec / 3600);
  const minutes = Math.floor((elapsedSec % 3600) / 60);
  const seconds = elapsedSec % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }
  return `${seconds}s`;
}

export function formatChartTime(timestamp) {
  if (!timestamp || !Number.isFinite(Number(timestamp))) return "";
  const d = new Date(Number(timestamp));
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}
