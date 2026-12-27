import * as THREE from "three";

/** Shared, mutable runtime state (no React re-renders — read inside animation frames). */
export const runtime = {
  launched: false,
  launchTime: 0,
  reduced: false,
};

export function launch() {
  if (runtime.launched) return;
  runtime.launched = true;
  runtime.launchTime = performance.now();
  window.dispatchEvent(new Event("portfolio:launch"));
}

export type PlanetKey = "mars" | "saturn" | "neptune" | "earth";

export const PLANETS: Record<PlanetKey, { orbit: number; radius: number; speed: number; phase: number; spin: number; glow: string }> = {
  mars:    { orbit: 15, radius: 1.15, speed: 0.030, phase: 0.6, spin: 0.18, glow: "#ff7a50" },
  saturn:  { orbit: 24, radius: 2.3,  speed: 0.019, phase: 2.5, spin: 0.25, glow: "#f2c46d" },
  neptune: { orbit: 32, radius: 1.75, speed: 0.014, phase: 4.1, spin: 0.22, glow: "#6b9bff" },
  earth:   { orbit: 40, radius: 1.35, speed: 0.011, phase: 5.3, spin: 0.3,  glow: "#5fd0ff" },
};
export const SUN_RADIUS = 5;

const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

/** 0 → 1 over the ignition sequence after the intro ends. */
export function launchProgress(now = performance.now()) {
  if (!runtime.launched) return 0;
  if (runtime.reduced) return 1;
  return Math.min(1, (now - runtime.launchTime) / 2600);
}

/** Orbital clock in seconds; planets spiral in from far away during ignition. */
export function planetPosition(key: PlanetKey, time: number, out: THREE.Vector3) {
  const p = PLANETS[key];
  const lp = easeOut(launchProgress());
  const spread = 1 + (1 - lp) * 2.2;
  const a = p.phase + time * p.speed + (1 - lp) * 2.5;
  return out.set(Math.cos(a) * p.orbit * spread, 0, Math.sin(a) * p.orbit * spread);
}

/** Which planet each page section flies to (index = section order). */
export const SECTION_TARGETS = ["system", "sun", "mars", "saturn", "neptune", "earth"] as const;
