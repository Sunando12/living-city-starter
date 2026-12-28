import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getPollutionVisual } from "./districtGeometries";

const PARTICLE_COUNT = 16;

export default function PollutionLayer({
  pollution,
  showPollution,
  showEnvEffects,
  reducedMotion,
}) {
  const hazeRef = useRef(null);
  const pointsRef = useRef(null);
  const opacityRef = useRef(0);

  const viz = getPollutionVisual(pollution);
  const activeCount = pollution >= 70 ? 16 : pollution >= 40 ? 8 : 0;

  // Deterministic particle seed positions (never fabricated live data)
  const positions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
      const radius = 0.45 + ((i * 37) % 100) / 85;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = 1.0 + ((i * 23) % 100) / 95;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    const targetOpacity = showPollution && viz.visible ? viz.opacity : 0;
    opacityRef.current = THREE.MathUtils.lerp(
      opacityRef.current,
      targetOpacity,
      Math.min(1, delta * 3.5)
    );

    if (hazeRef.current) {
      hazeRef.current.visible = opacityRef.current > 0.01;
      hazeRef.current.material.opacity = opacityRef.current;
      hazeRef.current.material.color.set(viz.color);
      if (!reducedMotion && showEnvEffects) {
        hazeRef.current.position.y = 1.55 + Math.sin(clock.getElapsedTime() * 0.6) * 0.06;
      }
    }

    if (pointsRef.current) {
      const showPts =
        showPollution && showEnvEffects && activeCount > 0 && opacityRef.current > 0.02;
      pointsRef.current.visible = showPts;
      if (showPts) {
        pointsRef.current.geometry.setDrawRange(0, activeCount);
        pointsRef.current.material.opacity = Math.min(0.65, opacityRef.current * 2.2);
        pointsRef.current.material.color.set(viz.color);
        if (!reducedMotion) {
          pointsRef.current.rotation.y = clock.getElapsedTime() * 0.08;
        }
      }
    }
  });

  return (
    <group>
      <mesh
        ref={hazeRef}
        position={[0, 1.55, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <circleGeometry args={[1.9, 24]} />
        <meshStandardMaterial
          color={viz.color}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      <points ref={pointsRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={PARTICLE_COUNT}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          transparent
          opacity={0}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
