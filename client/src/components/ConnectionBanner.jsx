import React from "react";
import { AlertTriangle } from "lucide-react";

export default function ConnectionBanner({ isConnected, error, onRetry }) {
  if (isConnected) return null;

  return (
    <div className="connection-banner" role="alert" aria-live="assertive">
      <div className="connection-banner__left">
        <AlertTriangle size={18} aria-hidden="true" />
        <div>
          <div className="connection-banner__title">
            CONNECTION LOST — Retrying automatically every 2 seconds
          </div>
          <div className="connection-banner__desc">
            {error || "Unable to reach http://localhost:4000."} Last known city
            telemetry is preserved on screen.
          </div>
        </div>
      </div>

      <button
        type="button"
        className="connection-banner__btn"
        onClick={onRetry}
      >
        Retry Now
      </button>
    </div>
  );
}
