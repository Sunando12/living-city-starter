import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import Analytics from "./components/Analytics";
import CityDigitalTwin from "./components/city3d/CityDigitalTwin";
import CitySummary from "./components/CitySummary";
import ConnectionBanner from "./components/ConnectionBanner";
import DistrictDetails from "./components/DistrictDetails";
import DistrictGrid from "./components/DistrictGrid";
import EventAlerts from "./components/EventAlerts";
import EventTimeline from "./components/EventTimeline";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import SystemStatus from "./components/SystemStatus";
import { useCity } from "./hooks/useCity";
import { useCityHistory } from "./hooks/useCityHistory";
import { useEvents } from "./hooks/useEvents";
import { postDistrictAction } from "./services/cityApi";

export default function App() {
  const {
    city,
    previousSummary,
    isLoading: isCityLoading,
    isRefreshing,
    isConnected,
    error: cityError,
    lastUpdated,
    refreshNow,
  } = useCity();

  const {
    events,
    isLoading: isEventsLoading,
    error: eventsError,
    refreshEvents,
  } = useEvents();

  const {
    history,
    isLoading: isHistoryLoading,
    error: historyError,
    refreshHistory,
  } = useCityHistory(20);

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  const [pendingByDistrict, setPendingByDistrict] = useState({});
  const [highlightedDistrictId, setHighlightedDistrictId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const highlightTimerRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((type, message) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback({ type, message });
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 4500);
  }, []);

  const handleDistrictAction = useCallback(
    async (districtId, action) => {
      if (pendingByDistrict[districtId]) return;

      setPendingByDistrict((prev) => ({ ...prev, [districtId]: action }));
      try {
        const result = await postDistrictAction(districtId, action);
        showFeedback("success", result.message || "Action completed");

        if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
        setHighlightedDistrictId(districtId);
        highlightTimerRef.current = setTimeout(() => {
          setHighlightedDistrictId(null);
        }, 1600);

        await Promise.all([refreshNow(), refreshEvents(), refreshHistory()]);
      } catch (err) {
        showFeedback("error", err?.message || "District action failed");
      } finally {
        setPendingByDistrict((prev) => {
          const next = { ...prev };
          delete next[districtId];
          return next;
        });
      }
    },
    [pendingByDistrict, refreshEvents, refreshHistory, refreshNow, showFeedback]
  );

  const districts = city?.districts || [];

  const activeEventCount = useMemo(
    () => districts.filter((d) => Boolean(d.activeEvent)).length,
    [districts]
  );

  const selectedDistrict = useMemo(
    () => districts.find((d) => d.id === selectedDistrictId) || null,
    [districts, selectedDistrictId]
  );

  const handleManualRefresh = useCallback(() => {
    refreshNow();
    refreshEvents();
    refreshHistory();
  }, [refreshEvents, refreshHistory, refreshNow]);

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeEventCount={activeEventCount}
      />

      <div className="workspace">
        <Header
          activeTab={activeTab}
          city={city}
          isConnected={isConnected}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated}
          onRefresh={handleManualRefresh}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="main-content">
          <ConnectionBanner
            isConnected={isConnected}
            error={cityError}
            onRetry={handleManualRefresh}
          />

          {feedback && (
            <div
              className={`feedback-toast feedback-toast--${feedback.type}`}
              role="status"
              aria-live="polite"
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {feedback.type === "success" ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <XCircle size={16} aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
              <button
                type="button"
                className="feedback-toast__close"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <>
              <CitySummary
                summary={city?.summary}
                previousSummary={previousSummary}
                isLoading={isCityLoading}
              />

              <div className="overview-split">
                <CityDigitalTwin
                  districts={districts}
                  selectedDistrictId={selectedDistrictId}
                  highlightedDistrictId={highlightedDistrictId}
                  onSelectDistrict={setSelectedDistrictId}
                />
                <EventAlerts
                  districts={districts}
                  onSelectDistrict={setSelectedDistrictId}
                />
              </div>

              <DistrictGrid
                districts={districts}
                pendingByDistrict={pendingByDistrict}
                highlightedId={highlightedDistrictId}
                onAction={handleDistrictAction}
                onSelectDistrict={setSelectedDistrictId}
                isLoading={isCityLoading}
              />

              <Analytics
                history={history}
                isLoading={isHistoryLoading}
                error={historyError}
              />

              <EventTimeline
                events={events}
                isLoading={isEventsLoading}
                error={eventsError}
              />
            </>
          )}

          {activeTab === "districts" && (
            <>
              <CitySummary
                summary={city?.summary}
                previousSummary={previousSummary}
                isLoading={isCityLoading}
              />
              <DistrictGrid
                districts={districts}
                pendingByDistrict={pendingByDistrict}
                highlightedId={highlightedDistrictId}
                onAction={handleDistrictAction}
                onSelectDistrict={setSelectedDistrictId}
                isLoading={isCityLoading}
              />
            </>
          )}

          {activeTab === "events" && (
            <>
              <EventAlerts
                districts={districts}
                onSelectDistrict={setSelectedDistrictId}
              />
              <EventTimeline
                events={events}
                isLoading={isEventsLoading}
                error={eventsError}
              />
            </>
          )}

          {activeTab === "analytics" && (
            <>
              <CitySummary
                summary={city?.summary}
                previousSummary={previousSummary}
                isLoading={isCityLoading}
              />
              <Analytics
                history={history}
                isLoading={isHistoryLoading}
                error={historyError}
              />
            </>
          )}

          {activeTab === "status" && (
            <>
              <SystemStatus
                isConnected={isConnected}
                lastUpdated={lastUpdated}
                city={city}
                eventsCount={events.length}
                historyCount={history.length}
                error={cityError}
              />
              <EventTimeline
                events={events}
                isLoading={isEventsLoading}
                error={eventsError}
              />
            </>
          )}
        </main>
      </div>

      <DistrictDetails
        district={selectedDistrict}
        pendingAction={
          selectedDistrict ? pendingByDistrict[selectedDistrict.id] || null : null
        }
        onAction={handleDistrictAction}
        onClose={() => setSelectedDistrictId(null)}
      />
    </div>
  );
}
