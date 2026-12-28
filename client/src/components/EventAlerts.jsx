import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Radio, ZapOff } from "lucide-react";
import { formatDuration, formatTime } from "../utils/formatters";
import { getActiveEventMeta } from "../utils/statusHelpers";

export default function EventAlerts({ districts, onSelectDistrict }) {
  const [now, setNow] = useState(() => Date.now());

  const activeIncidents = (districts || [])
    .filter((d) => Boolean(d.activeEvent))
    .map((d) => ({
      districtId: d.id,
      districtName: d.name,
      event: d.activeEvent,
      meta: getActiveEventMeta(d.activeEvent.type),
    }));

  useEffect(() => {
    if (activeIncidents.length === 0) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeIncidents.length]);

  return (
    <section className="panel" aria-label="Live Incident Monitoring">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            <Radio size={15} aria-hidden="true" />
            Live Incident Monitor
          </h2>
          <span className="section-subtitle">
            Real-time traffic jams &amp; power outages from simulation
          </span>
        </div>
        <span
          className={`badge ${
            activeIncidents.length > 0 ? "badge--critical" : "badge--nominal"
          } mono`}
        >
          {activeIncidents.length} ACTIVE
        </span>
      </div>

      {activeIncidents.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 size={20} className="text-low" aria-hidden="true" />
          <span>All sectors nominal. No active city incidents.</span>
        </div>
      ) : (
        <div className="alerts-list">
          {activeIncidents.map(({ districtId, districtName, event, meta }) => {
            const Icon = event.type === "POWER_OUTAGE" ? ZapOff : AlertTriangle;
            return (
              <div
                key={event.id}
                className={`alert-item alert-item--${meta.tone}`}
                role="alert"
              >
                <div className="alert-item__main">
                  <Icon
                    size={16}
                    className={
                      meta.tone === "critical" ? "text-high" : "text-medium"
                    }
                    style={{ marginTop: 2, flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="alert-item__title">
                      {meta.label} · {districtName}
                    </div>
                    <div className="alert-item__meta">
                      Started {formatTime(event.startedAt)} · {meta.remediation}
                    </div>
                  </div>
                </div>

                <div className="alert-item__right">
                  <span className={`badge badge--${meta.tone}`}>
                    {meta.severity}
                  </span>
                  <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                    {formatDuration(event.startedAt, now)}
                  </span>
                  {onSelectDistrict && (
                    <button
                      type="button"
                      className="filter-pill"
                      style={{ padding: "3px 8px", fontSize: 11 }}
                      onClick={() => onSelectDistrict(districtId)}
                    >
                      Inspect
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
