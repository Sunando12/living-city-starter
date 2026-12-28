import { useCallback, useEffect, useRef, useState } from "react";
import { fetchEvents } from "../services/cityApi";

const EVENTS_POLL_MS = 2500;
const MAX_LOCAL_EVENTS = 200;

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const newestTimestampRef = useRef(null);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const loadEvents = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      const incoming = await fetchEvents(newestTimestampRef.current);
      if (!mountedRef.current) return;

      if (incoming.length > 0) {
        const maxIncomingTs = incoming.reduce(
          (max, item) => (item.timestamp > max ? item.timestamp : max),
          newestTimestampRef.current || 0
        );
        newestTimestampRef.current = maxIncomingTs;

        setEvents((prev) => {
          const seenIds = new Set(prev.map((e) => e.id));
          const uniqueIncoming = incoming.filter((e) => !seenIds.has(e.id));
          if (uniqueIncoming.length === 0 && prev.length > 0) return prev;

          const merged = [...uniqueIncoming, ...prev];
          merged.sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
          return merged.slice(0, MAX_LOCAL_EVENTS);
        });
      }

      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err?.message || "Unable to fetch event log");
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    loadEvents();

    const intervalId = setInterval(() => {
      loadEvents();
    }, EVENTS_POLL_MS);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [loadEvents]);

  return {
    events,
    isLoading,
    error,
    refreshEvents: loadEvents,
  };
}
