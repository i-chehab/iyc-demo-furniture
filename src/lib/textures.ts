/**
 * Procedural, deterministic texture generators (browser canvas).
 * The same functions texture the 3D models and draw the material close-ups,
 * so what you see in a swatch is what the 3D scene uses. No image files,
 * no third-party assets.
 */
import type { Fabric, RugPalette, Weave, Wood } from "./catalog";

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

function hash2(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Tileable value noise with period p (in lattice units). */
function vnoise(x: number, y: number, p: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const m = (v: number) => ((v % p) + p) % p;
  const a = hash2(m(xi), m(yi), seed);
  const b = hash2(m(xi + 1), m(yi), seed);
  const c = hash2(m(xi), m(yi + 1), seed);
  const d = hash2(m(xi + 1), m(yi + 1), seed);
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** fbm over a [0,1)² tile, tileable. */
export function fbm(u: number, v: number, base: number, oct: number, seed: number) {
  let sum = 0;
  let amp = 0.5;
  let f = base;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(u * f, v * f, f, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function makeCanvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export interface TexturePair {
  color: HTMLCanvasElement;
  bump: HTMLCanvasElement;
}

/* ---------------- Fabric ---------------- */

function weaveHeight(weave: Weave, px: number, py: number, cell: number, seed: number): number {
  const i = Math.floor(px / cell);
  const j = Math.floor(py / cell);
  const fx = (px % cell) / cell;
  const fy = (py % cell) / cell;
  let warpOnTop: boolean;
  switch (weave) {
    case "linen":
      warpOnTop = (i + j) % 2 === 0;
      break;
    case "twill":
      warpOnTop = ((i + j) % 4 + 4) % 4 < 2;
      break;
    case "basket":
      warpOnTop = (Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0;
      break;
    case "herringbone": {
      const band = Math.floor(i / 6) % 2;
      const s = band ? i + j : i - j;
      warpOnTop = ((s % 4) + 4) % 4 < 2;
      break;
    }
    default:
      warpOnTop = (i + j) % 2 === 0;
  }
  // thread cross-section profile
  const across = warpOnTop ? fx : fy;
  const along = warpOnTop ? fy : fx;
  const profile = Math.sin(Math.PI * across);
  const dip = 0.82 + 0.18 * Math.sin(Math.PI * along);
  const slub = 0.85 + 0.3 * hash2(warpOnTop ? i : j, 7, seed);
  return Math.max(0, profile * dip * slub);
}

export function fabricTexture(f: Fabric, size = 512): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const [r, g, b] = hexToRgb(f.color);
  const seed = f.id.length * 131 + f.color.charCodeAt(2);

  if (f.weave === "boucle") {
    // Loops: many small overlapping rings, wrapped so the tile repeats.
    cctx.fillStyle = f.color;
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#6a6a6a";
    bctx.fillRect(0, 0, size, size);
    const rand = rng(seed);
    const n = Math.round(size * size * 0.028);
    for (let k = 0; k < n; k++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 1.6 + rand() * 2.6;
      const light = rand();
      const lw = 0.9 + rand() * 1.1;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (cx < -8 || cy < -8 || cx > size + 8 || cy > size + 8) continue;
          const t = 0.78 + light * 0.36;
          cctx.strokeStyle = `rgb(${clamp255(r * t)},${clamp255(g * t)},${clamp255(b * t * 0.99)})`;
          cctx.lineWidth = lw;
          cctx.beginPath();
          cctx.arc(cx, cy, rad, 0, Math.PI * 2);
          cctx.stroke();
          const gv = Math.round(110 + light * 140);
          bctx.strokeStyle = `rgb(${gv},${gv},${gv})`;
          bctx.lineWidth = lw;
          bctx.beginPath();
          bctx.arc(cx, cy, rad, 0, Math.PI * 2);
          bctx.stroke();
        }
      }
    }
    // gentle large-scale tonal variation
    const id = cctx.getImageData(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const o = (y * size + x) * 4;
        const n2 = 0.95 + 0.1 * fbm(x / size, y / size, 3, 3, seed);
        id.data[o] = clamp255(id.data[o] * n2);
        id.data[o + 1] = clamp255(id.data[o + 1] * n2);
        id.data[o + 2] = clamp255(id.data[o + 2] * n2);
      }
    }
    cctx.putImageData(id, 0, 0);
    return { color, bump };
  }

  const cell = f.weave === "basket" ? 6 : f.weave === "linen" ? 5 : 6;
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = weaveHeight(f.weave, x, y, cell, seed);
      const tone = 0.93 + 0.12 * fbm(x / size, y / size, 4, 3, seed);
      const grainy = (hash2(x, y, seed) - 0.5) * 0.06;
      const k = (0.68 + 0.42 * h) * tone + grainy;
      const o = (y * size + x) * 4;
      cimg.data[o] = clamp255(r * k);
      cimg.data[o + 1] = clamp255(g * k);
      cimg.data[o + 2] = clamp255(b * k);
      cimg.data[o + 3] = 255;
      const bv = clamp255(255 * h);
      bimg.data[o] = bv;
      bimg.data[o + 1] = bv;
      bimg.data[o + 2] = bv;
      bimg.data[o + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

/* ---------------- Wood ---------------- */

/** Anisotropic tileable value noise: separate lattice periods along u and v. */
function aniso(u: number, v: number, fu: number, fv: number, seed: number) {
  const x = u * fu;
  const y = v * fv;
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const mx = (q: number) => ((q % fu) + fu) % fu;
  const my = (q: number) => ((q % fv) + fv) % fv;
  const a = hash2(mx(xi), my(yi), seed);
  const b = hash2(mx(xi + 1), my(yi), seed);
  const c = hash2(mx(xi), my(yi + 1), seed);
  const d = hash2(mx(xi + 1), my(yi + 1), seed);
  const uu = xf * xf * (3 - 2 * xf);
  const vv = yf * yf * (3 - 2 * yf);
  return a + (b - a) * uu + (c - a) * vv + (a - b - c + d) * uu * vv;
}

export function woodTexture(w: Wood, size = 512, seed = 11): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const base = hexToRgb(w.color);
  const grain = hexToRgb(w.grain);
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      // grain runs along u; gentle, long waves give a straight-sawn figure
      const warp = aniso(u, v, 2, 3, seed) * 0.9 + aniso(u, v, 5, 7, seed + 3) * 0.25;
      const ring = (v * 18 + warp * 1.6) % 1;
      const late = Math.pow(Math.abs(Math.sin(ring * Math.PI)), 14);
      // fine fibres and pores stretched along the grain
      const fibre = aniso(u, v, 6, 160, seed + 9);
      const pore = aniso(u, v, 48, 256, seed + 13) > 0.82 ? 1 : 0;
      const tone = aniso(u, v, 1, 4, seed + 21);
      const t = Math.min(1, late * 0.55 + (fibre - 0.5) * 0.28 + pore * 0.22 + (tone - 0.5) * 0.2 + 0.12);
      const o = (y * size + x) * 4;
      for (let k = 0; k < 3; k++) cimg.data[o + k] = clamp255(base[k] + (grain[k] - base[k]) * Math.max(0, t));
      cimg.data[o + 3] = 255;
      const bv = clamp255(190 - late * 60 - pore * 70 - fibre * 30);
      bimg.data[o] = bimg.data[o + 1] = bimg.data[o + 2] = bv;
      bimg.data[o + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

/* ---------------- Plaster ---------------- */

export function plasterTexture(hex: string, size = 512): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const [r, g, b] = hexToRgb(hex);
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const cloud = fbm(u, v, 3, 5, 3);
      const trowel = fbm(u + fbm(u, v, 2, 2, 8) * 0.3, v * 0.6, 8, 3, 4);
      const k = 0.93 + cloud * 0.1 + (trowel - 0.5) * 0.05 + (hash2(x, y, 2) - 0.5) * 0.02;
      const o = (y * size + x) * 4;
      cimg.data[o] = clamp255(r * k);
      cimg.data[o + 1] = clamp255(g * k);
      cimg.data[o + 2] = clamp255(b * k * 0.995);
      cimg.data[o + 3] = 255;
      const bv = clamp255(128 + (trowel - 0.5) * 120 + (cloud - 0.5) * 60);
      bimg.data[o] = bimg.data[o + 1] = bimg.data[o + 2] = bv;
      bimg.data[o + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

/* ---------------- Floors (tile = 2 m × 2 m) ---------------- */

export function floorTexture(kind: "oak-plank" | "terrazzo" | "limestone", size = 1024): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  const put = (o: number, rgb: [number, number, number], k: number, bv: number) => {
    cimg.data[o] = clamp255(rgb[0] * k);
    cimg.data[o + 1] = clamp255(rgb[1] * k);
    cimg.data[o + 2] = clamp255(rgb[2] * k);
    cimg.data[o + 3] = 255;
    bimg.data[o] = bimg.data[o + 1] = bimg.data[o + 2] = clamp255(bv);
    bimg.data[o + 3] = 255;
  };

  if (kind === "oak-plank") {
    const planksAcross = 10; // 20 cm boards on a 2 m tile
    const pw = size / planksAcross;
    const base: [number, number, number] = [196, 168, 134];
    const dark: [number, number, number] = [150, 118, 86];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const col = Math.floor(x / pw);
        const jointOffset = hash2(col, 1, 4) * size; // staggered end joints
        const yy = (y + jointOffset) % size;
        const row = Math.floor(yy / (size / 2));
        const id = col * 3 + row;
        const tone = 0.9 + hash2(id, 3, 9) * 0.18;
        const u = (x % pw) / pw;
        const v = yy / size;
        const warp = fbm(u * 0.2 + id * 0.13, v, 3, 3, id) * 2.2;
        const ring = (u * 7 + warp * 2) % 1;
        const late = Math.pow(Math.abs(Math.sin(ring * Math.PI)), 5) * 0.55;
        const edgeX = Math.min(x % pw, pw - (x % pw));
        const edgeY = Math.min(yy % (size / 2), size / 2 - (yy % (size / 2)));
        const seam = edgeX < 1.2 || edgeY < 1.2 ? 0.55 : 1;
        const rgb: [number, number, number] = [
          base[0] + (dark[0] - base[0]) * late,
          base[1] + (dark[1] - base[1]) * late,
          base[2] + (dark[2] - base[2]) * late,
        ];
        put((y * size + x) * 4, rgb, tone * seam, seam < 1 ? 40 : 170 - late * 80);
      }
    }
  } else if (kind === "terrazzo") {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = fbm(x / size, y / size, 4, 4, 21);
        put((y * size + x) * 4, [226, 220, 210], 0.96 + c * 0.06, 150);
      }
    }
    cctx.putImageData(cimg, 0, 0);
    bctx.putImageData(bimg, 0, 0);
    const rand = rng(77);
    const chips = ["#b9ab98", "#8f8476", "#d9c6a8", "#6e6a64", "#c79f84", "#efe9df"];
    for (let k = 0; k < 2600; k++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 1.5 + Math.pow(rand(), 2.2) * 9;
      const col = chips[Math.floor(rand() * chips.length)];
      const pts = 5 + Math.floor(rand() * 3);
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (cx < -12 || cy < -12 || cx > size + 12 || cy > size + 12) continue;
          cctx.fillStyle = col;
          bctx.fillStyle = "#b0b0b0";
          for (const ctx of [cctx, bctx]) {
            ctx.beginPath();
            for (let p = 0; p < pts; p++) {
              const a = (p / pts) * Math.PI * 2;
              const rr = rad * (0.6 + hash2(k, p, 5) * 0.6);
              const px = cx + Math.cos(a) * rr;
              const py = cy + Math.sin(a) * rr;
              if (p === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }
    return { color, bump };
  } else {
    // limestone flags, 50 cm on a 2 m tile, running bond
    const tile = size / 4;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const row = Math.floor(y / tile);
        const xx = (x + (row % 2) * (tile / 2)) % size;
        const col = Math.floor(xx / tile);
        const id = row * 7 + col;
        const tone = 0.93 + hash2(id, 2, 3) * 0.08;
        const c = fbm(x / size, y / size, 6, 5, 31 + (id % 5));
        const fossil = hash2(x >> 1, y >> 1, 12) > 0.997 ? 0.82 : 1;
        const ex = Math.min(xx % tile, tile - (xx % tile));
        const ey = Math.min(y % tile, tile - (y % tile));
        const seam = ex < 1.5 || ey < 1.5 ? 0.7 : 1;
        put((y * size + x) * 4, [214, 202, 182], tone * (0.94 + c * 0.1) * seam * fossil, seam < 1 ? 60 : 140 + c * 40);
      }
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

/* ---------------- Rug (whole rug, not tiled) ---------------- */

export function rugTexture(p: RugPalette, w = 1024, h = 700): TexturePair {
  const color = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const field = hexToRgb(p.field);
  const border = hexToRgb(p.border);
  const accent = hexToRgb(p.accent);
  const cimg = cctx.createImageData(w, h);
  const bimg = bctx.createImageData(w, h);
  const bw = Math.round(h * 0.07);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dEdge = Math.min(x, y, w - 1 - x, h - 1 - y);
      let rgb = field;
      if (dEdge < bw * 0.18) rgb = field;
      else if (dEdge < bw * 0.42) rgb = border;
      else if (dEdge > bw * 0.62 && dEdge < bw * 0.7) rgb = border;
      if (p.id === "sage" && dEdge > bw && Math.floor((x / w) * 18) % 3 === 0) rgb = accent;
      if (p.id === "rust" && dEdge > bw && (Math.abs(y - h / 2) < 2 || Math.abs(y - h * 0.3) < 1 || Math.abs(y - h * 0.7) < 1)) rgb = border;
      if (p.id === "oat" && dEdge > bw && Math.floor(y / 3) % 2 === 0 && fbm(x / w, y / h, 8, 2, 4) > 0.62) rgb = accent;
      const row = Math.sin((y / 2.2) * Math.PI) * 0.5 + 0.5;
      const knot = Math.sin((x / 2.2 + (Math.floor(y / 2.2) % 2) * 0.5) * Math.PI) * 0.5 + 0.5;
      const hgt = row * 0.6 + knot * 0.4;
      const tone = 0.9 + 0.12 * fbm(x / w, y / h, 5, 3, 8) + (hash2(x, y, 3) - 0.5) * 0.05;
      const k = (0.82 + 0.22 * hgt) * tone;
      const o = (y * w + x) * 4;
      cimg.data[o] = clamp255(rgb[0] * k);
      cimg.data[o + 1] = clamp255(rgb[1] * k);
      cimg.data[o + 2] = clamp255(rgb[2] * k);
      cimg.data[o + 3] = 255;
      const bv = clamp255(hgt * 220);
      bimg.data[o] = bimg.data[o + 1] = bimg.data[o + 2] = bv;
      bimg.data[o + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

/* ---------------- Contact shadow ---------------- */

export function contactShadowCanvas(size = 128) {
  const c = makeCanvas(size);
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0,0,0,0.62)");
  g.addColorStop(0.55, "rgba(0,0,0,0.38)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/** Linen-look lampshade (light, slightly translucent weave). */
export function shadeTexture(size = 256): HTMLCanvasElement {
  return fabricTexture({ id: "chalk", color: "#efe6d6", weave: "linen", name: { en: "", ar: "" }, note: { en: "", ar: "" }, code: "" }, size).color;
}
