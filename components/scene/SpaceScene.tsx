"use client";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useState } from "react";
import { runtime } from "@/lib/solar";
import { AsteroidBelt, Orbits, Planet, Sun } from "./bodies";
import { Comet, Galaxies, Nebula, SpaceDust, Stars, Warp } from "./sky";
import { CameraRig } from "./CameraRig";

/** The whole universe: one WebGL canvas fixed behind the page. */
/** Phones, tablets and low-core machines get a lighter scene that looks the same at a glance. */
function detectLowPower() {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return coarse || small || fewCores;
}

export default function SpaceScene() {
  const [ready, setReady] = useState(false);
  const [low] = useState(detectLowPower); // this component only renders in the browser (ssr: false)
  useEffect(() => {
    runtime.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <div className={`scene ${ready ? "scene--ready" : ""}`} aria-hidden="true">
      <Canvas
        dpr={low ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: 50, near: 0.1, far: 2500, position: [0, 30, 64] }}
        gl={{ antialias: true, powerPreference: low ? "default" : "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={() => setReady(true)}
      >
        <color attach="background" args={["#03040a"]} />
        <ambientLight intensity={0.16} />
        <Nebula resolution={low ? 512 : 1024} />
        <Galaxies />
        <Stars count={low ? 8000 : 16000} />
        <Comet />
        <SpaceDust count={low ? 600 : 1400} />
        <Sun />
        <Orbits />
        <AsteroidBelt count={low ? 800 : 1600} />
        <Planet name="mars" />
        <Planet name="saturn" />
        <Planet name="neptune" />
        <Planet name="earth" />
        <Warp />
        <CameraRig />
      </Canvas>
    </div>
  );
}
