import * as THREE from "three";

export const QUADRANT_POSITIONS = {
  residential: [-4.2, 0, -4.2],
  commercial: [4.2, 0, -4.2],
  industrial: [-4.2, 0, 4.2],
  green: [4.2, 0, 4.2],
};

export const LEVEL_COLORS = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#ef4444",
  info: "#38bdf8",
  offline: "#475569",
};

export function getTrafficColor(traffic, hasJam) {
  if (hasJam || traffic >= 70) return LEVEL_COLORS.high;
  if (traffic >= 40) return LEVEL_COLORS.medium;
  return LEVEL_COLORS.low;
}

export function getPollutionVisual(pollution) {
  if (pollution < 40) {
    return { visible: false, opacity: 0, color: LEVEL_COLORS.low };
  }
  if (pollution < 70) {
    const t = (pollution - 40) / 30;
    return {
      visible: true,
      opacity: 0.08 + t * 0.1,
      color: "#d97706",
    };
  }
  const t = Math.min(1, (pollution - 70) / 30);
  return {
    visible: true,
    opacity: 0.18 + t * 0.18,
    color: "#94a3b8",
  };
}

// Shared reusable geometries to minimize GPU memory & draw overhead
export const SHARED_GEOMETRIES = {
  unitBox: new THREE.BoxGeometry(1, 1, 1),
  treeTrunk: new THREE.CylinderGeometry(0.04, 0.06, 0.28, 6),
  treeCanopy: new THREE.ConeGeometry(0.2, 0.48, 7),
  roundCanopy: new THREE.IcosahedronGeometry(0.2, 1),
  coolingTower: new THREE.CylinderGeometry(0.32, 0.48, 1.35, 16, 1, false),
  coolingRim: new THREE.TorusGeometry(0.31, 0.04, 8, 16),
  trafficOrb: new THREE.SphereGeometry(0.075, 10, 10),
  streetLampPole: new THREE.CylinderGeometry(0.02, 0.025, 0.42, 6),
  streetLampHead: new THREE.SphereGeometry(0.045, 8, 8),
};
