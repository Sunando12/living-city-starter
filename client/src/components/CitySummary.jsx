import React from "react";
import { Car, HeartPulse, Leaf, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { getHappinessLevel, getMetricLevel } from "../utils/statusHelpers";

function DeltaBadge({ current, previous, invertPositive = false }) {
  if (
    previous === null ||
    previous === undefined ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  ) {
    return null;
  }
  const diff = current - previous;
  if (diff === 0) return null;

  const isUp = diff > 0;
  const isGood = invertPositive ? isUp : !isUp;

  return (
    <span className={`stat-card__delta ${isGood ? "text-low" : "text-high"} mono`}>
      {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {isUp ? `+${diff}` : diff}
    </span>
  );
}

export default function CitySummary({ summary, previousSummary, isLoading }) {
  if (isLoading && !summary) {
    return (
      <section aria-label="City Overview" className="summary-grid">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="stat-card">
            <div className="skeleton" style={{ height: 14, width: "55%" }} />
            <div className="skeleton" style={{ height: 32, width: "40%" }} />
            <div className="skeleton" style={{ height: 12, width: "70%" }} />
          </div>
        ))}
      </section>
    );
  }

  if (!summary) return null;

  const happinessStatus = getHappinessLevel(summary.happiness);
  const trafficStatus = getMetricLevel(summary.avgTraffic);
  const powerStatus = getMetricLevel(summary.avgPower);
  const pollutionStatus = getMetricLevel(summary.avgPollution);

  const cards = [
    {
      key: "happiness",
      label: "City Happiness",
      value: summary.happiness,
      prev: previousSummary?.happiness,
      invertPositive: true,
      status: happinessStatus,
      desc: "Composite livability index",
      icon: HeartPulse,
    },
    {
      key: "traffic",
      label: "Average Traffic",
      value: summary.avgTraffic,
      prev: previousSummary?.avgTraffic,
      invertPositive: false,
      status: trafficStatus,
      desc: "Mean congestion across 4 sectors",
      icon: Car,
    },
    {
      key: "power",
      label: "Average Power",
      value: summary.avgPower,
      prev: previousSummary?.avgPower,
      invertPositive: true,
      status: powerStatus,
      desc: "Grid load across active zones",
      icon: Zap,
    },
    {
      key: "pollution",
      label: "Average Pollution",
      value: summary.avgPollution,
      prev: previousSummary?.avgPollution,
      invertPositive: false,
      status: pollutionStatus,
      desc: "Particulate & emissions index",
      icon: Leaf,
    },
  ];

  return (
    <section aria-label="City Overview" className="summary-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.key} className="stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">{card.label}</span>
              <span className="stat-card__icon" aria-hidden="true">
                <Icon size={15} />
              </span>
            </div>

            <div className="stat-card__value-row">
              <div className="stat-card__value mono">
                {card.value}
                <span className="stat-card__unit">%</span>
              </div>
              <span className={`badge badge--${card.status.key}`}>
                {card.status.label}
              </span>
            </div>

            <div className="stat-card__footer">
              <span>{card.desc}</span>
              <DeltaBadge
                current={card.value}
                previous={card.prev}
                invertPositive={card.invertPositive}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
