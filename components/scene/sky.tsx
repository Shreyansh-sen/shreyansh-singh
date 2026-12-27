"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { nebulaShader, starShader } from "./shaders";

/** Values the camera rig writes each frame and the sky reads. */
export const sceneState = {
  warp: 0, // 0..1 hyperspace intensity
  tint: new THREE.Color("#6a4cff"), // section ambient colour
};

/* --------------------------------------------------------------- STARS */
const BAND_NORMAL = new THREE.Vector3(0.8, 0.53, -0.29).normalize(); // matches the Milky Way in nebulaShader

export function Stars({ count = 16000 }: { count?: number }) {
  const { gl } = useThree();
  const { geometry, uniforms } = useMemo(() => {
    const pos = new Float32Array(count * 3), size = new Float32Array(count), phase = new Float32Array(count), color = new Float32Array(count * 3);
    const palette = ["#ffffff", "#ffffff", "#cfe0ff", "#ffe6c4", "#b9c8ff", "#ffd2a8", "#a8c4ff"].map((c) => new THREE.Color(c));
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      v.randomDirection();
      // 40% of stars crowd into the Milky Way band
      if (i < count * 0.4) {
        v.addScaledVector(BAND_NORMAL, -v.dot(BAND_NORMAL) * (0.75 + Math.random() * 0.25)).normalize();
      }
      // a closer shell moves visibly against the far one as the camera flies (parallax)
      const near = i % 5 === 0;
      v.multiplyScalar(near ? 140 + Math.random() * 160 : 420 + Math.random() * 380);
      pos.set([v.x, v.y, v.z], i * 3);
      const r = Math.random();
      size[i] = (r < 0.02 ? 5 + Math.random() * 5 : r < 0.15 ? 2.8 + Math.random() * 1.6 : 1.6 + Math.random() * 1.6) * (near ? 1.25 : 1);
      phase[i] = Math.random();
      const c = palette[Math.floor(Math.random() * palette.length)];
      color.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    return { geometry: g, uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } } };
  }, [count]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={starShader.vertex} fragmentShader={starShader.fragment} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ------------------------------------------------------------ GALAXIES */
function galaxyTexture(hue: number, arms: number, seed: number) {
  const N = 512, c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d")!;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  g.globalCompositeOperation = "lighter";
  // haze
  const halo = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  halo.addColorStop(0, `hsla(${hue},70%,75%,0.35)`); halo.addColorStop(0.4, `hsla(${hue},60%,50%,0.08)`); halo.addColorStop(1, "transparent");
  g.fillStyle = halo; g.fillRect(0, 0, N, N);
  // spiral arms made of thousands of tiny stars
  for (let i = 0; i < 9000; i++) {
    const t = Math.pow(rnd(), 0.7);
    const arm = Math.floor(rnd() * arms);
    const ang = t * 7 + (arm / arms) * Math.PI * 2 + gauss() * 0.35;
    const r = t * N * 0.46 + gauss() * 10;
    const x = N / 2 + Math.cos(ang) * r, y = N / 2 + Math.sin(ang) * r;
    const l = 60 + rnd() * 35, sz = rnd() < 0.05 ? 2.2 : 1.1;
    g.fillStyle = `hsla(${t < 0.25 ? 40 : hue + gauss() * 40},80%,${l}%,${0.25 + (1 - t) * 0.4})`;
    g.fillRect(x, y, sz, sz);
  }
  // bright core
  const core = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * 0.12);
  core.addColorStop(0, "rgba(255,245,225,1)"); core.addColorStop(0.4, "rgba(255,210,150,.5)"); core.addColorStop(1, "transparent");
  g.fillStyle = core; g.fillRect(0, 0, N, N);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const GALAXY_SPOTS: { dir: [number, number, number]; size: number; hue: number; arms: number; tilt: number }[] = [
  { dir: [-0.75, -0.35, -0.55], size: 120, hue: 220, arms: 2, tilt: 1.1 },
  { dir: [0.8, -0.45, -0.4], size: 80, hue: 300, arms: 3, tilt: 0.6 },
  { dir: [0.2, -0.7, -0.68], size: 60, hue: 190, arms: 2, tilt: 1.3 },
  { dir: [-0.5, 0.55, 0.65], size: 110, hue: 260, arms: 2, tilt: 0.9 },
  { dir: [0.65, 0.3, 0.7], size: 70, hue: 30, arms: 3, tilt: 0.4 },
  { dir: [-0.9, 0.1, 0.4], size: 55, hue: 330, arms: 2, tilt: 1.2 },
];

export function Galaxies() {
  const items = useMemo(
    () =>
      GALAXY_SPOTS.map((g, i) => {
        const pos = new THREE.Vector3(...g.dir).normalize().multiplyScalar(720);
        const obj = new THREE.Object3D();
        obj.position.copy(pos);
        obj.lookAt(0, 0, 0);
        obj.rotateX(g.tilt); obj.rotateZ(i * 1.7);
        return { pos, quat: obj.quaternion.clone(), size: g.size, tex: galaxyTexture(g.hue, g.arms, 1000 + i * 77) };
      }),
    []
  );
  const refs = useRef<THREE.Mesh[]>([]);
  useFrame((_, dt) => refs.current.forEach((m, i) => m && m.rotateZ(dt * 0.004 * (i % 2 ? 1 : -1)))); // imperceptibly slow spin
  return (
    <>
      {items.map((g, i) => (
        <mesh key={i} position={g.pos} quaternion={g.quat} ref={(m) => { if (m) refs.current[i] = m; }}>
          <planeGeometry args={[g.size, g.size]} />
          <meshBasicMaterial map={g.tex} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/* ----------------------------------------------------------- SPACE DUST */
/** Faint particles around the system that drift past the camera, so flights feel like moving through space. */
export function SpaceDust({ count = 1400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 8 + Math.random() * 90, a = Math.random() * Math.PI * 2;
      pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 40, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.006; });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.12} color="#b8c4ff" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

/* ---------------------------------------------------------------- COMET */
/** Every ~25s a comet with a glowing tail arcs slowly across the far sky. */
export function Comet() {
  const group = useRef<THREE.Group>(null!);
  const { tailGeo, tailMat, head } = useMemo(() => {
    const SEG = 60;
    const tailGeo = new THREE.BufferGeometry();
    tailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SEG * 3), 3));
    const col = new Float32Array(SEG * 3);
    for (let i = 0; i < SEG; i++) { const f = 1 - i / SEG; col.set([0.7 * f, 0.9 * f, 1.0 * f], i * 3); }
    tailGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const tailMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!, grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.3, "rgba(170,220,255,.6)"); grd.addColorStop(1, "transparent");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const head = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    return { tailGeo, tailMat, head };
  }, []);
  const state = useRef({ t: -8, a: new THREE.Vector3(), b: new THREE.Vector3(), mid: new THREE.Vector3() });
  const sprite = useRef<THREE.Sprite>(null!);

  useFrame((_, dt) => {
    const s = state.current;
    s.t += dt;
    const DUR = 14, PERIOD = 26;
    if (s.t > PERIOD || s.t < -7.9) {
      // new random path on the sky sphere
      s.t = 0;
      const u = new THREE.Vector3().randomDirection();
      s.a.copy(u).multiplyScalar(500);
      s.b.copy(u).applyAxisAngle(new THREE.Vector3().randomDirection(), 0.9).multiplyScalar(500);
      s.mid.copy(s.a).add(s.b).multiplyScalar(0.5).setLength(470);
    }
    const p = s.t / DUR;
    group.current.visible = p >= 0 && p <= 1;
    if (!group.current.visible) return;
    const at = (k: number, out: THREE.Vector3) => {
      const q = THREE.MathUtils.clamp(k, 0, 1);
      return out.copy(s.a).multiplyScalar((1 - q) * (1 - q)).addScaledVector(s.mid, 2 * q * (1 - q)).addScaledVector(s.b, q * q);
    };
    const fade = Math.sin(Math.PI * p);
    const arr = tailGeo.attributes.position.array as Float32Array, tmp = new THREE.Vector3();
    for (let i = 0; i < 60; i++) { at(p - i * 0.004, tmp); arr.set([tmp.x, tmp.y, tmp.z], i * 3); }
    tailGeo.attributes.position.needsUpdate = true;
    tailMat.opacity = fade;
    at(p, tmp); sprite.current.position.copy(tmp);
    head.opacity = fade;
  });

  return (
    <group ref={group} visible={false}>
      <line>
        <primitive object={tailGeo} attach="geometry" />
        <primitive object={tailMat} attach="material" />
      </line>
      <sprite ref={sprite} material={head} scale={[9, 9, 1]} />
    </group>
  );
}

/* -------------------------------------------------------------- NEBULA */
/**
 * The nebula + Milky Way shader is expensive (many noise octaves per pixel), so it is rendered
 * ONCE into a cube map at start-up. Every frame afterwards just samples that texture, which is
 * as cheap as a photo skybox. Only the section tint is applied live.
 */
const skyDisplay = {
  vertex: /* glsl */ `
    varying vec3 vDir;
    void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragment: /* glsl */ `
    uniform samplerCube uSky; uniform vec3 uTint; uniform float uBright;
    varying vec3 vDir;
    void main(){
      vec3 c = textureCube(uSky, normalize(vDir)).rgb;
      float l = dot(c, vec3(0.3, 0.5, 0.2));
      gl_FragColor = vec4((c + uTint * l * 0.25) * uBright, 1.0);
    }`,
};

export function Nebula({ resolution = 1024 }: { resolution?: number }) {
  const { gl } = useThree();
  const baked = useRef(false);
  const { cubeCam, bakeScene, uniforms } = useMemo(() => {
    const rt = new THREE.WebGLCubeRenderTarget(resolution, { generateMipmaps: false });
    const cubeCam = new THREE.CubeCamera(1, 2000, rt);
    const bakeScene = new THREE.Scene();
    bakeScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(900, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: nebulaShader.vertex, fragmentShader: nebulaShader.fragment, side: THREE.BackSide, depthWrite: false,
        uniforms: { uTint: { value: new THREE.Color("#6a4cff") }, uTime: { value: 0 } },
      })
    ));
    return { cubeCam, bakeScene, uniforms: { uSky: { value: rt.texture }, uTint: { value: new THREE.Color("#6a4cff") }, uBright: { value: 0.5 } } }; // sky stays a backdrop, never competes with the planets
  }, [resolution]);

  useFrame((_, dt) => {
    if (!baked.current) { cubeCam.update(gl, bakeScene); baked.current = true; }
    uniforms.uTint.value.lerp(sceneState.tint, 1 - Math.exp(-dt * 1.5)); // smooth colour drift between sections
  });
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[900, 48, 48]} />
      <shaderMaterial vertexShader={skyDisplay.vertex} fragmentShader={skyDisplay.fragment} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

/* ------------------------------------------------- HYPERSPACE STREAKS */
export function Warp({ count = 600 }) {
  const { camera } = useThree();
  const group = useRef<THREE.Group>(null!);
  const { geometry, material, seeds } = useMemo(() => {
    const seeds = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 30;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: -2 - Math.random() * 140, sp: 0.6 + Math.random() * 0.8 };
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    const material = new THREE.LineBasicMaterial({ color: "#dfe8ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    return { geometry: g, material, seeds };
  }, [count]);

  useFrame((_, dt) => {
    const w = sceneState.warp;
    group.current.visible = w > 0.02;
    if (!group.current.visible) return;
    group.current.position.copy(camera.position);
    group.current.quaternion.copy(camera.quaternion);
    material.opacity = Math.min(0.85, w * 1.1);
    const arr = geometry.attributes.position.array as Float32Array;
    const len = 1 + w * 26;
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      s.z += dt * (40 + w * 260) * s.sp;
      if (s.z > -1) s.z -= 140;
      arr.set([s.x, s.y, s.z, s.x, s.y, s.z - len * s.sp], i * 6);
    }
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
