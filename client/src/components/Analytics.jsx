import React, { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatChartTime } from "../utils/formatters";

const CHARTS = [
  {
    key: "happiness",
    title: "City Happiness Over Time",
    color: "#22c55e",
    unit: "%",
  },
  {
    key: "avgPollution",
    title: "Average Pollution Over Time",
    color: "#f59e0b",
    unit: "%",
  },
  {
    key: "avgTraffic",
    title: "Average Traffic Over Time",
    color: "#38bdf8",
    unit: "%",
  },
];

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0];
  return (
    <div
      style={{
        background: "#0f131a",
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: 6,
        padding: "8px 10px",
        fontSize: 12,
      }}
    >
      <div className="mono" style={{ color: "#94a3b8", marginBottom: 4 }}>
        {label}
      </div>
      <div className="mono" style={{ color: "#f1f5f9", fontWeight: 600 }}>
        {point.name}: {point.value}
        {unit}
      </div>
    </div>
  );
}

export default function Analytics({ history, isLoading, error }) {
  const chartData = useMemo(
    () =>
      (history || []).map((item) => ({
        ...item,
        timeLabel: formatChartTime(item.timestamp),
      })),
    [history]
  );

  return (
    <section aria-label="Historical City Analytics">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <BarChart3 size={15} aria-hidden="true" />
            Telemetry Trends (Last 20 Readings)
          </h2>
          <span className="section-subtitle">
            Historical city summary polled from GET /api/city/history?limit=20
          </span>
        </div>
        <span className="badge badge--info mono">{chartData.length} SAMPLES</span>
      </div>

      {error && chartData.length === 0 && (
        <div className="empty-state">Unable to load historical telemetry: {error}</div>
      )}

      {isLoading && chartData.length === 0 ? (
        <div className="analytics-grid">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="chart-card">
              <div className="skeleton" style={{ height: 16, width: "55%" }} />
              <div className="skeleton" style={{ height: 210, width: "100%" }} />
            </div>
          ))}
        </div>
      ) : chartData.length === 0 ? (
        <div className="empty-state">
          No historical samples returned by the simulation server yet.
        </div>
      ) : (
        <div className="analytics-grid">
          {CHARTS.map((cfg) => {
            const latest = chartData[chartData.length - 1]?.[cfg.key];
            return (
              <article key={cfg.key} className="chart-card">
                <div className="chart-card__header">
                  <h3 className="chart-card__title">{cfg.title}</h3>
                  <span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
                    {latest !== undefined ? `${latest}${cfg.unit}` : "--"}
                  </span>
                </div>

                <div className="chart-card__box">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="timeLabel"
                        tick={{ fill: "#64748b", fontSize: 10 }}
                        axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                        tickLine={false}
                        minTickGap={22}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: "#64748b", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={<CustomTooltip unit={cfg.unit} />}
                      />
                      <Line
                        type="monotone"
                        dataKey={cfg.key}
                        name={cfg.title.replace(" Over Time", "")}
                        stroke={cfg.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, strokeWidth: 0 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
