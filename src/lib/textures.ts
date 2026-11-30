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

/** Which yarn is on top at thread crossing (i, j) for each weave. */
function warpUp(weave: Weave, i: number, j: number) {
  switch (weave) {
    case "linen":
      return (i + j) % 2 === 0;
    case "twill":
      return (((i + j) % 4) + 4) % 4 < 2;
    case "basket":
      return (Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0;
    case "herringbone": {
      const band = Math.floor(i / 8) % 2;
      const s = band ? i + j : i - j;
      return ((s % 4) + 4) % 4 < 2;
    }
    default:
      return (i + j) % 2 === 0;
  }
}

/**
 * Woven yarn at pixel (px, py): height 0..1 and a per-yarn tone multiplier.
 * Yarns are slightly irregular (slub, width wobble) and each carries its own
 * dye variation, which is what makes real upholstery read as "heathered".
 */
function weaveSample(weave: Weave, px: number, py: number, cell: number, size: number, seed: number) {
  const n = Math.round(size / cell); // threads across the tile (keeps it tileable)
  const c = size / n;
  const i = Math.floor(px / c);
  const j = Math.floor(py / c);
  const fx = (px - i * c) / c;
  const fy = (py - j * c) / c;
  const up = warpUp(weave, i, j);
  const across = up ? fx : fy;
  const along = up ? fy : fx;
  const yarn = up ? i : j; // index of the yarn on top
  const pos = (up ? py : px) / size; // position along that yarn, 0..1
  // width wobble and slub along the yarn
  const slub = fbm(pos, (yarn % n) / n, 6, 2, seed + (up ? 3 : 7));
  const width = 0.78 + 0.22 * slub;
  const x = (across - 0.5) / (0.5 * width);
  const profile = Math.abs(x) >= 1 ? 0 : Math.sqrt(1 - x * x);
  const dip = 0.72 + 0.28 * Math.sin(Math.PI * along);
  // twist: fine diagonal fibre lines on the yarn surface
  const twist = 0.9 + 0.1 * Math.sin((along * 5 + across * 2.5) * Math.PI * 2);
  const h = Math.max(0, profile * dip);
  const tone = (0.92 + 0.16 * hash2(yarn % n, up ? 1 : 2, seed)) * (0.94 + 0.12 * slub) * twist;
  return { h, tone, gap: profile === 0 };
}

export function fabricTexture(f: Fabric, size = 512): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const [r, g, b] = hexToRgb(f.color);
  const seed = f.id.length * 131 + f.color.charCodeAt(2);
  const s = size / 512; // keep physical scale constant at any resolution

  if (f.weave === "boucle") {
    // Loops: many small overlapping curls, each lit from the top-left, wrapped so the tile repeats.
    cctx.fillStyle = `rgb(${clamp255(r * 0.82)},${clamp255(g * 0.82)},${clamp255(b * 0.82)})`;
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#505050";
    bctx.fillRect(0, 0, size, size);
    const rand = rng(seed);
    const n = Math.round(size * size * 0.034);
    for (let k = 0; k < n; k++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = (1.4 + rand() * 2.8) * s;
      const light = rand();
      const lw = (0.8 + rand() * 1.1) * s;
      const a0 = rand() * Math.PI * 2;
      const sweep = Math.PI * (1.3 + rand() * 0.7); // open curls, not perfect rings
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (cx < -10 * s || cy < -10 * s || cx > size + 10 * s || cy > size + 10 * s) continue;
          // shadow side
          const t0 = 0.7 + light * 0.25;
          cctx.strokeStyle = `rgb(${clamp255(r * t0)},${clamp255(g * t0)},${clamp255(b * t0 * 0.98)})`;
          cctx.lineWidth = lw * 1.25;
          cctx.beginPath();
          cctx.arc(cx + 0.5 * s, cy + 0.6 * s, rad, a0, a0 + sweep);
          cctx.stroke();
          // lit side
          const t = 0.88 + light * 0.3;
          cctx.strokeStyle = `rgb(${clamp255(r * t)},${clamp255(g * t)},${clamp255(b * t * 0.99)})`;
          cctx.lineWidth = lw;
          cctx.beginPath();
          cctx.arc(cx, cy, rad, a0, a0 + sweep);
          cctx.stroke();
          const gv = Math.round(120 + light * 135);
          bctx.strokeStyle = `rgb(${gv},${gv},${gv})`;
          bctx.lineWidth = lw * 1.1;
          bctx.beginPath();
          bctx.arc(cx, cy, rad, a0, a0 + sweep);
          bctx.stroke();
        }
      }
    }
    // gentle large-scale tonal variation and fibre noise
    const id = cctx.getImageData(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const o = (y * size + x) * 4;
        const n2 = 0.95 + 0.1 * fbm(x / size, y / size, 3, 3, seed) + (hash2(x, y, seed) - 0.5) * 0.04;
        id.data[o] = clamp255(id.data[o] * n2);
        id.data[o + 1] = clamp255(id.data[o + 1] * n2);
        id.data[o + 2] = clamp255(id.data[o + 2] * n2);
      }
    }
    cctx.putImageData(id, 0, 0);
    return { color, bump };
  }

  const cell = (f.weave === "basket" ? 7 : f.weave === "linen" ? 5.5 : 6) * s;
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const w = weaveSample(f.weave, x, y, cell, size, seed);
      const cloud = 0.975 + 0.05 * fbm(x / size, y / size, 4, 3, seed);
      const fuzz = (hash2(x, y, seed) - 0.5) * 0.07;
      // gaps between yarns read as shadow, crowns catch light
      const k = (w.gap ? 0.5 : (0.62 + 0.45 * w.h) * w.tone) * cloud + fuzz;
      const o = (y * size + x) * 4;
      cimg.data[o] = clamp255(r * k);
      cimg.data[o + 1] = clamp255(g * k);
      cimg.data[o + 2] = clamp255(b * k);
      cimg.data[o + 3] = 255;
      const bv = clamp255(30 + 225 * w.h + fuzz * 200);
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

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Species character: ring count across the tile, pore style, streaks, flecks. */
const WOOD_CHAR: Record<string, { rings: number; pores: number; poreTone: number; streak: number; fleck: number; hue: [number, number, number]; late: number; desat: number }> = {
  oak: { rings: 30, pores: 0.7, poreTone: -1, streak: 0.06, fleck: 0.35, hue: [0.98, 0.98, 0.97], late: 0.42, desat: 0.18 },
  smoked: { rings: 28, pores: 0.6, poreTone: -1, streak: 0.08, fleck: 0.25, hue: [1.0, 0.98, 0.96], late: 0.45, desat: 0.12 },
  walnut: { rings: 20, pores: 0.4, poreTone: -1, streak: 0.35, fleck: 0, hue: [1.0, 0.97, 1.0], late: 0.55, desat: 0 },
  ash: { rings: 22, pores: 0.7, poreTone: 1, streak: 0.04, fleck: 0, hue: [1, 1, 1], late: 0.5, desat: 0 },
};

/**
 * Straight-grained timber. Grain runs along u. Each growth ring is drawn as a
 * gradual earlywood→latewood band with a sharp boundary (not symmetric
 * stripes or contour rings), ring spacing drifts across the board, the tile is
 * split into boards with their own tone, and species add pores, mineral
 * streaks (walnut) or ray flecks (oak).
 */
export function woodTexture(w: Wood, size = 512, seed = 11): TexturePair {
  const color = makeCanvas(size);
  const bump = makeCanvas(size);
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const base = hexToRgb(w.color);
  const grain = hexToRgb(w.grain);
  const ch = WOOD_CHAR[w.id] ?? WOOD_CHAR.oak;
  const cimg = cctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  const boards = 3;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const board = Math.floor(v * boards);
      const bseed = seed + board * 31;
      // slow drift of the ring lines along the grain (straight-sawn, gently wavy)
      const warp = (aniso(u, v, 2, 3, bseed) - 0.5) * 1.4 + (aniso(u, v, 5, 6, bseed + 3) - 0.5) * 0.35;
      // ring density varies across the board
      const dens = 0.8 + 0.4 * aniso(0, v, 1, 5, bseed + 5);
      const phase = v * ch.rings * dens + warp;
      const f = phase - Math.floor(phase);
      const ringId = Math.floor(phase);
      // earlywood light → latewood dark, sharp return at the boundary
      const late = smooth(0.45, 0.92, f) * (1 - smooth(0.95, 1, f)) * (0.7 + 0.5 * hash2(ringId, board, bseed));
      const fibre = aniso(u, v, 8, 220, bseed + 9);
      // pores: short dark dashes along the grain, denser in earlywood (ring-porous oak/ash)
      const poreN = aniso(u, v, 150, 900, bseed + 13);
      const pore = poreN > 1 - ch.pores * 0.22 * (1.4 - late) ? 1 : 0;
      const tone = (aniso(u, v, 1, 3, bseed + 21) - 0.5) * 0.25 + (hash2(board, 1, seed) - 0.5) * 0.12;
      const streak = ch.streak * smooth(0.55, 0.85, aniso(u, v, 2, 9, bseed + 41));
      // oak ray flecks: tiny lighter lenses across the grain
      const fleck = ch.fleck > 0 && aniso(u, v, 60, 40, bseed + 55) > 0.9 ? ch.fleck : 0;
      let t = late * ch.late + (fibre - 0.5) * 0.26 + tone + streak + 0.1 - fleck * 0.4;
      if (ch.poreTone < 0) t += pore * 0.28;
      t = Math.min(1.15, Math.max(-0.2, t));
      const o = (y * size + x) * 4;
      const rgb = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        let c = base[k] + (grain[k] - base[k]) * t;
        if (ch.poreTone > 0 && pore) c = c * 0.75 + 70 * 0.25; // ebonised: open pores read greyer
        rgb[k] = c * ch.hue[k];
      }
      const lum = rgb[0] * 0.3 + rgb[1] * 0.55 + rgb[2] * 0.15;
      for (let k = 0; k < 3; k++) cimg.data[o + k] = clamp255(rgb[k] + (lum - rgb[k]) * ch.desat);
      cimg.data[o + 3] = 255;
      const bv = clamp255(185 - late * 45 - pore * 95 - (fibre - 0.5) * 50 + fleck * 30);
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
      // oat: undyed wool with fine pick-and-pick bands and soft abrash (natural yarn-lot variation)
      if (p.id === "oat" && dEdge > bw && (Math.floor((y / h) * 140) % 7 === 0 || hash2(x >> 1, Math.floor((y / h) * 280), 6) > 0.86)) rgb = accent;
      const row = Math.sin((y / 2.2) * Math.PI) * 0.5 + 0.5;
      const knot = Math.sin((x / 2.2 + (Math.floor(y / 2.2) % 2) * 0.5) * Math.PI) * 0.5 + 0.5;
      const hgt = row * 0.6 + knot * 0.4;
      const abrash = p.id === "oat" ? (fbm(0.5, y / h, 3, 2, 12) - 0.5) * 0.08 : 0;
      const tone = 0.9 + 0.12 * fbm(x / w, y / h, 5, 3, 8) + (hash2(x, y, 3) - 0.5) * 0.05 + abrash;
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
