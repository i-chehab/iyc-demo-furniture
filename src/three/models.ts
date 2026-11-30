import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CHAISE_DEPTH, SOFA_ARM_W, SOFA_DEPTH, SOFA_SEAT_W, footprint, type ItemId, type LayoutId } from "@/lib/catalog";

/** All modelling is in centimetres and converted to metres here. */
const M = 0.01;

export interface Mats {
  fabric: THREE.MeshPhysicalMaterial;
  welt: THREE.MeshPhysicalMaterial;
  wood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  ceramic: THREE.MeshStandardMaterial;
  paperA: THREE.MeshStandardMaterial;
  paperB: THREE.MeshStandardMaterial;
  rug: THREE.MeshStandardMaterial;
  shade: THREE.MeshStandardMaterial;
  bulb: THREE.MeshBasicMaterial;
  contact: THREE.MeshBasicMaterial;
  select: THREE.MeshBasicMaterial;
}

/**
 * Box-projected UVs in metres / tile so a shared texture keeps the same scale
 * on every part regardless of its size. `vertical` turns grain upright on
 * side faces (legs, frames).
 */
export function boxUV(g: THREE.BufferGeometry, tile: number, vertical = false) {
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    let u: number;
    let v: number;
    if (ay >= ax && ay >= az) {
      u = x;
      v = z;
    } else if (ax >= az) {
      u = vertical ? y : z;
      v = vertical ? z : y;
    } else {
      u = vertical ? y : x;
      v = vertical ? x : y;
    }
    uv[i * 2] = u / tile;
    uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export const FABRIC_TILE = 0.16;
export const WOOD_TILE = 0.7;

function mesh(g: THREE.BufferGeometry, m: THREE.Material, cast = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
}

/** Rounded box from its bottom-centre, cm in, metres out. */
function rbox(w: number, h: number, d: number, r: number, mat: THREE.Material, tile: number, vertical = false) {
  const seg = r > 2 ? 4 : 2;
  const g = new RoundedBoxGeometry(w * M, h * M, d * M, seg, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01) * M);
  boxUV(g, tile, vertical);
  return mesh(g, mat);
}

function at(o: THREE.Object3D, x: number, yBottom: number, z: number, h: number) {
  o.position.set(x * M, (yBottom + h / 2) * M, z * M);
  return o;
}

function contactShadow(mats: Mats, w: number, d: number, x = 0, z = 0, strength = 1) {
  const g = new THREE.PlaneGeometry(w * M, d * M);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, strength === 1 ? mats.contact : mats.contact.clone());
  if (strength !== 1) (m.material as THREE.MeshBasicMaterial).opacity *= strength;
  m.position.set(x * M, 0.014, z * M);
  m.renderOrder = 2;
  m.userData.decal = true;
  return m;
}

/** Position a bottom-origin group (cm). */
function place(o: THREE.Object3D, x: number, yBottom: number, z: number) {
  o.position.set(x * M, yBottom * M, z * M);
  return o;
}

/* ------------------------- Upholstery geometry ------------------------- */

const smoothNoise = (x: number, y: number, z: number, seed: number) =>
  Math.sin(x * 0.21 + seed) * Math.sin(y * 0.17 + seed * 1.7) * Math.cos(z * 0.19 - seed * 0.6) +
  0.5 * Math.sin(x * 0.47 - seed * 2.1) * Math.cos(z * 0.43 + y * 0.3 + seed);

const bell = (x: number) => {
  const k = 1 - x * x;
  return k * k;
};

export interface SoftOpts {
  /** axis of the two crowned faces: 0 = x, 1 = y (seat), 2 = z (back) */
  axis?: 0 | 1 | 2;
  crown?: number;
  bulge?: number;
  wobble?: number;
  seed?: number;
  tile?: number;
  /** cm per interior grid segment */
  density?: number;
}

/**
 * Upholstered block (cm in, metres out), centred on the origin.
 * A rounded box built from a dense, non-uniform grid so its flat faces can be
 * shaped: the faces normal to `axis` get a soft crown that is C1-continuous
 * with the rounded edge (so the seam line stays put), the side faces bulge a
 * little, and a low-amplitude wobble breaks the CAD-perfect surface. Normals
 * come from finite differences of the same surface function, so the rounded
 * seams between grid faces stay smooth.
 */
export function softBoxGeometry(w: number, h: number, d: number, r: number, opts: SoftOpts = {}) {
  const axis = opts.axis ?? 1;
  const crown = opts.crown ?? 1.5;
  const bulge = opts.bulge ?? 0.6;
  const wobble = opts.wobble ?? 0.25;
  const seed = opts.seed ?? 1;
  const tile = opts.tile ?? FABRIC_TILE;
  const density = opts.density ?? (DETAIL > 1 ? 6 : 8);
  const half = [w / 2, h / 2, d / 2];
  const rr = Math.max(0.2, Math.min(r, half[0] - 0.05, half[1] - 0.05, half[2] - 0.05));
  const core = half.map((v) => v - rr);
  const K = 3; // grid segments in each rounded band
  const segs = core.map((c) => 2 * K + Math.max(2, Math.round((2 * c) / density)));
  const e = segs.map((n) => (2 * K) / n);
  const ab = (axis + 1) % 3;
  const ac = (axis + 2) % 3;

  const tmp = [0, 0, 0];
  const cc = [0, 0, 0];
  const t = [0, 0, 0];
  /** q on the [-1, 1]³ cube surface → point on the upholstered surface (cm) */
  const S = (q: number[], out: number[]) => {
    for (let a = 0; a < 3; a++) {
      const aq = Math.abs(q[a]);
      const s = q[a] < 0 ? -1 : 1;
      tmp[a] = aq <= 1 - e[a] ? (q[a] / (1 - e[a])) * core[a] : s * (core[a] + ((aq - (1 - e[a])) / e[a]) * rr);
      cc[a] = Math.min(core[a], Math.max(-core[a], tmp[a]));
      t[a] = core[a] > 0.01 ? cc[a] / core[a] : 0;
    }
    const dx = tmp[0] - cc[0];
    const dy = tmp[1] - cc[1];
    const dz = tmp[2] - cc[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    out[0] = cc[0] + (dx / len) * rr;
    out[1] = cc[1] + (dy / len) * rr;
    out[2] = cc[2] + (dz / len) * rr;
    // crown on the two faces normal to `axis`
    out[axis] += crown * bell(t[ab]) * bell(t[ac]) * t[axis];
    // side bulge, strongest at mid-thickness
    const mid = bell(t[axis]);
    out[ab] += bulge * t[ab] * mid * Math.sqrt(Math.max(0, 1 - t[ac] * t[ac] * 0.6));
    out[ac] += bulge * t[ac] * mid * Math.sqrt(Math.max(0, 1 - t[ab] * t[ab] * 0.6));
    if (wobble > 0) {
      const k = wobble * smoothNoise(out[0], out[1], out[2], seed);
      out[0] += (dx / len) * k;
      out[1] += (dy / len) * k;
      out[2] += (dz / len) * k;
    }
    return out;
  };

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = [0, 0, 0];
  const pa = [0, 0, 0];
  const pb = [0, 0, 0];
  const pc = [0, 0, 0];
  const pd = [0, 0, 0];
  const q = [0, 0, 0];
  const eps = 1e-3;
  // six faces: normal axis f, sign s; in-face axes u = f+1, v = f+2
  for (let f = 0; f < 3; f++) {
    for (const s of [1, -1]) {
      const u = (f + 1) % 3;
      const v = (f + 2) % 3;
      const nu = segs[u];
      const nv = segs[v];
      const base = positions.length / 3;
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          q[f] = s;
          q[u] = -1 + (2 * i) / nu;
          q[v] = -1 + (2 * j) / nv;
          S(q, p);
          positions.push(p[0] * M, p[1] * M, p[2] * M);
          const qu = q[u];
          q[u] = qu + eps;
          S(q, pa);
          q[u] = qu - eps;
          S(q, pb);
          q[u] = qu;
          const qv = q[v];
          q[v] = qv + eps;
          S(q, pc);
          q[v] = qv - eps;
          S(q, pd);
          q[v] = qv;
          const ax = pa[0] - pb[0];
          const ay = pa[1] - pb[1];
          const az = pa[2] - pb[2];
          const bx = pc[0] - pd[0];
          const by = pc[1] - pd[1];
          const bz = pc[2] - pd[2];
          let nx = ay * bz - az * by;
          let ny = az * bx - ax * bz;
          let nz = ax * by - ay * bx;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const sign = (f === 0 ? nx : f === 1 ? ny : nz) * s < 0 ? -1 : 1;
          nx = (nx / nl) * sign;
          ny = (ny / nl) * sign;
          nz = (nz / nl) * sign;
          normals.push(nx, ny, nz);
          // box projection by face, metres / tile
          const U = f === 0 ? p[2] : p[0];
          const V = f === 1 ? p[2] : p[1];
          uvs.push((U * M) / tile, (V * M) / tile);
        }
      }
      for (let j = 0; j < nv; j++) {
        for (let i = 0; i < nu; i++) {
          const a = base + j * (nu + 1) + i;
          const b = a + 1;
          const c = a + nu + 1;
          const d2 = c + 1;
          if (s > 0) indices.push(a, b, d2, a, d2, c);
          else indices.push(a, d2, b, a, c, d2);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

/** Round piping (cm in) along a rounded rectangle, centred; plane "xz" (horizontal) or "xy" (vertical). */
function piping(mats: Mats, w: number, l: number, cornerR: number, radius: number, plane: "xz" | "xy") {
  const cr = Math.max(0.3, Math.min(cornerR, w / 2 - 0.1, l / 2 - 0.1));
  const hw = w / 2 - cr;
  const hl = l / 2 - cr;
  const path = new THREE.CurvePath<THREE.Vector3>();
  const P = (x: number, y: number) => (plane === "xz" ? new THREE.Vector3(x * M, 0, y * M) : new THREE.Vector3(x * M, y * M, 0));
  const corners: [number, number, number][] = [
    [hw, hl, 0],
    [-hw, hl, Math.PI / 2],
    [-hw, -hl, Math.PI],
    [hw, -hl, (3 * Math.PI) / 2],
  ];
  corners.forEach(([cx, cy, a0], i) => {
    const arc: THREE.Vector3[] = [];
    for (let k = 0; k <= 6; k++) {
      const a = a0 + (k / 6) * (Math.PI / 2);
      arc.push(P(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr));
    }
    path.add(new THREE.CatmullRomCurve3(arc));
    const [nx, ny, na] = corners[(i + 1) % 4];
    path.add(new THREE.LineCurve3(arc[arc.length - 1], P(nx + Math.cos(na) * cr, ny + Math.sin(na) * cr)));
  });
  const g = new THREE.TubeGeometry(path, DETAIL > 1 ? 160 : 96, radius * M, DETAIL > 1 ? 6 : 5, true);
  boxUV(g, FABRIC_TILE);
  const m = mesh(g, mats.welt);
  m.castShadow = false;
  return m;
}

let cushionSeed = 1;

/** Geometry detail: 1 = interactive planner, 2 = still renders (denser upholstery and piping). */
let DETAIL = 1;
export function setModelDetail(level: 1 | 2) {
  DETAIL = level;
}

function softMesh(mats: Mats, w: number, h: number, d: number, r: number, opts: SoftOpts) {
  return mesh(softBoxGeometry(w, h, d, r, { seed: (cushionSeed++ % 17) * 1.37, ...opts }), mats.fabric);
}

/* ------------------------------ Sofa ------------------------------ */

/** Box seat cushion with piping on the top and bottom seams; origin at its bottom centre. */
function seatCushion(mats: Mats, w: number, d: number, h = 15, crown = 2.2) {
  const g = new THREE.Group();
  const r = 3.2;
  const c = softMesh(mats, w, h, d, r, { axis: 1, crown, bulge: 0.9, wobble: 0.22 });
  c.position.y = (h / 2) * M;
  g.add(c);
  const k = r * (1 - Math.SQRT1_2);
  for (const y of [h - k, k]) {
    const p = piping(mats, w - 2 * k + 0.6, d - 2 * k + 0.6, r * Math.SQRT1_2, 0.42, "xz");
    p.position.y = y * M;
    g.add(p);
  }
  return g;
}

/** Back cushion, thickness along z; origin at its centre. */
function backCushion(mats: Mats, w: number, h = 38, th = 20, crown = 2.6) {
  const g = new THREE.Group();
  const r = 4;
  g.add(softMesh(mats, w, h, th, r, { axis: 2, crown, bulge: 1.1, wobble: 0.3 }));
  const k = r * (1 - Math.SQRT1_2);
  for (const z of [th / 2 - k, -th / 2 + k]) {
    const p = piping(mats, w - 2 * k + 0.6, h - 2 * k + 0.6, r * Math.SQRT1_2, 0.42, "xy");
    p.position.z = z * M;
    g.add(p);
  }
  return g;
}

/** Upholstered frame part (arms, base, back frame), bottom-centre origin. */
function upholstered(mats: Mats, w: number, h: number, d: number, r: number, axis: 0 | 1 | 2 = 1, crown = 0.7) {
  const m = softMesh(mats, w, h, d, r, { axis, crown, bulge: 0.35, wobble: 0.15 });
  m.position.y = (h / 2) * M;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

export function buildSofa(mats: Mats, layout: LayoutId) {
  const g = new THREE.Group();
  const corner = layout === "corner";
  const seats = layout === "2" ? 2 : 3;
  const W = SOFA_SEAT_W * seats + SOFA_ARM_W * 2;
  const D = corner ? CHAISE_DEPTH : SOFA_DEPTH;
  const runD = SOFA_DEPTH;
  const runZ = -D / 2 + runD / 2; // centre of the straight run
  const back = -D / 2;

  // recessed timber plinth
  g.add(at(rbox(W - 14, 8, runD - 16, 1.2, mats.wood, WOOD_TILE), 0, 0, runZ, 8));
  // upholstered base
  g.add(place(upholstered(mats, W, 20, runD, 3.5), 0, 8, runZ));
  if (corner) {
    const cw = SOFA_SEAT_W + SOFA_ARM_W;
    const cd = D - runD;
    const cx = W / 2 - cw / 2;
    const cz = D / 2 - cd / 2;
    g.add(at(rbox(cw - 14, 8, cd + 8, 1.2, mats.wood, WOOD_TILE), cx + 1, 0, cz - 4, 8));
    g.add(place(upholstered(mats, cw, 20, cd + 6, 3.5), cx, 8, cz - 3));
  }

  // back frame between arms
  g.add(place(upholstered(mats, W - SOFA_ARM_W * 2 + 2, 34, 16, 4, 2, 0.8), 0, 28, back + 8));

  // seat + back cushions
  for (let i = 0; i < seats; i++) {
    const x = -W / 2 + SOFA_ARM_W + SOFA_SEAT_W * (i + 0.5);
    const isChaise = corner && i === seats - 1;
    const sd = (isChaise ? D : runD) - 17;
    const s = seatCushion(mats, SOFA_SEAT_W - 1.2, sd);
    s.position.set(x * M, 28 * M, (back + 16 + sd / 2) * M);
    g.add(s);
    const b = backCushion(mats, SOFA_SEAT_W - 2.5);
    b.position.set(x * M, 61 * M, (back + 27) * M);
    b.rotation.x = -0.15;
    g.add(b);
  }

  // arms
  const armH = 52;
  g.add(place(upholstered(mats, SOFA_ARM_W, armH, runD, 5, 1, 1.1), -W / 2 + SOFA_ARM_W / 2, 8, runZ));
  g.add(place(upholstered(mats, SOFA_ARM_W, armH, D, 5, 1, 1.1), W / 2 - SOFA_ARM_W / 2, 8, 0));
  // contact shadows
  g.add(contactShadow(mats, W + 14, runD + 16, 0, runZ));
  if (corner) g.add(contactShadow(mats, SOFA_SEAT_W + SOFA_ARM_W + 14, D - runD + 10, W / 2 - (SOFA_SEAT_W + SOFA_ARM_W) / 2, D / 2 - (D - runD) / 2, 0.9));
  return g;
}

/* ------------------------------ Table ------------------------------ */

function roundedRectShape(w: number, d: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function vessel(mats: Mats, h: number, rMax: number, mat?: THREE.Material) {
  const pts: THREE.Vector2[] = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = rMax * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (t > 0.86 ? 0.62 + (1 - t) * 1.2 : 1);
    pts.push(new THREE.Vector2(Math.max(0.3, r) * M, t * h * M));
  }
  pts.unshift(new THREE.Vector2(0, 0));
  const g = new THREE.LatheGeometry(pts, 40);
  return mesh(g, mat ?? mats.ceramic);
}

export function buildTable(mats: Mats) {
  const g = new THREE.Group();
  const { w, d, h } = footprint("table", "3");
  const thick = 3.2;
  const bevel = 0.8;
  const shape = roundedRectShape(w - bevel * 2, d - bevel * 2, 9);
  const topG = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  topG.rotateX(-Math.PI / 2);
  topG.scale(M, M, M);
  topG.computeVertexNormals();
  boxUV(topG, WOOD_TILE);
  const top = mesh(topG, mats.wood);
  top.position.y = (h - thick - bevel) * M;
  g.add(top);
  const legH = h - thick - bevel * 2;
  for (const x of [-w / 2 + 16, w / 2 - 16]) g.add(at(rbox(6, legH, d - 16, 1.4, mats.wood, WOOD_TILE, true), x, 0, 0, legH));
  g.add(at(rbox(w - 38, 5, 6, 1.2, mats.wood, WOOD_TILE), 0, 6, 0, 5));

  // styling objects (move with the table)
  const yTop = h + 0.2;
  const b1 = rbox(25, 3, 18, 0.6, mats.paperA, 0.3);
  at(b1, -28, yTop, 4, 3);
  b1.rotation.y = 0.12;
  const b2 = rbox(21, 2.4, 15, 0.5, mats.paperB, 0.3);
  at(b2, -27, yTop + 3, 3, 2.4);
  b2.rotation.y = -0.1;
  const v = vessel(mats, 24, 9);
  v.position.set(26 * M, yTop * M, -6 * M);
  for (const o of [b1, b2, v]) o.userData.prop = true;
  g.add(b1, b2, v);
  g.add(contactShadow(mats, w + 16, d + 16));
  return g;
}

/* ------------------------------ Chair ------------------------------ */

export function buildChair(mats: Mats) {
  const g = new THREE.Group();
  const { w, d } = footprint("chair", "3");
  const side = 4.5;
  // sled-shaped side frame in (z, y)
  const s = new THREE.Shape();
  const half = d / 2 - 1;
  s.moveTo(-half + 4, 0);
  s.lineTo(half - 4, 0);
  s.quadraticCurveTo(half, 0, half, 4);
  s.lineTo(half - 2, 50);
  s.quadraticCurveTo(half - 3, 55, half - 8, 55);
  s.lineTo(-half + 10, 58);
  s.quadraticCurveTo(-half + 2, 58, -half + 1, 52);
  s.lineTo(-half, 4);
  s.quadraticCurveTo(-half, 0, -half + 4, 0);
  const hole = new THREE.Path();
  hole.moveTo(-half + 12, 8);
  hole.lineTo(half - 12, 8);
  hole.quadraticCurveTo(half - 9, 8, half - 9.5, 12);
  hole.lineTo(half - 11, 44);
  hole.quadraticCurveTo(half - 12, 47, half - 15, 47);
  hole.lineTo(-half + 13, 49);
  hole.quadraticCurveTo(-half + 9, 49, -half + 9, 45);
  hole.lineTo(-half + 9, 12);
  hole.quadraticCurveTo(-half + 9, 8, -half + 12, 8);
  s.holes.push(hole);
  const bevel = 0.9;
  const sideG = new THREE.ExtrudeGeometry(s, { depth: side - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 });
  sideG.translate(0, 0, -(side - bevel * 2) / 2);
  sideG.rotateY(-Math.PI / 2);
  sideG.scale(M, M, M);
  sideG.computeVertexNormals();
  boxUV(sideG, WOOD_TILE);
  for (const x of [-w / 2 + side / 2, w / 2 - side / 2]) {
    const m = mesh(sideG, mats.wood);
    m.position.x = x * M;
    g.add(m);
  }
  const inner = w - side * 2;
  g.add(at(rbox(inner + 1, 5, 5, 1, mats.wood, WOOD_TILE), 0, 15, half - 12, 5));
  g.add(at(rbox(inner + 1, 5, 5, 1, mats.wood, WOOD_TILE), 0, 15, -half + 14, 5));

  const seat = seatCushion(mats, inner - 1, 64, 13, 1.8);
  seat.position.set(0, 20 * M, 5 * M);
  seat.rotation.x = -0.06;
  g.add(seat);

  const back = backCushion(mats, inner - 1.5, 44, 13, 1.8);
  back.position.set(0, 50 * M, -24 * M);
  back.rotation.x = -0.3;
  g.add(back);

  g.add(contactShadow(mats, w + 12, d + 10));
  return g;
}

/* ------------------------------ Rug ------------------------------ */

export function buildRug(mats: Mats) {
  const g = new THREE.Group();
  const { w, d, h } = footprint("rug", "3");
  const geo = new THREE.BoxGeometry(w * M, h * M, d * M);
  const r = new THREE.Mesh(geo, mats.rug);
  r.receiveShadow = true;
  r.castShadow = false;
  r.position.y = (h / 2) * M;
  g.add(r);
  return g;
}

/* ------------------------------ Lamp ------------------------------ */

export function buildLamp(mats: Mats) {
  const g = new THREE.Group();
  const basePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(16 * M, 0),
    new THREE.Vector2(16.6 * M, 0.6 * M),
    new THREE.Vector2(16.4 * M, 2.6 * M),
    new THREE.Vector2(15.2 * M, 3.4 * M),
    new THREE.Vector2(3 * M, 3.6 * M),
    new THREE.Vector2(0, 3.6 * M),
  ];
  const baseG = new THREE.LatheGeometry(basePts, 48);
  boxUV(baseG, WOOD_TILE);
  g.add(mesh(baseG, mats.wood));
  const stem = mesh(new THREE.CylinderGeometry(0.9 * M, 0.9 * M, 128 * M, 16), mats.brass);
  stem.position.y = (3.4 + 64) * M;
  g.add(stem);
  const shadeG = new THREE.CylinderGeometry(19 * M, 22 * M, 30 * M, 56, 1, true);
  const shade = mesh(shadeG, mats.shade);
  shade.position.y = 140 * M;
  shade.userData.shade = true;
  g.add(shade);
  const rim = mesh(new THREE.TorusGeometry(22 * M, 0.35 * M, 6, 56), mats.brass, false);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 125 * M;
  const rimTop = rim.clone();
  rimTop.scale.setScalar(19 / 22);
  rimTop.position.y = 155 * M;
  g.add(rim, rimTop);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(4 * M, 16, 12), mats.bulb);
  bulb.position.y = 138 * M;
  g.add(bulb);
  g.add(contactShadow(mats, 44, 44));
  return g;
}

export function buildItem(id: ItemId, mats: Mats, layout: LayoutId) {
  switch (id) {
    case "sofa":
      return buildSofa(mats, layout);
    case "table":
      return buildTable(mats);
    case "chair":
      return buildChair(mats);
    case "rug":
      return buildRug(mats);
    case "lamp":
      return buildLamp(mats);
  }
}

/** Flat rounded-rectangle ring drawn on the floor around the selected piece. */
export function selectionRing(mats: Mats, w: number, d: number) {
  const pad = 8;
  const t = 1.6;
  const outer = roundedRectShape(w + pad * 2 + t * 2, d + pad * 2 + t * 2, 10);
  const inner = roundedRectShape(w + pad * 2, d + pad * 2, 9);
  outer.holes.push(new THREE.Path(inner.getPoints(8)));
  const g = new THREE.ShapeGeometry(outer, 8);
  g.rotateX(-Math.PI / 2);
  g.scale(M, M, M);
  const m = new THREE.Mesh(g, mats.select);
  m.position.y = 0.016;
  m.renderOrder = 3;
  return m;
}

export { vessel };
