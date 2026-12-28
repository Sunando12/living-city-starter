export const API_BASE_URL = "http://localhost:4000";

export class ApiError extends Error {
  constructor(message, status = 0, isNetworkError = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  const externalSignal = options.signal;
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      throw new ApiError("Malformed JSON response from server", response.status, false);
    }

    if (!response.ok) {
      const msg =
        payload && typeof payload.error === "string"
          ? payload.error
          : `Request failed with status ${response.status}`;
      throw new ApiError(msg, response.status, false);
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === "AbortError") {
      throw new ApiError("Request timed out or was cancelled", 0, true);
    }
    throw new ApiError(err?.message || "Unable to reach city API server", 0, true);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchCity({ signal } = {}) {
  const data = await requestJson("/api/city", { signal });
  if (
    !data ||
    typeof data !== "object" ||
    !Array.isArray(data.districts) ||
    !data.summary ||
    typeof data.timestamp !== "number"
  ) {
    throw new ApiError("Malformed city payload received from server", 200, false);
  }
  return data;
}

export async function fetchCityHistory(limit = 20, { signal } = {}) {
  const data = await requestJson(`/api/city/history?limit=${encodeURIComponent(limit)}`, {
    signal,
  });
  if (!Array.isArray(data)) {
    throw new ApiError("Malformed history payload received from server", 200, false);
  }
  return data;
}

export async function fetchEvents(since = null, { signal } = {}) {
  const query =
    since !== null && since !== undefined ? `?since=${encodeURIComponent(since)}` : "";
  const data = await requestJson(`/api/events${query}`, { signal });
  if (!Array.isArray(data)) {
    throw new ApiError("Malformed events payload received from server", 200, false);
  }
  return data;
}

export async function postDistrictAction(districtId, action) {
  const data = await requestJson(`/api/districts/${encodeURIComponent(districtId)}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
  if (!data || typeof data !== "object") {
    throw new ApiError("Malformed action response from server", 200, false);
  }
  return data;
}
