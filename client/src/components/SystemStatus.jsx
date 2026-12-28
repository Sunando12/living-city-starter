import React from "react";
import { Cpu, Database, Server, Wifi, WifiOff } from "lucide-react";
import { API_BASE_URL } from "../services/cityApi";
import { formatTime } from "../utils/formatters";

export default function SystemStatus({
  isConnected,
  lastUpdated,
  city,
  eventsCount,
  historyCount,
  error,
}) {
  const activeEvents = (city?.districts || []).filter((d) => Boolean(d.activeEvent)).length;
  const poweredOff = (city?.districts || []).filter((d) => !d.powerOn).length;

  return (
    <section className="panel" aria-label="System Diagnostics">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            <Cpu size={15} aria-hidden="true" />
            Telemetry &amp; Backend Diagnostics
          </h2>
          <span className="section-subtitle">
            Live connection health and simulation endpoint parameters
          </span>
        </div>
        <span className={`badge badge--${isConnected ? "nominal" : "critical"}`}>
          {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isConnected ? "API Reachable" : "API Offline"}
        </span>
      </div>

      <div className="summary-grid">
        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-card__label">API Endpoint</span>
            <Server size={15} className="text-muted" aria-hidden="true" />
          </div>
          <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
            {API_BASE_URL}
          </div>
          <div className="stat-card__footer">
            <span>City polling interval: 2,000 ms</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-card__label">Last Successful Sync</span>
            <Database size={15} className="text-muted" aria-hidden="true" />
          </div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
            {formatTime(lastUpdated)}
          </div>
          <div className="stat-card__footer">
            <span>{error ? `Last error: ${error}` : "No transport errors"}</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-card__label">Active Incidents</span>
          </div>
          <div className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
            {activeEvents}
          </div>
          <div className="stat-card__footer">
            <span>{poweredOff} sector(s) currently powered off</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card__top">
            <span className="stat-card__label">Buffered Telemetry</span>
          </div>
          <div className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
            {eventsCount} / {historyCount}
          </div>
          <div className="stat-card__footer">
            <span>Event logs / History samples</span>
          </div>
        </article>
      </div>
    </section>
  );
}
