import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import DistrictZone from "./DistrictZone";
import { QUADRANT_POSITIONS } from "./districtGeometries";

const DEFAULT_CAMERA_POS = new THREE.Vector3(11.5, 9.5, 11.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.2, 0);

function CameraRig({
  controlsRef,
  cameraGoalRef,
  autoRotate,
  reducedMotion,
}) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (cameraGoalRef.current) {
      const { position, target } = cameraGoalRef.current;
      const alpha = reducedMotion ? 1 : Math.min(1, delta * 5.5);
      camera.position.lerp(position, alpha);
      controls.target.lerp(target, alpha);

      if (
        camera.position.distanceTo(position) < 0.05 &&
        controls.target.distanceTo(target) < 0.05
      ) {
        cameraGoalRef.current = null;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={7}
      maxDistance={23}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.22}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.45}
      onStart={() => {
        cameraGoalRef.current = null;
      }}
    />
  );
}

export default function CityScene({
  districts,
  selectedId,
  hoveredId,
  highlightedDistrictId,
  showLabels,
  showTraffic,
  showPollution,
  showBuildingLights,
  showEnvEffects,
  autoRotate,
  reducedMotion,
  cameraCommand,
  onHover,
  onSelect,
}) {
  const controlsRef = useRef(null);
  const cameraGoalRef = useRef(null);

  useEffect(() => {
    if (!cameraCommand) return;
    const controls = controlsRef.current;
    if (!controls) return;

    if (cameraCommand.type === "reset") {
      cameraGoalRef.current = {
        position: DEFAULT_CAMERA_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      };
    } else if (cameraCommand.type === "focus" && cameraCommand.districtId) {
      const qp = QUADRANT_POSITIONS[cameraCommand.districtId];
      if (qp) {
        const target = new THREE.Vector3(qp[0], 0.4, qp[2]);
        const position = new THREE.Vector3(qp[0] + 6.5, 6.2, qp[2] + 6.5);
        cameraGoalRef.current = { position, target };
      }
    } else if (cameraCommand.type === "zoomIn" || cameraCommand.type === "zoomOut") {
      const currentTarget = controls.target.clone();
      const offset = controls.object.position.clone().sub(currentTarget);
      const factor = cameraCommand.type === "zoomIn" ? 0.78 : 1.25;
      const newLen = THREE.MathUtils.clamp(offset.length() * factor, 7, 23);
      offset.setLength(newLen);
      cameraGoalRef.current = {
        position: currentTarget.clone().add(offset),
        target: currentTarget,
      };
    }
  }, [cameraCommand]);

  return (
    <>
      <color attach="background" args={["#070b12"]} />
      <fog attach="fog" args={["#070b12", 18, 36]} />

      <ambientLight intensity={0.42} color="#94a3b8" />
      <hemisphereLight args={["#38bdf8", "#0f172a", 0.45]} />
      <directionalLight
        position={[12, 16, 10]}
        intensity={1.25}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={40}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, 6, -10]} intensity={0.35} color="#38bdf8" />

      <CameraRig
        controlsRef={controlsRef}
        cameraGoalRef={cameraGoalRef}
        autoRotate={autoRotate}
        reducedMotion={reducedMotion}
      />

      {/* City Ground & Arterial Highway Cross-Roads */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[14.5, 0.08, 14.5]} />
        <meshStandardMaterial color="#06090f" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[13.2, 0.04, 1.35]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[1.35, 0.04, 13.2]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>

      {/* Center roundabout hub */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.45, 0.72, 28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {districts.map((district) => (
        <DistrictZone
          key={district.id}
          district={district}
          isSelected={selectedId === district.id}
          isHovered={hoveredId === district.id}
          isActionHighlighted={highlightedDistrictId === district.id}
          showLabels={showLabels}
          showTraffic={showTraffic}
          showPollution={showPollution}
          showBuildingLights={showBuildingLights}
          showEnvEffects={showEnvEffects}
          reducedMotion={reducedMotion}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
