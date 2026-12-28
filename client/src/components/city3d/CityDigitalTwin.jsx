import React, { Component, Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Box,
  Car,
  CloudFog,
  Lightbulb,
  Orbit,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import CityMap from "../CityMap";
import { getActiveEventMeta, getDistrictStatus } from "../../utils/statusHelpers";

const CityScene = lazy(() => import("./CityScene"));

function detectWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function CityDigitalTwin({
  districts,
  selectedDistrictId,
  highlightedDistrictId,
  onSelectDistrict,
}) {
  const [webglSupported] = useState(() => detectWebGL());
  const [hoveredId, setHoveredId] = useState(null);
  const [showLabels, setShowLabels] = useState(true);
  const [showTraffic, setShowTraffic] = useState(true);
  const [showPollution, setShowPollution] = useState(true);
  const [showBuildingLights, setShowBuildingLights] = useState(true);
  const [showEnvEffects, setShowEnvEffects] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const issueCameraCommand = (type, extra = {}) => {
    setCameraCommand({ type, ts: Date.now(), ...extra });
  };

  const handleSelectFromScene = (districtId) => {
    onSelectDistrict(districtId);
    issueCameraCommand("focus", { districtId });
  };

  const inspectedDistrict = useMemo(() => {
    const targetId = hoveredId || selectedDistrictId;
    if (!targetId) return null;
    return (districts || []).find((d) => d.id === targetId) || null;
  }, [districts, hoveredId, selectedDistrictId]);

  const fallback = <CityMap districts={districts} onSelectDistrict={onSelectDistrict} />;

  if (!webglSupported) {
    return fallback;
  }

  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth <= 820;

  return (
    <section className="panel twin-panel" aria-label="3D Smart City Digital Twin">
      <div className="twin-header">
        <div>
          <h2 className="section-title">
            <Box size={15} className="text-info" aria-hidden="true" />
            3D Urban Digital Twin
          </h2>
          <span className="section-subtitle">
            Drag to rotate · Scroll to zoom · Click any district to inspect
          </span>
        </div>

        <div className="twin-controls" role="toolbar" aria-label="3D Visualization Controls">
          <button
            type="button"
            className="twin-ctrl-btn"
            onClick={() => issueCameraCommand("reset")}
            title="Reset camera view"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            className="twin-ctrl-btn"
            onClick={() => issueCameraCommand("zoomIn")}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={13} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="twin-ctrl-btn"
            onClick={() => issueCameraCommand("zoomOut")}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={13} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${autoRotate ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            title="Toggle slow camera rotation"
          >
            <Orbit size={13} aria-hidden="true" />
            <span>Rotate</span>
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${showLabels ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setShowLabels((v) => !v)}
            aria-pressed={showLabels}
            title="Toggle district labels"
          >
            <Tag size={13} aria-hidden="true" />
            <span>Labels</span>
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${showTraffic ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setShowTraffic((v) => !v)}
            aria-pressed={showTraffic}
            title="Toggle traffic visualization"
          >
            <Car size={13} aria-hidden="true" />
            <span>Traffic</span>
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${showPollution ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setShowPollution((v) => !v)}
            aria-pressed={showPollution}
            title="Toggle pollution haze visualization"
          >
            <CloudFog size={13} aria-hidden="true" />
            <span>Pollution</span>
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${showBuildingLights ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setShowBuildingLights((v) => !v)}
            aria-pressed={showBuildingLights}
            title="Toggle building lights visualization"
          >
            <Lightbulb size={13} aria-hidden="true" />
            <span>Lights</span>
          </button>

          <button
            type="button"
            className={`twin-ctrl-btn ${showEnvEffects ? "twin-ctrl-btn--active" : ""}`}
            onClick={() => setShowEnvEffects((v) => !v)}
            aria-pressed={showEnvEffects}
            title="Toggle environmental effects"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Effects</span>
          </button>
        </div>
      </div>

      <div className="twin-viewport">
        <CanvasErrorBoundary fallback={fallback}>
          <Suspense
            fallback={
              <div className="twin-loading">
                <SlidersHorizontal size={18} className="spin" aria-hidden="true" />
                <span>Initializing 3D Digital Twin...</span>
              </div>
            }
          >
            <Canvas
              shadows
              dpr={isMobileViewport ? [1, 1.25] : [1, 1.75]}
              camera={{
                position: [11.5, 9.5, 11.5],
                fov: isMobileViewport ? 44 : 38,
                near: 0.5,
                far: 80,
              }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
            >
              <CityScene
                districts={districts || []}
                selectedId={selectedDistrictId}
                hoveredId={hoveredId}
                highlightedDistrictId={highlightedDistrictId}
                showLabels={showLabels}
                showTraffic={showTraffic}
                showPollution={showPollution}
                showBuildingLights={showBuildingLights}
                showEnvEffects={showEnvEffects}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
                cameraCommand={cameraCommand}
                onHover={setHoveredId}
                onSelect={handleSelectFromScene}
              />
            </Canvas>
          </Suspense>
        </CanvasErrorBoundary>

        {inspectedDistrict && (
          <div className="twin-hud" aria-live="polite">
            <div className="twin-hud__top">
              <strong>{inspectedDistrict.name}</strong>
              <span
                className={`badge badge--${getDistrictStatus(inspectedDistrict).tone}`}
              >
                {getDistrictStatus(inspectedDistrict).label}
              </span>
            </div>
            <div className="twin-hud__metrics mono">
              <span>Traffic: {inspectedDistrict.traffic}%</span>
              <span>
                Power: {inspectedDistrict.powerOn ? `${inspectedDistrict.power}%` : "OFF"}
              </span>
              <span>Pollution: {inspectedDistrict.pollution}%</span>
            </div>
            {inspectedDistrict.activeEvent && (
              <div className="twin-hud__event">
                Active: {getActiveEventMeta(inspectedDistrict.activeEvent.type).label}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="twin-legend" aria-label="3D Visualization Legend">
        <span className="twin-legend__item">
          <span className="status-dot status-dot--nominal" />
          0–39 Low
        </span>
        <span className="twin-legend__item">
          <span className="status-dot status-dot--warning" />
          40–69 Medium
        </span>
        <span className="twin-legend__item">
          <span className="status-dot status-dot--critical" />
          70–100 High / Incident
        </span>
        <span className="twin-legend__item">
          <span className="status-dot status-dot--offline" />
          Power Off (Buildings Darkened)
        </span>
      </div>
    </section>
  );
}
