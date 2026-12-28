import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bus,
  ChevronRight,
  Leaf,
  Loader2,
  Power,
  Trees,
  Zap,
  Car,
} from "lucide-react";
import { formatDuration } from "../utils/formatters";
import {
  DISTRICT_PROFILE,
  getActiveEventMeta,
  getDistrictStatus,
  getMetricLevel,
} from "../utils/statusHelpers";

function MetricBar({ label, value, icon: Icon, disabled = false }) {
  const level = getMetricLevel(value);
  const fillClass = disabled ? "progress-fill--offline" : `progress-fill--${level.key}`;

  return (
    <div className="metric-row">
      <div className="metric-row__head">
        <span className="metric-row__label">
          <Icon size={13} aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span className="metric-row__val mono">
          <span>{value}%</span>
          <span className={`metric-row__level text-${disabled ? "muted" : level.key}`}>
            ({level.label})
          </span>
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`progress-fill ${fillClass}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function DistrictCard({
  district,
  pendingAction,
  isHighlighted,
  onAction,
  onSelect,
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!district.activeEvent) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [district.activeEvent]);

  const profile = DISTRICT_PROFILE[district.id] || {
    code: "SEC",
    sector: "City Sector",
  };
  const status = getDistrictStatus(district);
  const eventMeta = district.activeEvent
    ? getActiveEventMeta(district.activeEvent.type)
    : null;
  const isBusy = Boolean(pendingAction);

  return (
    <article
      className={`district-card ${!district.powerOn ? "district-card--offline" : ""} ${
        isHighlighted ? "district-card--highlighted" : ""
      }`}
    >
      <div className="district-card__header">
        <button
          type="button"
          className="district-card__title-btn"
          onClick={() => onSelect(district.id)}
          aria-label={`Open details for ${district.name}`}
        >
          <span className="district-card__code mono">
            {profile.code} · {profile.sector}
          </span>
          <span className="district-card__name">
            {district.name}
            <ChevronRight size={15} className="text-muted" aria-hidden="true" />
          </span>
        </button>

        <div className="district-card__badges">
          <span className={`badge badge--${district.powerOn ? "nominal" : "offline"}`}>
            <Power size={11} aria-hidden="true" />
            {district.powerOn ? "Power ON" : "Power OFF"}
          </span>
          <span className={`badge badge--${status.tone}`}>{status.label}</span>
        </div>
      </div>

      {district.activeEvent && eventMeta && (
        <div
          className={`district-card__event district-card__event--${eventMeta.tone}`}
          role="status"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>{eventMeta.label}</strong> · {eventMeta.remediation}
            </span>
          </div>
          <span className="mono">
            {formatDuration(district.activeEvent.startedAt, now)}
          </span>
        </div>
      )}

      <div className="district-card__metrics">
        <MetricBar label="Traffic" value={district.traffic} icon={Car} />
        <MetricBar
          label="Power Load"
          value={district.power}
          icon={Zap}
          disabled={!district.powerOn}
        />
        <MetricBar label="Pollution" value={district.pollution} icon={Leaf} />
      </div>

      <div className="district-card__actions">
        <button
          type="button"
          className="action-btn"
          disabled={isBusy}
          onClick={() => onAction(district.id, "add_bus")}
          aria-busy={pendingAction === "add_bus"}
        >
          {pendingAction === "add_bus" ? (
            <Loader2 size={14} className="spin" aria-hidden="true" />
          ) : (
            <Bus size={14} aria-hidden="true" />
          )}
          <span>Add Bus</span>
        </button>

        <button
          type="button"
          className="action-btn"
          disabled={isBusy}
          onClick={() => onAction(district.id, "plant_trees")}
          aria-busy={pendingAction === "plant_trees"}
          title={
            !district.powerOn
              ? "Requires active district power (server enforces)"
              : "Reduce pollution by 15%"
          }
        >
          {pendingAction === "plant_trees" ? (
            <Loader2 size={14} className="spin" aria-hidden="true" />
          ) : (
            <Trees size={14} aria-hidden="true" />
          )}
          <span>Plant Trees</span>
        </button>

        <button
          type="button"
          className={`action-btn ${!district.powerOn ? "action-btn--power-off" : ""}`}
          disabled={isBusy}
          onClick={() => onAction(district.id, "toggle_power")}
          aria-busy={pendingAction === "toggle_power"}
        >
          {pendingAction === "toggle_power" ? (
            <Loader2 size={14} className="spin" aria-hidden="true" />
          ) : (
            <Power size={14} aria-hidden="true" />
          )}
          <span>{district.powerOn ? "Power Off" : "Power On"}</span>
        </button>
      </div>
    </article>
  );
}
