export function getMetricLevel(value) {
  const num = Number.isFinite(Number(value)) ? Math.round(Number(value)) : 0;
  if (num <= 39) {
    return { key: "low", label: "Low", value: num };
  }
  if (num <= 69) {
    return { key: "medium", label: "Medium", value: num };
  }
  return { key: "high", label: "High", value: num };
}

export function getHappinessLevel(value) {
  const num = Number.isFinite(Number(value)) ? Math.round(Number(value)) : 0;
  if (num >= 70) {
    return { key: "low", label: "Optimal", value: num };
  }
  if (num >= 40) {
    return { key: "medium", label: "Moderate", value: num };
  }
  return { key: "high", label: "Critical", value: num };
}

export function getDistrictStatus(district) {
  if (!district) return { label: "Unknown", tone: "offline" };
  const eventType = district.activeEvent?.type;

  if (!district.powerOn && eventType === "POWER_OUTAGE") {
    return { label: "Power Outage", tone: "critical" };
  }
  if (!district.powerOn) {
    return { label: "Power Off", tone: "offline" };
  }
  if (eventType === "TRAFFIC_JAM") {
    return { label: "Traffic Jam", tone: "warning" };
  }
  return { label: "Operational", tone: "nominal" };
}

export function getCityOperationalStatus(city) {
  if (!city || !Array.isArray(city.districts) || !city.summary) {
    return { label: "Initializing", tone: "offline" };
  }

  const outages = city.districts.filter(
    (d) => !d.powerOn || d.activeEvent?.type === "POWER_OUTAGE"
  ).length;
  const activeEvents = city.districts.filter((d) => Boolean(d.activeEvent)).length;
  const happiness = city.summary.happiness ?? 0;

  if (outages >= 2 || activeEvents >= 3 || happiness < 40) {
    return { label: "Critical Load", tone: "critical" };
  }
  if (outages > 0 || activeEvents > 0 || happiness < 65) {
    return { label: "Elevated Watch", tone: "warning" };
  }
  return { label: "Nominal", tone: "nominal" };
}

export function getActiveEventMeta(type) {
  if (type === "POWER_OUTAGE") {
    return {
      label: "Power Outage",
      severity: "Critical",
      tone: "critical",
      remediation: "Restore grid power via Toggle Power",
    };
  }
  if (type === "TRAFFIC_JAM") {
    return {
      label: "Traffic Jam",
      severity: "High",
      tone: "warning",
      remediation: "Deploy transit via Add Bus",
    };
  }
  return {
    label: type || "Incident",
    severity: "Elevated",
    tone: "warning",
    remediation: "Inspect district telemetry",
  };
}

export function getTimelineEventMeta(type) {
  switch (type) {
    case "EVENT":
      return { label: "Incident", tone: "critical" };
    case "RESOLVED":
      return { label: "Resolved", tone: "nominal" };
    case "ACTION":
    default:
      return { label: "Action", tone: "info" };
  }
}

export const DISTRICT_PROFILE = {
  residential: {
    code: "SEC-01",
    sector: "Housing & Transit",
    description: "High-density neighborhoods and commuter corridors",
  },
  commercial: {
    code: "SEC-02",
    sector: "Commerce & Business",
    description: "Central business district, retail hubs, and transit terminals",
  },
  industrial: {
    code: "SEC-03",
    sector: "Manufacturing & Grid",
    description: "Heavy industry, logistics yards, and high-load substations",
  },
  green: {
    code: "SEC-04",
    sector: "Ecological Reserve",
    description: "Urban canopy, solar microgrids, and low-emission parks",
  },
};
