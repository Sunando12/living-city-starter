import React, { useEffect, useState } from "react";
import { Clock, Menu, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { formatDateTime, formatTime } from "../utils/formatters";
import { getCityOperationalStatus } from "../utils/statusHelpers";

const TAB_TITLES = {
  overview: {
    title: "City Command Overview",
    subtitle: "Urban Intelligence & Operations Centre",
  },
  districts: {
    title: "District Operations",
    subtitle: "Sector telemetry, grid power, and transit interventions",
  },
  events: {
    title: "Event Monitoring & Log",
    subtitle: "Active city incidents and chronological audit timeline",
  },
  analytics: {
    title: "Telemetry Analytics",
    subtitle: "Historical city performance from simulation records",
  },
  status: {
    title: "System Status",
    subtitle: "API connectivity, polling diagnostics, and simulation endpoints",
  },
};

export default function Header({
  activeTab,
  city,
  isConnected,
  isRefreshing,
  lastUpdated,
  onRefresh,
  onOpenMobileMenu,
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const meta = TAB_TITLES[activeTab] || TAB_TITLES.overview;
  const opStatus = getCityOperationalStatus(city);

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="topbar__title-group">
          <h1 className="topbar__title">{meta.title}</h1>
          <span className="topbar__crumb">{meta.subtitle}</span>
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__pill" title="City Operational Status">
          <span
            className={`status-dot status-dot--${opStatus.tone}`}
            aria-hidden="true"
          />
          <span>{opStatus.label}</span>
        </div>

        <div
          className="topbar__pill"
          aria-live="polite"
          title={isConnected ? "API Connected" : "API Unreachable"}
        >
          {isConnected ? (
            <>
              <span
                className="status-dot status-dot--nominal status-dot--live"
                aria-hidden="true"
              />
              <Wifi size={13} className="text-low" aria-hidden="true" />
              <span>Live</span>
            </>
          ) : (
            <>
              <span className="status-dot status-dot--critical" aria-hidden="true" />
              <WifiOff size={13} className="text-high" aria-hidden="true" />
              <span>Offline</span>
            </>
          )}
        </div>

        <div className="topbar__pill topbar__pill--hide-sm mono" title="Last successful update">
          <span>Sync {formatTime(lastUpdated)}</span>
        </div>

        <div className="topbar__pill topbar__pill--hide-sm mono" title="Current local time">
          <Clock size={13} aria-hidden="true" />
          <span>{formatDateTime(now)}</span>
        </div>

        <button
          type="button"
          className="topbar__refresh-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label="Refresh city telemetry"
        >
          <RefreshCw
            size={13}
            className={isRefreshing ? "spin" : ""}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </div>
    </header>
  );
}
