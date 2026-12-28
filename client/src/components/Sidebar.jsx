import React from "react";
import {
  Activity,
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  LayoutDashboard,
  MapPinned,
  Radio,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "districts", label: "Districts", icon: MapPinned },
  { id: "events", label: "Event Monitoring", icon: Radio },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "status", label: "System Status", icon: Cpu },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeEventCount,
}) {
  const handleSelect = (id) => {
    onSelectTab(id);
    if (mobileOpen) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="mobile-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? "sidebar--collapsed" : ""} ${
          mobileOpen ? "sidebar--mobile-open" : ""
        }`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar__top">
          <div className="sidebar__brand">
            <div className="sidebar__brand-main">
              <div className="sidebar__logo" aria-hidden="true">
                <Building2 size={18} />
              </div>
              {!collapsed && (
                <div className="sidebar__brand-text">
                  <span className="sidebar__title">THE LIVING CITY</span>
                  <span className="sidebar__subtitle">Urban Ops Centre</span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="sidebar__collapse-btn"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>

          <nav className="sidebar__nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`sidebar__nav-item ${
                    isActive ? "sidebar__nav-item--active" : ""
                  }`}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={17} aria-hidden="true" />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.id === "events" && activeEventCount > 0 && (
                    <span className="sidebar__nav-badge mono">
                      {activeEventCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__meta" title="Polling /api/city every 2s">
            <Activity size={14} className="text-low" aria-hidden="true" />
            {!collapsed && <span>Telemetry Loop · 2.0s</span>}
          </div>
        </div>
      </aside>
    </>
  );
}
