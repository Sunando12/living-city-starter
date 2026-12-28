import React, { useMemo, useState } from "react";
import { Filter } from "lucide-react";
import DistrictCard from "./DistrictCard";

const FILTERS = [
  { id: "all", label: "All Districts" },
  { id: "events", label: "Active Events Only" },
  { id: "power_off", label: "Power-Off Districts" },
];

const SORTS = [
  { id: "default", label: "Default Order" },
  { id: "traffic_desc", label: "Highest Traffic" },
  { id: "pollution_desc", label: "Highest Pollution" },
];

export default function DistrictGrid({
  districts,
  pendingByDistrict,
  highlightedId,
  onAction,
  onSelectDistrict,
  isLoading,
}) {
  const [filterMode, setFilterMode] = useState("all");
  const [sortMode, setSortMode] = useState("default");

  const visibleDistricts = useMemo(() => {
    if (!Array.isArray(districts)) return [];

    let list = districts.filter((d) => {
      if (filterMode === "events") return Boolean(d.activeEvent);
      if (filterMode === "power_off") return !d.powerOn;
      return true;
    });

    if (sortMode === "traffic_desc") {
      list = [...list].sort((a, b) => b.traffic - a.traffic);
    } else if (sortMode === "pollution_desc") {
      list = [...list].sort((a, b) => b.pollution - a.pollution);
    }

    return list;
  }, [districts, filterMode, sortMode]);

  if (isLoading && (!districts || districts.length === 0)) {
    return (
      <section aria-label="Districts">
        <div className="district-grid">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="district-card">
              <div className="skeleton" style={{ height: 22, width: "45%" }} />
              <div className="skeleton" style={{ height: 14, width: "100%" }} />
              <div className="skeleton" style={{ height: 14, width: "100%" }} />
              <div className="skeleton" style={{ height: 14, width: "100%" }} />
              <div className="skeleton" style={{ height: 34, width: "100%" }} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="District Monitoring">
      <div className="section-header">
        <div>
          <h2 className="section-title">District Monitoring &amp; Controls</h2>
          <span className="section-subtitle">
            Real-time sector metrics · Click a district name to open telemetry drawer
          </span>
        </div>

        <div className="filter-bar">
          <div className="filter-pills" role="group" aria-label="Filter districts">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${
                  filterMode === f.id ? "filter-pill--active" : ""
                }`}
                onClick={() => setFilterMode(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="filter-pills" role="group" aria-label="Sort districts">
            <Filter size={13} className="text-muted" aria-hidden="true" />
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`filter-pill ${
                  sortMode === s.id ? "filter-pill--active" : ""
                }`}
                onClick={() => setSortMode(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {visibleDistricts.length === 0 ? (
        <div className="empty-state">
          <span>No districts match the selected filter.</span>
          <button
            type="button"
            className="filter-pill filter-pill--active"
            onClick={() => {
              setFilterMode("all");
              setSortMode("default");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="district-grid">
          {visibleDistricts.map((district) => (
            <DistrictCard
              key={district.id}
              district={district}
              pendingAction={pendingByDistrict[district.id] || null}
              isHighlighted={highlightedId === district.id}
              onAction={onAction}
              onSelect={onSelectDistrict}
            />
          ))}
        </div>
      )}
    </section>
  );
}
