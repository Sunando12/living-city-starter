import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCityHistory } from "../services/cityApi";

const HISTORY_POLL_MS = 4000;

export function useCityHistory(limit = 20) {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const loadHistory = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      const data = await fetchCityHistory(limit);
      if (!mountedRef.current) return;
      setHistory(data);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err?.message || "Unable to load city history");
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    mountedRef.current = true;
    loadHistory();

    const intervalId = setInterval(() => {
      loadHistory();
    }, HISTORY_POLL_MS);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [loadHistory]);

  return {
    history,
    isLoading,
    error,
    refreshHistory: loadHistory,
  };
}
