import * as THREE from "three";

/* Procedural planet textures, painted once on a 2D canvas (no image downloads). */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// smooth 1D value noise for band turbulence
function noise1(seed: number) {
  const r = rng(seed), vals = Array.from({ length: 256 }, r);
  return (x: number) => {
    const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
    return vals[i & 255] * (1 - t) + vals[(i + 1) & 255] * t;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Gas-giant style horizontal bands with turbulence. */
export function bandTexture(palette: string[], seed: number, turbulence = 0.06) {
  const [c, g] = canvas(1024, 512);
  const cols = palette.map(hex), n = noise1(seed), n2 = noise1(seed + 7);
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    const k = (n(v * 18) * 0.7 + n2(v * 55) * 0.3) * (cols.length - 1);
    const i = Math.min(cols.length - 2, Math.floor(k));
    const [r, gg, b] = mix(cols[i], cols[i + 1], k - i);
    g.fillStyle = `rgb(${r},${gg},${b})`;
    g.fillRect(0, y, 1024, 1);
  }
  // swirl streaks
  const r = rng(seed + 3);
  for (let s = 0; s < 260; s++) {
    const y = r() * 512, x = r() * 1024, w = 40 + r() * 220;
    g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + r() * turbulence})`;
    g.beginPath(); g.ellipse(x, y, w, 1.5 + r() * 4, 0, 0, Math.PI * 2); g.fill();
  }
  return toTexture(c);
}

/** Rocky planet with blotches and craters. */
export function rockyTexture(base: string, dark: string, light: string, seed: number) {
  const [c, g] = canvas(1024, 512);
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  const r = rng(seed);
  for (let i = 0; i < 900; i++) {
    const x = r() * 1024, y = r() * 512, s = 4 + r() * 60;
    g.fillStyle = r() > 0.55 ? dark : light;
    g.globalAlpha = 0.05 + r() * 0.12;
    g.beginPath(); g.ellipse(x, y, s * 1.6, s, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 120; i++) {
    const x = r() * 1024, y = r() * 512, s = 2 + r() * 10;
    g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.stroke();
  }
  return toTexture(c);
}

/** Earth-like: oceans, continents, ice caps. */
export function earthTexture(seed: number) {
  const [c, g] = canvas(1024, 512);
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#0b3d6e"); grd.addColorStop(0.5, "#1667a8"); grd.addColorStop(1, "#0b3d6e");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
  const r = rng(seed);
  for (let k = 0; k < 9; k++) {
    const cx = r() * 1024, cy = 90 + r() * 330, size = 50 + r() * 110;
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = r() * size;
      g.fillStyle = ["#2f8f4e", "#3d9a56", "#6f8f3a", "#a08a55"][Math.floor(r() * 4)];
      g.beginPath(); g.ellipse(cx + Math.cos(a) * d * 1.5, cy + Math.sin(a) * d * 0.7, 10 + r() * 34, 8 + r() * 22, r() * 3, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = "#eef6ff"; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 490, 1024, 22);
  return toTexture(c);
}

/** Transparent cloud layer. */
export function cloudTexture(seed: number) {
  const [c, g] = canvas(1024, 512);
  const r = rng(seed);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.12})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 90, 4 + r() * 14, r() * 0.6 - 0.3, 0, Math.PI * 2); g.fill();
  }
  return toTexture(c);
}

/** Radial strip for Saturn's rings (u = 0 inner edge → 1 outer edge). */
export function ringTexture(seed: number) {
  const [c, g] = canvas(1024, 4);
  const r = rng(seed);
  for (let x = 0; x < 1024; x++) {
    const u = x / 1024;
    const gap = u > 0.58 && u < 0.62 ? 0.1 : 1;
    const a = (0.35 + r() * 0.5) * gap * Math.sin(Math.PI * u) ** 0.4;
    const shade = 200 + Math.floor(r() * 50);
    g.fillStyle = `rgba(${shade},${shade - 30},${shade - 80},${a})`;
    g.fillRect(x, 0, 1, 4);
  }
  return toTexture(c);
}

/** Soft radial glow sprite. */
export function glowTexture(inner = "rgba(255,220,160,1)", outer = "rgba(255,120,20,0)") {
  const [c, g] = canvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner); grd.addColorStop(0.25, "rgba(255,170,70,.55)"); grd.addColorStop(1, outer);
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
