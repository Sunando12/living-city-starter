import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  CommercialDistrict,
  GreenZoneDistrict,
  IndustrialDistrict,
  ResidentialDistrict,
} from "./DistrictModels";
import PollutionLayer from "./PollutionLayer";
import TrafficVehicles from "./TrafficVehicles";
import {
  LEVEL_COLORS,
  QUADRANT_POSITIONS,
  getTrafficColor,
} from "./districtGeometries";

export default function DistrictZone({
  district,
  isSelected,
  isHovered,
  isActionHighlighted,
  showLabels,
  showTraffic,
  showPollution,
  showBuildingLights,
  showEnvEffects,
  reducedMotion,
  onHover,
  onSelect,
}) {
  const outageBeaconRef = useRef(null);
  const pulseRingRef = useRef(null);

  const pos = QUADRANT_POSITIONS[district.id] || [0, 0, 0];
  const hasTrafficJam = district.activeEvent?.type === "TRAFFIC_JAM";
  const hasPowerOutage = district.activeEvent?.type === "POWER_OUTAGE";

  const trafficColor = getTrafficColor(district.traffic, hasTrafficJam);

  const borderColor = useMemo(() => {
    if (isActionHighlighted) return LEVEL_COLORS.low;
    if (isSelected) return LEVEL_COLORS.info;
    if (hasPowerOutage) return LEVEL_COLORS.high;
    if (hasTrafficJam) return LEVEL_COLORS.medium;
    if (isHovered) return "#7dd3fc";
    if (!district.powerOn) return LEVEL_COLORS.offline;
    return "#1e293b";
  }, [
    isActionHighlighted,
    isSelected,
    hasPowerOutage,
    hasTrafficJam,
    isHovered,
    district.powerOn,
  ]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    if (outageBeaconRef.current && hasPowerOutage) {
      outageBeaconRef.current.material.emissiveIntensity =
        0.55 + Math.sin(t * 3.5) * 0.4;
    }

    if (pulseRingRef.current) {
      if (isActionHighlighted) {
        const wave = (t * 1.4) % 1;
        const s = 1 + wave * 0.14;
        pulseRingRef.current.scale.set(s, s, 1);
        pulseRingRef.current.material.opacity = (1 - wave) * 0.65;
        pulseRingRef.current.visible = true;
      } else {
        pulseRingRef.current.visible = false;
      }
    }
  });

  const renderDistrictArchitecture = () => {
    const commonProps = {
      powerOn: district.powerOn,
      powerLevel: district.power,
      showBuildingLights,
      showEnvEffects,
      reducedMotion,
    };

    switch (district.id) {
      case "residential":
        return <ResidentialDistrict {...commonProps} />;
      case "commercial":
        return <CommercialDistrict {...commonProps} />;
      case "industrial":
        return <IndustrialDistrict {...commonProps} />;
      case "green":
      default:
        return <GreenZoneDistrict {...commonProps} />;
    }
  };

  return (
    <group
      position={pos}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHover(district.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(district.id);
      }}
    >
      {/* Plinth Base */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[4.15, 0.2, 4.15]} />
        <meshStandardMaterial
          color={district.powerOn ? "#0f172a" : "#090d14"}
          roughness={0.85}
        />
      </mesh>

      {/* Selection / Status Perimeter Trim */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[4.22, 0.04, 4.22]} />
        <meshStandardMaterial
          color={borderColor}
          emissive={
            isActionHighlighted || isSelected || isHovered || hasPowerOutage
              ? borderColor
              : "#000000"
          }
          emissiveIntensity={
            isActionHighlighted
              ? 0.7
              : isSelected
              ? 0.55
              : isHovered
              ? 0.35
              : hasPowerOutage
              ? 0.5
              : 0
          }
        />
      </mesh>

      {/* Subtle Action Feedback Pulse Ring */}
      <mesh
        ref={pulseRingRef}
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[2.0, 2.15, 4]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.5} />
      </mesh>

      {/* District Buildings & Landscape */}
      {renderDistrictArchitecture()}

      {/* Traffic Road Highlight + Animated Instanced Vehicles */}
      {showTraffic && (
        <group>
          {[
            [0, 0.022, -1.95, 3.85, 0.08],
            [0, 0.022, 1.95, 3.85, 0.08],
            [-1.95, 0.022, 0, 0.08, 3.85],
            [1.95, 0.022, 0, 0.08, 3.85],
          ].map(([x, y, z, w, d], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <boxGeometry args={[w, 0.015, d]} />
              <meshStandardMaterial
                color={trafficColor}
                emissive={trafficColor}
                emissiveIntensity={hasTrafficJam ? 0.95 : 0.4}
              />
            </mesh>
          ))}

          <TrafficVehicles
            traffic={district.traffic}
            hasTrafficJam={hasTrafficJam}
            reducedMotion={reducedMotion}
          />
        </group>
      )}

      {/* Atmospheric Pollution Haze & Particles */}
      <PollutionLayer
        pollution={district.pollution}
        showPollution={showPollution}
        showEnvEffects={showEnvEffects}
        reducedMotion={reducedMotion}
      />

      {/* Power Outage Beacon */}
      {hasPowerOutage && (
        <mesh ref={outageBeaconRef} position={[0, 2.35, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {/* Floating Architectural Label */}
      {showLabels && (
        <Html
          position={[0, 2.75, 0]}
          center
          distanceFactor={16}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            className={`twin-label ${isSelected ? "twin-label--selected" : ""} ${
              !district.powerOn ? "twin-label--offline" : ""
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(district.id);
            }}
          >
            <span className="twin-label__name">{district.name}</span>
            <span className="twin-label__stats mono">
              T {district.traffic}% · P {district.powerOn ? `${district.power}%` : "OFF"} · AQI{" "}
              {district.pollution}%
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
