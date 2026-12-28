import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bus,
  Loader2,
  Power,
  Trees,
  X,
} from "lucide-react";
import { formatDuration, formatTime } from "../utils/formatters";
import {
  DISTRICT_PROFILE,
  getActiveEventMeta,
  getDistrictStatus,
  getMetricLevel,
} from "../utils/statusHelpers";

export default function DistrictDetails({
  district,
  pendingAction,
  onAction,
  onClose,
}) {
  const closeBtnRef = useRef(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!district) return undefined;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [district, onClose]);

  useEffect(() => {
    if (!district?.activeEvent) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [district?.activeEvent]);

  if (!district) return null;

  const profile = DISTRICT_PROFILE[district.id] || {
    code: "SEC",
    sector: "City Sector",
    description: "",
  };
  const status = getDistrictStatus(district);
  const eventMeta = district.activeEvent
    ? getActiveEventMeta(district.activeEvent.type)
    : null;
  const isBusy = Boolean(pendingAction);

  const metrics = [
    { label: "Traffic Congestion", value: district.traffic, off: false },
    { label: "Power Grid Load", value: district.power, off: !district.powerOn },
    { label: "Pollution Index", value: district.pollution, off: false },
  ];

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-district-title"
    >
      <div className="drawer">
        <div>
          <div className="drawer__header">
            <div>
              <div className="district-card__code mono">
                {profile.code} · {profile.sector}
              </div>
              <h2
                id="drawer-district-title"
                style={{ margin: "4px 0 4px", fontSize: 20, fontWeight: 600 }}
              >
                {district.name}
              </h2>
              <p className="section-subtitle" style={{ margin: 0 }}>
                {profile.description}
              </p>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="drawer__close"
              onClick={onClose}
              aria-label="Close district details"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer__body">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span
                className={`badge badge--${district.powerOn ? "nominal" : "offline"}`}
              >
                <Power size={11} aria-hidden="true" />
                {district.powerOn ? "Grid Power ON" : "Grid Power OFF"}
              </span>
              <span className={`badge badge--${status.tone}`}>
                Condition: {status.label}
              </span>
            </div>

            {district.activeEvent && eventMeta ? (
              <div
                className={`district-card__event district-card__event--${eventMeta.tone}`}
                role="status"
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <AlertTriangle size={14} aria-hidden="true" />
                    <strong>{eventMeta.label}</strong>
                  </div>
                  <div style={{ fontSize: 11, marginTop: 4, opacity: 0.9 }}>
                    Started {formatTime(district.activeEvent.startedAt)} ·{" "}
                    {eventMeta.remediation}
                  </div>
                </div>
                <span className="mono">
                  {formatDuration(district.activeEvent.startedAt, now)}
                </span>
              </div>
            ) : (
              <div className="topbar__pill" style={{ justifyContent: "space-between" }}>
                <span>Active Incidents</span>
                <span className="text-low">None reported</span>
              </div>
            )}

            <div className="district-card__metrics">
              {metrics.map((m) => {
                const level = getMetricLevel(m.value);
                return (
                  <div key={m.label} className="metric-row">
                    <div className="metric-row__head">
                      <span className="metric-row__label">{m.label}</span>
                      <span className="metric-row__val mono">
                        {m.value}%{" "}
                        <span className={`text-${m.off ? "muted" : level.key}`}>
                          ({level.label})
                        </span>
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${
                          m.off
                            ? "progress-fill--offline"
                            : `progress-fill--${level.key}`
                        }`}
                        style={{ width: `${m.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="drawer__actions">
          <div className="section-subtitle" style={{ marginBottom: 4 }}>
            Sector Management Actions
          </div>

          <button
            type="button"
            className="action-btn"
            disabled={isBusy}
            onClick={() => onAction(district.id, "add_bus")}
          >
            {pendingAction === "add_bus" ? (
              <Loader2 size={14} className="spin" aria-hidden="true" />
            ) : (
              <Bus size={14} aria-hidden="true" />
            )}
            <span>Add Bus Route (Traffic −20%)</span>
          </button>

          <button
            type="button"
            className="action-btn"
            disabled={isBusy}
            onClick={() => onAction(district.id, "plant_trees")}
          >
            {pendingAction === "plant_trees" ? (
              <Loader2 size={14} className="spin" aria-hidden="true" />
            ) : (
              <Trees size={14} aria-hidden="true" />
            )}
            <span>Plant Trees (Pollution −15%)</span>
          </button>

          <button
            type="button"
            className={`action-btn ${!district.powerOn ? "action-btn--power-off" : ""}`}
            disabled={isBusy}
            onClick={() => onAction(district.id, "toggle_power")}
          >
            {pendingAction === "toggle_power" ? (
              <Loader2 size={14} className="spin" aria-hidden="true" />
            ) : (
              <Power size={14} aria-hidden="true" />
            )}
            <span>
              {district.powerOn ? "Shut Down Sector Power" : "Restore Sector Power"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
