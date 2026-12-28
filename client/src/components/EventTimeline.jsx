import React from "react";
import { AlertTriangle, CheckCircle2, History, Terminal } from "lucide-react";
import { formatTime } from "../utils/formatters";
import { getTimelineEventMeta } from "../utils/statusHelpers";

function getEventIcon(type) {
  switch (type) {
    case "EVENT":
      return AlertTriangle;
    case "RESOLVED":
      return CheckCircle2;
    case "ACTION":
    default:
      return Terminal;
  }
}

export default function EventTimeline({ events, isLoading, error }) {
  return (
    <section className="panel" aria-label="Event History Timeline">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            <History size={15} aria-hidden="true" />
            Chronological Event Log
          </h2>
          <span className="section-subtitle">
            Newest entries first · Operator actions, incidents, and resolutions
          </span>
        </div>
        <span className="badge badge--offline mono">{events.length} LOGS</span>
      </div>

      {error && events.length === 0 && (
        <div className="empty-state">Unable to load event log: {error}</div>
      )}

      {isLoading && events.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="skeleton" style={{ height: 34, width: "100%" }} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <span>No events recorded yet. Trigger an action or wait for simulation events.</span>
        </div>
      ) : (
        <div className="timeline-list" role="log" aria-live="polite">
          {events.map((ev) => {
            const meta = getTimelineEventMeta(ev.type);
            const Icon = getEventIcon(ev.type);

            return (
              <div key={ev.id} className="timeline-item">
                <span
                  className={`timeline-item__icon timeline-item__icon--${meta.tone}`}
                  aria-hidden="true"
                >
                  <Icon size={14} />
                </span>

                <div style={{ minWidth: 0 }}>
                  <div className="timeline-item__msg">{ev.message}</div>
                  <div style={{ marginTop: 3 }}>
                    <span className={`badge badge--${meta.tone}`}>{meta.label}</span>
                  </div>
                </div>

                <time
                  className="timeline-item__time mono"
                  dateTime={new Date(ev.timestamp).toISOString()}
                >
                  {formatTime(ev.timestamp)}
                </time>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
