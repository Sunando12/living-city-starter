import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCity } from "../services/cityApi";

const POLL_INTERVAL_MS = 2000;

export function useCity() {
  const [city, setCity] = useState(null);
  const [previousSummary, setPreviousSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const lastSummaryRef = useRef(null);

  const loadCity = useCallback(async ({ manual = false } = {}) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (manual && mountedRef.current) setIsRefreshing(true);

    try {
      const data = await fetchCity();
      if (!mountedRef.current) return;

      if (lastSummaryRef.current) {
        setPreviousSummary(lastSummaryRef.current);
      }
      lastSummaryRef.current = data.summary;

      setCity(data);
      setIsConnected(true);
      setError(null);
      setLastUpdated(Date.now());
    } catch (err) {
      if (!mountedRef.current) return;
      setIsConnected(false);
      setError(err?.message || "Connection to city server lost");
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    loadCity();

    const intervalId = setInterval(() => {
      loadCity();
    }, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [loadCity]);

  const refreshNow = useCallback(() => loadCity({ manual: true }), [loadCity]);

  return {
    city,
    previousSummary,
    isLoading,
    isRefreshing,
    isConnected,
    error,
    lastUpdated,
    refreshNow,
  };
}
