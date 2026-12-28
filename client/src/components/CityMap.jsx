import React from "react";
import { AlertCircle, MapPin, PowerOff } from "lucide-react";
import {
  DISTRICT_PROFILE,
  getDistrictStatus,
  getMetricLevel,
} from "../utils/statusHelpers";

export default function CityMap({ districts, onSelectDistrict }) {
  if (!districts || districts.length === 0) {
    return (
      <div className="panel">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h2 className="section-title">
            <MapPin size={15} aria-hidden="true" />
            Spatial Sector Grid
          </h2>
        </div>
        <div className="empty-state">Awaiting sector telemetry...</div>
      </div>
    );
  }

  return (
    <section className="panel" aria-label="Spatial City Overview">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            <MapPin size={15} aria-hidden="true" />
            Spatial Sector Grid
          </h2>
          <span className="section-subtitle">
            Live schematic of all 4 zones · Select a sector to inspect
          </span>
        </div>
        <span className="badge badge--info mono">{districts.length} ZONES</span>
      </div>

      <div className="city-map">
        {districts.map((d) => {
          const profile = DISTRICT_PROFILE[d.id] || { code: "SEC", sector: "Zone" };
          const status = getDistrictStatus(d);
          const trafficLvl = getMetricLevel(d.traffic);
          const pollutionLvl = getMetricLevel(d.pollution);

          const zoneModifier = !d.powerOn
            ? "map-zone--offline"
            : status.tone === "critical"
            ? "map-zone--critical"
            : status.tone === "warning"
            ? "map-zone--warning"
            : "";

          return (
            <button
              key={d.id}
              type="button"
              className={`map-zone ${zoneModifier}`}
              onClick={() => onSelectDistrict(d.id)}
              aria-label={`Inspect ${d.name}, status ${status.label}`}
            >
              <div className="map-zone__top">
                <span className="map-zone__code mono">{profile.code}</span>
                <span className={`badge badge--${status.tone}`}>
                  {!d.powerOn && <PowerOff size={11} aria-hidden="true" />}
                  {d.activeEvent && <AlertCircle size={11} aria-hidden="true" />}
                  {status.label}
                </span>
              </div>

              <div>
                <div className="map-zone__name">{d.name}</div>
                <div className="section-subtitle">{profile.sector}</div>
              </div>

              <div className="map-zone__telemetry mono">
                <div className="map-zone__metric">
                  <span className="map-zone__metric-label">TRF</span>
                  <span className={`map-zone__metric-val text-${trafficLvl.key}`}>
                    {d.traffic}%
                  </span>
                </div>
                <div className="map-zone__metric">
                  <span className="map-zone__metric-label">PWR</span>
                  <span className="map-zone__metric-val">
                    {d.powerOn ? `${d.power}%` : "OFF"}
                  </span>
                </div>
                <div className="map-zone__metric">
                  <span className="map-zone__metric-label">POL</span>
                  <span className={`map-zone__metric-val text-${pollutionLvl.key}`}>
                    {d.pollution}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
