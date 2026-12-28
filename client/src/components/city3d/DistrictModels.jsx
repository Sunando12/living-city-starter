import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SHARED_GEOMETRIES } from "./districtGeometries";

function useSmoothPowerIntensity(powerOn, powerLevel, showBuildingLights, reducedMotion) {
  const intensityRef = useRef(powerOn && showBuildingLights ? 0.6 : 0);
  const materialsRef = useRef([]);

  const registerMaterial = (mat) => {
    if (mat && !materialsRef.current.includes(mat)) {
      materialsRef.current.push(mat);
    }
  };

  useFrame((_, delta) => {
    const target =
      powerOn && showBuildingLights ? 0.35 + (powerLevel / 100) * 0.65 : 0;
    const alpha = reducedMotion ? 1 : Math.min(1, delta * 3.2);
    intensityRef.current = THREE.MathUtils.lerp(intensityRef.current, target, alpha);

    for (const mat of materialsRef.current) {
      if (mat) {
        mat.emissiveIntensity = intensityRef.current;
      }
    }
  });

  return registerMaterial;
}

function TreeCluster({ positions, dark = false, sway = false }) {
  const groupRef = useRef(null);
  const trunkRef = useRef(null);
  const canopyRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    if (!trunkRef.current || !canopyRef.current) return;
    positions.forEach(([x, y, z, scale = 1], idx) => {
      dummy.position.set(x, y + 0.14 * scale, z);
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      trunkRef.current.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, y + 0.44 * scale, z);
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      canopyRef.current.setMatrixAt(idx, dummy.matrix);
    });
    trunkRef.current.instanceMatrix.needsUpdate = true;
    canopyRef.current.instanceMatrix.needsUpdate = true;
  }, [positions, dummy]);

  useFrame(({ clock }) => {
    if (groupRef.current && sway) {
      groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.1) * 0.014;
    } else if (groupRef.current) {
      groupRef.current.rotation.z = 0;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={trunkRef}
        args={[SHARED_GEOMETRIES.treeTrunk, null, positions.length]}
        castShadow
      >
        <meshStandardMaterial color={dark ? "#1f242d" : "#4a3728"} roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={canopyRef}
        args={[SHARED_GEOMETRIES.treeCanopy, null, positions.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={dark ? "#172b24" : "#2d6a4f"}
          roughness={0.85}
        />
      </instancedMesh>
    </group>
  );
}

function StreetLights({ positions, powerOn, registerMaterial }) {
  return (
    <group>
      {positions.map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh
            geometry={SHARED_GEOMETRIES.streetLampPole}
            position={[0, 0.21, 0]}
            castShadow
          >
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh
            geometry={SHARED_GEOMETRIES.streetLampHead}
            position={[0, 0.44, 0]}
          >
            <meshStandardMaterial
              ref={registerMaterial}
              color={powerOn ? "#fde68a" : "#1e293b"}
              emissive="#fbbf24"
              emissiveIntensity={0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ResidentialDistrict({
  powerOn,
  powerLevel,
  showBuildingLights,
  showEnvEffects,
  reducedMotion,
}) {
  const registerMaterial = useSmoothPowerIntensity(
    powerOn,
    powerLevel,
    showBuildingLights,
    reducedMotion
  );

  const wallColor = powerOn ? "#334155" : "#181f2a";
  const towerColor = powerOn ? "#3b495e" : "#19202c";
  const houseColor = powerOn ? "#475569" : "#1c2330";

  const trees = useMemo(
    () => [
      [-1.5, 0, 1.3, 0.9],
      [-1.1, 0, 1.5, 1.05],
      [1.4, 0, -1.4, 0.95],
      [1.6, 0, -0.9, 0.85],
      [0.2, 0, 1.55, 0.9],
    ],
    []
  );

  const lamps = useMemo(
    () => [
      [-1.75, -0.2],
      [-1.75, 0.9],
      [0.1, -1.75],
      [1.75, 0.3],
    ],
    []
  );

  return (
    <group>
      {/* Internal residential road */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.02, 0.42]} />
        <meshStandardMaterial color="#18202c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[0.42, 0.02, 3.4]} />
        <meshStandardMaterial color="#18202c" roughness={0.9} />
      </mesh>

      {/* Residential Towers */}
      {[
        { pos: [-1.05, 0, -1.05], h: 1.65, w: 0.72, d: 0.72 },
        { pos: [1.05, 0, -1.0], h: 1.35, w: 0.68, d: 0.68 },
      ].map((t, idx) => (
        <group key={idx} position={t.pos}>
          <mesh position={[0, t.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.d]} />
            <meshStandardMaterial color={towerColor} roughness={0.65} metalness={0.2} />
          </mesh>
          {[0.35, 0.68, 1.02].map((wy, wIdx) =>
            wy < t.h - 0.15 ? (
              <mesh key={wIdx} position={[0, wy, 0]}>
                <boxGeometry args={[t.w + 0.015, 0.08, t.d + 0.015]} />
                <meshStandardMaterial
                  ref={registerMaterial}
                  color={powerOn ? "#fde68a" : "#111827"}
                  emissive="#fbbf24"
                  emissiveIntensity={0}
                />
              </mesh>
            ) : null
          )}
        </group>
      ))}

      {/* Mid-rise apartment blocks */}
      <group position={[-0.95, 0, 0.95]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.9, 0.62]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[1.065, 0.12, 0.635]} />
          <meshStandardMaterial
            ref={registerMaterial}
            color={powerOn ? "#fde68a" : "#111827"}
            emissive="#fbbf24"
            emissiveIntensity={0}
          />
        </mesh>
      </group>

      {/* Townhouses */}
      {[
        [0.85, 0, 0.85],
        [1.38, 0, 0.85],
        [0.85, 0, 1.38],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.4, 0.38]} />
            <meshStandardMaterial color={houseColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.3, 0.2, 4]} />
            <meshStandardMaterial color={powerOn ? "#64748b" : "#1e293b"} roughness={0.85} />
          </mesh>
        </group>
      ))}

      <mesh position={[-1.25, 0.015, 1.4]} receiveShadow>
        <boxGeometry args={[0.9, 0.02, 0.7]} />
        <meshStandardMaterial color={powerOn ? "#1b3a2f" : "#111d19"} roughness={0.95} />
      </mesh>

      <TreeCluster
        positions={trees}
        dark={!powerOn}
        sway={showEnvEffects && !reducedMotion}
      />
      <StreetLights
        positions={lamps}
        powerOn={powerOn}
        registerMaterial={registerMaterial}
      />
    </group>
  );
}

export function CommercialDistrict({
  powerOn,
  powerLevel,
  showBuildingLights,
  reducedMotion,
}) {
  const registerMaterial = useSmoothPowerIntensity(
    powerOn,
    powerLevel,
    showBuildingLights,
    reducedMotion
  );

  const glassColor = powerOn ? "#1e3a5f" : "#101722";
  const frameColor = powerOn ? "#334155" : "#171d28";

  const towers = [
    { pos: [-0.95, 0, -0.95], w: 0.82, h: 2.35, d: 0.82, spire: true },
    { pos: [0.95, 0, -0.9], w: 0.78, h: 1.9, d: 0.78, spire: false },
    { pos: [0.9, 0, 0.95], w: 0.95, h: 1.5, d: 0.72, spire: false },
    { pos: [-0.95, 0, 0.95], w: 0.76, h: 1.2, d: 0.76, spire: false },
  ];

  return (
    <group>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[3.5, 0.02, 0.48]} />
        <meshStandardMaterial color="#18202c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[0.48, 0.02, 3.5]} />
        <meshStandardMaterial color="#18202c" roughness={0.85} />
      </mesh>

      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[0.95, 0.02, 0.95]} />
        <meshStandardMaterial color={powerOn ? "#263244" : "#131922"} roughness={0.7} />
      </mesh>

      {towers.map((t, idx) => (
        <group key={idx} position={t.pos}>
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w + 0.16, 0.28, t.d + 0.16]} />
            <meshStandardMaterial color={frameColor} roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0, t.h / 2 + 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.d]} />
            <meshStandardMaterial color={glassColor} roughness={0.25} metalness={0.65} />
          </mesh>
          {[0.45, 0.95, 1.45, 1.95].map((wy, wIdx) =>
            wy < t.h ? (
              <mesh key={wIdx} position={[0, wy, 0]}>
                <boxGeometry args={[t.w + 0.02, 0.06, t.d + 0.02]} />
                <meshStandardMaterial
                  ref={registerMaterial}
                  color={powerOn ? "#bae6fd" : "#0f172a"}
                  emissive="#38bdf8"
                  emissiveIntensity={0}
                />
              </mesh>
            ) : null
          )}
          {t.spire && (
            <mesh position={[0, t.h + 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.04, 0.45, 8]} />
              <meshStandardMaterial
                ref={registerMaterial}
                color={powerOn ? "#7dd3fc" : "#1e293b"}
                emissive="#38bdf8"
                emissiveIntensity={0}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function IndustrialDistrict({
  powerOn,
  powerLevel,
  showBuildingLights,
  reducedMotion,
}) {
  const registerMaterial = useSmoothPowerIntensity(
    powerOn,
    powerLevel,
    showBuildingLights,
    reducedMotion
  );

  const hallColor = powerOn ? "#3f4652" : "#1a1e26";
  const roofColor = powerOn ? "#525b68" : "#222833";

  return (
    <group>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.02, 3.4]} />
        <meshStandardMaterial color="#151a23" roughness={0.95} />
      </mesh>

      <group position={[-0.75, 0, -0.75]}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.76, 1.1]} />
          <meshStandardMaterial color={hallColor} roughness={0.75} metalness={0.25} />
        </mesh>
        {[-0.4, 0, 0.4].map((rx, idx) => (
          <mesh key={idx} position={[rx, 0.84, 0]} castShadow>
            <boxGeometry args={[0.26, 0.16, 1.06]} />
            <meshStandardMaterial color={roofColor} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0.56]}>
          <boxGeometry args={[1.2, 0.06, 0.02]} />
          <meshStandardMaterial
            ref={registerMaterial}
            color={powerOn ? "#fbbf24" : "#1e293b"}
            emissive="#f59e0b"
            emissiveIntensity={0}
          />
        </mesh>
      </group>

      {[
        { pos: [-0.85, 0, 0.95], w: 1.3, h: 0.52, d: 0.85 },
        { pos: [0.95, 0, 1.05], w: 1.1, h: 0.48, d: 0.78 },
      ].map((w, idx) => (
        <mesh key={idx} position={[w.pos[0], w.h / 2, w.pos[2]]} castShadow receiveShadow>
          <boxGeometry args={[w.w, w.h, w.d]} />
          <meshStandardMaterial color={hallColor} roughness={0.8} metalness={0.2} />
        </mesh>
      ))}

      {[
        [0.82, 0, -0.82],
        [1.42, 0, -0.32],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh
            geometry={SHARED_GEOMETRIES.coolingTower}
            position={[0, 0.675, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={powerOn ? "#4b5563" : "#1e242d"}
              roughness={0.85}
            />
          </mesh>
          <mesh
            geometry={SHARED_GEOMETRIES.coolingRim}
            position={[0, 1.35, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshStandardMaterial
              color={powerOn ? "#64748b" : "#1e242d"}
              roughness={0.7}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0.9, 0.14, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.28, 0.45]} />
        <meshStandardMaterial
          color={powerOn ? "#334155" : "#111827"}
          emissive={powerOn ? "#22c55e" : "#ef4444"}
          emissiveIntensity={powerOn ? 0.2 : 0.45}
        />
      </mesh>
    </group>
  );
}

export function GreenZoneDistrict({
  powerOn,
  powerLevel,
  showBuildingLights,
  showEnvEffects,
  reducedMotion,
}) {
  const registerMaterial = useSmoothPowerIntensity(
    powerOn,
    powerLevel,
    showBuildingLights,
    reducedMotion
  );
  const rippleRef = useRef(null);

  useFrame(({ clock }) => {
    if (!rippleRef.current) return;
    if (showEnvEffects && !reducedMotion) {
      const t = (clock.getElapsedTime() * 0.45) % 1;
      const scale = 0.45 + t * 0.55;
      rippleRef.current.scale.set(scale, scale, 1);
      rippleRef.current.material.opacity = (1 - t) * 0.35;
      rippleRef.current.visible = true;
    } else {
      rippleRef.current.visible = false;
    }
  });

  const trees = useMemo(
    () => [
      [-1.35, 0, -1.3, 1.15],
      [-0.85, 0, -1.45, 0.95],
      [-1.45, 0, -0.7, 1.05],
      [-1.25, 0, 0.95, 1.2],
      [-0.7, 0, 1.35, 1.0],
      [1.2, 0, -1.25, 1.15],
      [1.45, 0, -0.6, 0.95],
      [1.3, 0, 1.15, 1.1],
      [0.8, 0, 1.4, 0.9],
      [-0.1, 0, -1.25, 1.0],
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[3.5, 0.02, 3.5]} />
        <meshStandardMaterial
          color={powerOn ? "#153629" : "#0e1f19"}
          roughness={0.95}
        />
      </mesh>

      <mesh position={[0, 0.026, 0]} rotation={[0, Math.PI / 4, 0]} receiveShadow>
        <boxGeometry args={[3.6, 0.015, 0.22]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.026, 0]} rotation={[0, -Math.PI / 4, 0]} receiveShadow>
        <boxGeometry args={[3.6, 0.015, 0.22]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>

      {/* Water Basin + Animated Ripple Ring */}
      <mesh position={[0.15, 0.032, 0.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.78, 28]} />
        <meshStandardMaterial
          color={powerOn ? "#0369a1" : "#082f49"}
          roughness={0.15}
          metalness={0.45}
        />
      </mesh>
      <mesh
        ref={rippleRef}
        position={[0.15, 0.038, 0.15]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.62, 0.69, 28]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.25} />
      </mesh>

      {/* Decorative Park Benches */}
      {[
        [-0.55, 0.05, 0.85, 0.4],
        [0.85, 0.05, -0.55, -0.4],
      ].map(([bx, by, bz, ry], idx) => (
        <mesh key={idx} position={[bx, by, bz]} rotation={[0, ry, 0]} castShadow>
          <boxGeometry args={[0.28, 0.05, 0.1]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
      ))}

      {/* Eco Solar Pavilion */}
      <group position={[-0.95, 0, 0.15]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.36, 0.54]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.4, 0]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.05, 0.64]} />
          <meshStandardMaterial
            ref={registerMaterial}
            color={powerOn ? "#0ea5e9" : "#1e293b"}
            metalness={0.7}
            roughness={0.2}
            emissive="#38bdf8"
            emissiveIntensity={0}
          />
        </mesh>
      </group>

      <TreeCluster
        positions={trees}
        dark={!powerOn}
        sway={showEnvEffects && !reducedMotion}
      />
    </group>
  );
}
