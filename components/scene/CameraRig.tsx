"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sections } from "@/content/site";
import { measureSections, scrollStage } from "@/lib/scroll";
import { PLANETS, PlanetKey, SECTION_TARGETS, launchProgress, planetPosition } from "@/lib/solar";
import { orbitTime } from "./bodies";
import { sceneState } from "./sky";

const UP = new THREE.Vector3(0, 1, 0);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where the camera sits (and looks) for each section. */
function shot(index: number, time: number, aspect: number, pos: THREE.Vector3, target: THREE.Vector3) {
  const portrait = aspect < 0.9;
  const key = SECTION_TARGETS[index];

  if (key === "system") {
    // wide establishing shot of the whole system; title sits above it
    if (portrait) { pos.set(0, 58, 98); target.set(0, -10, 0); }
    else { pos.set(0, 30, 64); target.set(0, -5, 0); }
    return;
  }
  if (key === "sun") {
    // close to the sun, which sits beside the About text
    if (portrait) { pos.set(0, -2, 24); target.set(0, -9, 0); }
    else { pos.set(-1, 2.2, 16); target.set(7.5, 0, 0); }
    return;
  }

  const name = key as PlanetKey, R = PLANETS[name].radius;
  const P = planetPosition(name, time, new THREE.Vector3());
  const u = new THREE.Vector3(P.x, 0, P.z).normalize();          // away from the sun
  const tangent = new THREE.Vector3(-u.z, 0, u.x);                 // along the orbit
  const d = R * (name === "saturn" ? 6.2 : name === "earth" ? 4.6 : 5.2);
  // sit slightly sun-side of the planet so we see its lit face with a soft terminator
  pos.copy(P).addScaledVector(tangent, d * 0.82).addScaledVector(u, -d * 0.5).addScaledVector(UP, d * 0.22);

  const forward = new THREE.Vector3().subVectors(P, pos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, UP).normalize();
  target.copy(P);
  if (portrait) { target.addScaledVector(UP, -R * 1.4); return; }        // planet near the top on phones
  if (name === "earth") { target.addScaledVector(UP, R * 1.1); return; }   // earth rises below "let's talk"
  const side = name === "neptune" ? 1 : -1;                                 // −1 → planet on the right of the screen
  target.addScaledVector(right, side * R * 1.9);
}

/** Interpolate around the sun (cylindrical coords) so flights arc instead of cutting through it. */
function arcLerp(a: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3) {
  const ra = Math.hypot(a.x, a.z), rb = Math.hypot(b.x, b.z);
  let aa = Math.atan2(a.z, a.x), ab = Math.atan2(b.z, b.x);
  if (ab - aa > Math.PI) aa += Math.PI * 2; else if (aa - ab > Math.PI) ab += Math.PI * 2;
  const ang = aa + (ab - aa) * t, r = ra + (rb - ra) * t, lift = Math.sin(Math.PI * t) * 6; // little arc upwards mid-flight
  return out.set(Math.cos(ang) * r, a.y + (b.y - a.y) * t + lift, Math.sin(ang) * r);
}

export function CameraRig() {
  const { camera, size } = useThree();
  const tmp = useMemo(() => ({
    pa: new THREE.Vector3(), ta: new THREE.Vector3(), pb: new THREE.Vector3(), tb: new THREE.Vector3(),
    pos: new THREE.Vector3(), target: new THREE.Vector3(), look: new THREE.Vector3(0, -5, 0),
    tint: sections.map((s) => new THREE.Color(s.id === "hero" ? "#6a4cff" : s.color)),
    lastY: 0, vel: 0, init: false,
  }), []);

  useEffect(() => {
    measureSections();
    const ro = new ResizeObserver(() => measureSections());
    ro.observe(document.body);
    addEventListener("resize", measureSections);
    return () => { ro.disconnect(); removeEventListener("resize", measureSections); };
  }, []);

  useFrame((state, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const time = orbitTime(state.clock.elapsedTime);
    const aspect = size.width / size.height;
    const y = window.scrollY;
    const stage = scrollStage(y);
    const i = Math.min(Math.floor(stage), SECTION_TARGETS.length - 1);
    const t = smooth(stage - i);
    const j = Math.min(i + 1, SECTION_TARGETS.length - 1);

    shot(i, time, aspect, tmp.pa, tmp.ta);
    shot(j, time, aspect, tmp.pb, tmp.tb);
    arcLerp(tmp.pa, tmp.pb, t, tmp.pos);
    tmp.target.lerpVectors(tmp.ta, tmp.tb, t);

    // pull back a little during ignition so the spiralling planets fit
    const lp = launchProgress();
    if (i === 0) tmp.pos.multiplyScalar(1 + (1 - lp) * 0.6);

    // damped follow → silky even when scroll input is jerky
    const k = tmp.init ? 1 - Math.exp(-dt * 3.2) : 1;
    tmp.init = true;
    cam.position.lerp(tmp.pos, k);
    tmp.look.lerp(tmp.target, k);
    cam.lookAt(tmp.look);

    // hyperspace: strongest mid-dive into the sun, plus a bit on fast scrolls
    tmp.vel = tmp.vel * 0.9 + Math.abs(y - tmp.lastY) * 0.1;
    tmp.lastY = y;
    const dive = i === 0 ? Math.sin(Math.PI * Math.min(1, stage)) : 0;
    const flight = i > 0 && t > 0 && t < 1 ? Math.sin(Math.PI * t) * 0.35 : 0;
    const target = Math.min(1, Math.max(dive * 0.95, flight, Math.max(0, tmp.vel - 25) / 120));
    sceneState.warp += (target - sceneState.warp) * (1 - Math.exp(-dt * 5));
    const fov = 50 + sceneState.warp * 18;
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }

    // ambient nebula tint follows the nearest section
    sceneState.tint.copy(tmp.tint[Math.round(stage)] ?? tmp.tint[0]);
  });

  return null;
}
