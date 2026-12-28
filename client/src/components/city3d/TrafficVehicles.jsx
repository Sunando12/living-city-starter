import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getTrafficColor } from "./districtGeometries";

const MAX_VEHICLES = 6;

const LANE_ROUTES = [
  { axis: "x", sign: 1, laneOffset: -1.92 },
  { axis: "x", sign: -1, laneOffset: 1.92 },
  { axis: "z", sign: 1, laneOffset: 1.92 },
  { axis: "z", sign: -1, laneOffset: -1.92 },
  { axis: "x", sign: 1, laneOffset: -1.98 },
  { axis: "z", sign: -1, laneOffset: -1.98 },
];

const VEHICLE_BOX = new THREE.BoxGeometry(0.18, 0.065, 0.095);
const LAMP_BOX = new THREE.BoxGeometry(0.025, 0.03, 0.07);

export default function TrafficVehicles({
  traffic,
  hasTrafficJam,
  reducedMotion,
}) {
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const tailRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const activeCount = useMemo(() => {
    if (hasTrafficJam || traffic >= 70) return 6;
    if (traffic >= 40) return 4;
    return 2;
  }, [traffic, hasTrafficJam]);

  const trafficColor = getTrafficColor(traffic, hasTrafficJam);

  useFrame(({ clock }) => {
    if (!bodyRef.current || !headRef.current || !tailRef.current) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    // High traffic / jam moves noticeably slower due to congestion
    const baseSpeed = hasTrafficJam
      ? 0.22
      : traffic >= 70
      ? 0.3
      : traffic >= 40
      ? 0.52
      : 0.68;

    for (let i = 0; i < MAX_VEHICLES; i++) {
      if (i >= activeCount) {
        dummy.scale.set(0, 0, 0);
        dummy.position.set(0, -5, 0);
        dummy.updateMatrix();
        bodyRef.current.setMatrixAt(i, dummy.matrix);
        headRef.current.setMatrixAt(i, dummy.matrix);
        tailRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const route = LANE_ROUTES[i % LANE_ROUTES.length];
      const speedVariation = 0.88 + (i % 3) * 0.11;
      const progress = (t * baseSpeed * speedVariation + i * 0.37) % 1;
      const travel = (progress * 3.5 - 1.75) * route.sign;

      const x = route.axis === "x" ? travel : route.laneOffset;
      const z = route.axis === "z" ? travel : route.laneOffset;
      const rotY =
        route.axis === "x"
          ? route.sign > 0
            ? 0
            : Math.PI
          : route.sign > 0
          ? -Math.PI / 2
          : Math.PI / 2;

      dummy.scale.set(1, 1, 1);
      dummy.position.set(x, 0.06, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);

      // Headlight front offset
      const fx = x + Math.cos(rotY) * 0.095;
      const fz = z - Math.sin(rotY) * 0.095;
      dummy.position.set(fx, 0.055, fz);
      dummy.updateMatrix();
      headRef.current.setMatrixAt(i, dummy.matrix);

      // Taillight rear offset
      const bx = x - Math.cos(rotY) * 0.095;
      const bz = z + Math.sin(rotY) * 0.095;
      dummy.position.set(bx, 0.055, bz);
      dummy.updateMatrix();
      tailRef.current.setMatrixAt(i, dummy.matrix);
    }

    bodyRef.current.instanceMatrix.needsUpdate = true;
    headRef.current.instanceMatrix.needsUpdate = true;
    tailRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh
        ref={bodyRef}
        args={[VEHICLE_BOX, null, MAX_VEHICLES]}
        castShadow
      >
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.5}
          roughness={0.35}
        />
      </instancedMesh>

      <instancedMesh ref={headRef} args={[LAMP_BOX, null, MAX_VEHICLES]}>
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.2}
        />
      </instancedMesh>

      <instancedMesh ref={tailRef} args={[LAMP_BOX, null, MAX_VEHICLES]}>
        <meshStandardMaterial
          color={trafficColor}
          emissive={trafficColor}
          emissiveIntensity={1.1}
        />
      </instancedMesh>
    </group>
  );
}
