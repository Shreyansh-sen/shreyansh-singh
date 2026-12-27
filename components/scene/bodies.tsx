"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLANETS, PlanetKey, SUN_RADIUS, launchProgress, planetPosition, runtime } from "@/lib/solar";
import { atmosphereShader, sunShader } from "./shaders";
import { bandTexture, cloudTexture, earthTexture, glowTexture, ringTexture, rockyTexture } from "./textures";

export const orbitTime = (elapsed: number) => (runtime.reduced ? 0 : elapsed);
const easeBack = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);

/* ------------------------------------------------------------------ SUN */
export function Sun() {
  const group = useRef<THREE.Group>(null!);
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const glow = useMemo(() => glowTexture(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    const lp = launchProgress();
    const s = runtime.launched ? Math.max(0.001, easeBack(Math.min(1, lp * 1.5))) : 0.001;
    group.current.scale.setScalar(s);
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[SUN_RADIUS, 96, 96]} />
        <shaderMaterial ref={mat} vertexShader={sunShader.vertex} fragmentShader={sunShader.fragment} uniforms={uniforms} toneMapped={false} />
      </mesh>
      <sprite scale={[SUN_RADIUS * 5, SUN_RADIUS * 5, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.9} toneMapped={false} />
      </sprite>
      <sprite scale={[SUN_RADIUS * 13, SUN_RADIUS * 13, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.22} toneMapped={false} />
      </sprite>
      <pointLight intensity={3.2} decay={0} distance={0} color="#fff1dc" />
    </group>
  );
}

/* --------------------------------------------------------------- PLANET */
function Atmosphere({ radius, color, scale = 1.14, power = 2.4, opacity = 1.15 }: { radius: number; color: string; scale?: number; power?: number; opacity?: number }) {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uOpacity: { value: opacity } }), [color, power, opacity]);
  return (
    <mesh scale={scale}>
      <sphereGeometry args={[radius, 48, 48]} />
      <shaderMaterial vertexShader={atmosphereShader.vertex} fragmentShader={atmosphereShader.fragment} uniforms={uniforms}
        transparent blending={THREE.AdditiveBlending} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function SaturnRings({ radius }: { radius: number }) {
  const { geometry, map } = useMemo(() => {
    const inner = radius * 1.35, outer = radius * 2.4;
    const g = new THREE.RingGeometry(inner, outer, 160, 1);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    return { geometry: g, map: ringTexture(11) };
  }, [radius]);
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2 + 0.42, 0, 0.12]}>
      <meshStandardMaterial map={map} transparent side={THREE.DoubleSide} depthWrite={false} roughness={1} />
    </mesh>
  );
}

const textureFor: Record<PlanetKey, () => THREE.Texture> = {
  mars: () => rockyTexture("#b4492a", "#5e1f10", "#e08a5c", 21),
  saturn: () => bandTexture(["#f3dfae", "#d9b16a", "#b98b4e", "#ead2a0", "#c99c5c"], 5),
  neptune: () => bandTexture(["#2b4fd8", "#3f6df0", "#5d8dff", "#2442b8", "#4a78f2"], 9, 0.04),
  earth: () => earthTexture(31),
};

export function Planet({ name }: { name: PlanetKey }) {
  const cfg = PLANETS[name];
  const group = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Mesh>(null!);
  const clouds = useRef<THREE.Mesh>(null!);
  const map = useMemo(() => textureFor[name](), [name]);
  const cloudMap = useMemo(() => (name === "earth" ? cloudTexture(77) : null), [name]);

  useFrame((state, dt) => {
    planetPosition(name, orbitTime(state.clock.elapsedTime), group.current.position);
    group.current.visible = runtime.launched;
    if (!runtime.reduced) {
      body.current.rotation.y += dt * cfg.spin;
      if (clouds.current) clouds.current.rotation.y += dt * cfg.spin * 1.25;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={body} rotation={[0.2, 0, name === "saturn" ? 0.12 : 0.05]}>
        <sphereGeometry args={[cfg.radius, 64, 64]} />
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.16} roughness={0.85} metalness={0} />
      </mesh>
      {cloudMap && (
        <mesh ref={clouds} scale={1.025}>
          <sphereGeometry args={[cfg.radius, 64, 64]} />
          <meshStandardMaterial map={cloudMap} transparent depthWrite={false} roughness={1} />
        </mesh>
      )}
      {name === "saturn" && <SaturnRings radius={cfg.radius} />}
      <Atmosphere radius={cfg.radius} color={cfg.glow} />
    </group>
  );
}

/* --------------------------------------------------------- ORBIT RINGS */
export function Orbits() {
  const { object, material } = useMemo(() => {
    const material = new THREE.LineBasicMaterial({ color: "#e4e8ff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const object = new THREE.Group();
    (Object.keys(PLANETS) as PlanetKey[]).forEach((k) => {
      const pts = Array.from({ length: 257 }, (_, i) => {
        const a = (i / 256) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * PLANETS[k].orbit, 0, Math.sin(a) * PLANETS[k].orbit);
      });
      object.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), material));
    });
    return { object, material };
  }, []);
  useFrame(() => { material.opacity = 0.42 * Math.max(0, launchProgress() * 1.4 - 0.4); });
  return <primitive object={object} />;
}

/* -------------------------------------------------------- ASTEROID BELT */
export function AsteroidBelt({ count = 1600, inner = 18.2, outer = 20.6 }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const group = useRef<THREE.Group>(null!);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.1, 0), []);
  const placed = useRef(false);

  useFrame((_, dt) => {
    if (!placed.current && ref.current) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, r = inner + Math.random() * (outer - inner);
        p.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.7, Math.sin(a) * r);
        e.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.setFromEuler(e);
        const k = 0.4 + Math.random() * 1.6; s.set(k, k * (0.6 + Math.random() * 0.6), k);
        ref.current.setMatrixAt(i, m.compose(p, q, s));
      }
      ref.current.instanceMatrix.needsUpdate = true;
      placed.current = true;
    }
    const lp = launchProgress();
    group.current.visible = lp > 0.05;
    group.current.scale.setScalar(1 + (1 - lp) * 1.6);
    if (!runtime.reduced) group.current.rotation.y += dt * 0.012;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[geometry, undefined, count]}>
        <meshStandardMaterial color="#a89a8c" roughness={1} />
      </instancedMesh>
    </group>
  );
}
