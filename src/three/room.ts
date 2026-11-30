import * as THREE from "three";
import type { Preset, WindowSpec } from "@/lib/catalog";
import { rng } from "@/lib/textures";
import { vessel, type Mats } from "./models";

const M = 0.01;
export const WALL_T = 20; // cm

export interface RoomMats {
  plaster: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  frame: THREE.MeshStandardMaterial;
  daylight: THREE.MeshBasicMaterial;
  ao: THREE.MeshBasicMaterial;
  hidden: THREE.MeshBasicMaterial;
  art: THREE.MeshStandardMaterial;
  artFrame: THREE.MeshStandardMaterial;
  branch: THREE.MeshStandardMaterial;
}

export interface WallRecord {
  group: THREE.Group;
  point: THREE.Vector3; // on inner face
  normal: THREE.Vector3; // pointing into the room
  meshes: { mesh: THREE.Mesh; mat: THREE.Material }[];
}

/** Opening outline in wall-local coordinates (x along wall, y up), cm. */
function openingPath(target: THREE.Path, cx: number, w: number, sill: number, top: number, arch: boolean) {
  const l = cx - w / 2;
  const r = cx + w / 2;
  target.moveTo(l, sill);
  target.lineTo(r, sill);
  if (arch) {
    const springY = top - w / 2;
    target.lineTo(r, springY);
    target.absarc(cx, springY, w / 2, 0, Math.PI, false);
  } else {
    target.lineTo(r, top);
    target.lineTo(l, top);
  }
  target.lineTo(l, sill);
  return target;
}

interface Opening {
  cx: number;
  w: number;
  sill: number;
  top: number;
  arch: boolean;
  kind: "window" | "niche";
}

function buildWall(length: number, height: number, openings: Opening[], mats: RoomMats, mats2: Mats) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length, 0);
  shape.lineTo(length, height);
  shape.lineTo(0, height);
  shape.lineTo(0, 0);
  for (const o of openings) shape.holes.push(openingPath(new THREE.Path(), o.cx, o.w, o.sill, o.top, o.arch));
  const g = new THREE.ExtrudeGeometry(shape, { depth: WALL_T, bevelEnabled: false, curveSegments: 24 });
  g.scale(M, M, M);
  // planar UVs in metres for every face (ExtrudeGeometry's default side UVs are uneven)
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nz = Math.abs(nor.getZ(i));
    const nx = Math.abs(nor.getX(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    uv[i * 2] = (nz > 0.5 ? x : nx > 0.5 ? z : x) / 2;
    uv[i * 2 + 1] = (nz > 0.5 ? y : nx > 0.5 ? y : z) / 2;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const wall = new THREE.Mesh(g, mats.plaster);
  wall.castShadow = true;
  wall.receiveShadow = true;
  const group = new THREE.Group();
  group.add(wall);
  const meshes: WallRecord["meshes"] = [{ mesh: wall, mat: mats.plaster }];

  for (const o of openings) {
    if (o.kind === "window") {
      // bronze frame ring on the inner face + a mullion
      const f = 5;
      const frameShape = new THREE.Shape();
      openingPath(frameShape, o.cx, o.w + f * 2, Math.max(0, o.sill - (o.sill > 0 ? f : 0)), o.top + f, o.arch);
      frameShape.holes.push(openingPath(new THREE.Path(), o.cx, o.w, o.sill, o.top, o.arch));
      const fg = new THREE.ExtrudeGeometry(frameShape, { depth: 3, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 24 });
      fg.scale(M, M, M);
      const frame = new THREE.Mesh(fg, mats.frame);
      frame.position.z = (WALL_T - 1) * M;
      frame.castShadow = true;
      group.add(frame);
      meshes.push({ mesh: frame, mat: mats.frame });
      // thin glazing frame set back inside the reveal
      const inset = new THREE.Mesh(fg.clone().scale(1, 1, 0.6), mats.frame);
      inset.position.z = (WALL_T * 0.35) * M;
      group.add(inset);
      meshes.push({ mesh: inset, mat: mats.frame });
      const mullH = (o.arch ? o.top - o.w / 2 : o.top) - o.sill;
      const mull = new THREE.Mesh(new THREE.BoxGeometry(3 * M, mullH * M, 3 * M), mats.frame);
      mull.position.set(o.cx * M, (o.sill + mullH / 2) * M, WALL_T * 0.4 * M);
      mull.castShadow = true;
      group.add(mull);
      meshes.push({ mesh: mull, mat: mats.frame });
      const tran = new THREE.Mesh(new THREE.BoxGeometry(o.w * M, 3 * M, 3 * M), mats.frame);
      tran.position.set(o.cx * M, (o.arch ? o.top - o.w / 2 : o.sill + mullH * 0.72) * M, WALL_T * 0.4 * M);
      tran.castShadow = true;
      group.add(tran);
      meshes.push({ mesh: tran, mat: mats.frame });
      // bright "outside" panel behind the opening (not a light source)
      const day = new THREE.Mesh(new THREE.PlaneGeometry((o.w + 80) * M, (o.top - o.sill + 80) * M), mats.daylight);
      day.position.set(o.cx * M, ((o.sill + o.top) / 2) * M, -40 * M);
      day.userData.daylight = true;
      group.add(day);
      meshes.push({ mesh: day, mat: mats.daylight });
    } else {
      // niche: plaster back panel and shelf behind the hole
      const back = new THREE.Mesh(new THREE.BoxGeometry((o.w + 4) * M, (o.top - o.sill + 4) * M, 2 * M), mats.plaster);
      back.position.set(o.cx * M, ((o.sill + o.top) / 2) * M, 1 * M);
      back.receiveShadow = true;
      group.add(back);
      meshes.push({ mesh: back, mat: mats.plaster });
      const v = vessel(mats2, 34, 11);
      v.position.set(o.cx * M, o.sill * M, (WALL_T * 0.45) * M);
      group.add(v);
      meshes.push({ mesh: v, mat: v.material as THREE.Material });
    }
  }

  // ambient-occlusion strip at the base of the inner face
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(length * M, 0.32), mats.ao);
  ao.position.set((length / 2) * M, 0.16, WALL_T * M + 0.002);
  ao.renderOrder = 1;
  group.add(ao);
  meshes.push({ mesh: ao, mat: mats.ao });
  return { group, meshes };
}

export function aoTexture() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0, "rgba(40,28,18,0.42)");
  g.addColorStop(0.35, "rgba(40,28,18,0.14)");
  g.addColorStop(1, "rgba(40,28,18,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 64);
  return c;
}

/** Original abstract composition for the framed panel (arches & sun). */
export function artCanvas(seed: number, palette: string[]) {
  // An original abstract: limewash ground, a brushy arch in layered translucent washes,
  // an umber horizon band and a single graphite line. Painted with many low-alpha strokes
  // so edges stay soft, like pigment on rag paper.
  const W = 800;
  const H = 1040;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const rand = rng(seed);
  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, W, H);
  // paper mottling + fibres
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(${rand() > 0.5 ? "255,255,255" : "120,100,80"},${rand() * 0.035})`;
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H, 6 + rand() * 50, 0, Math.PI * 2);
    ctx.fill();
  }
  const wash = (path: (x: (v: number) => number, y: (v: number) => number) => void, color: string, layers: number, jitter: number) => {
    for (let l = 0; l < layers; l++) {
      const dx = (rand() - 0.5) * jitter;
      const dy = (rand() - 0.5) * jitter;
      ctx.save();
      ctx.globalAlpha = 0.07 + rand() * 0.05;
      ctx.fillStyle = color;
      ctx.beginPath();
      path((v) => v + dx + (rand() - 0.5) * jitter * 0.4, (v) => v + dy + (rand() - 0.5) * jitter * 0.4);
      ctx.fill();
      ctx.restore();
    }
  };
  // arch
  wash(
    (x, y) => {
      ctx.moveTo(x(170), y(900));
      ctx.lineTo(x(170), y(520));
      ctx.bezierCurveTo(x(170), y(300), x(630), y(300), x(630), y(520));
      ctx.lineTo(x(630), y(900));
      ctx.closePath();
    },
    palette[1],
    26,
    26,
  );
  // low sun
  wash(
    (x, y) => {
      ctx.ellipse(x(500), y(360), 80, 80, 0, 0, Math.PI * 2);
    },
    palette[2],
    20,
    18,
  );
  // horizon band
  wash(
    (x, y) => {
      ctx.rect(x(150), y(760), 500, 150);
    },
    palette[3],
    24,
    16,
  );
  // dry-brush texture over everything
  for (let i = 0; i < 1400; i++) {
    const y = rand() * H;
    const x = rand() * W;
    ctx.strokeStyle = `rgba(250,244,234,${rand() * 0.09})`;
    ctx.lineWidth = 1 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 + rand() * 90, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }
  // graphite line
  ctx.strokeStyle = "rgba(40,34,30,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 930);
  for (let x = 110; x <= 690; x += 20) ctx.lineTo(x, 930 + (rand() - 0.5) * 1.5);
  ctx.stroke();
  return c;
}

export function buildRoom(p: Preset, mats: RoomMats, mats2: Mats) {
  const root = new THREE.Group();
  const W = p.room.w;
  const D = p.room.d;
  const H = p.room.h;

  // floor (slightly larger than room so it tucks under the walls)
  const fg = new THREE.PlaneGeometry((W + WALL_T * 2) * M, (D + WALL_T * 2) * M);
  fg.rotateX(-Math.PI / 2);
  const fuv = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fuv.count; i++) fuv.setXY(i, (fuv.getX(i) * (W + WALL_T * 2)) / 200, (fuv.getY(i) * (D + WALL_T * 2)) / 200);
  const floor = new THREE.Mesh(fg, mats.floor);
  floor.receiveShadow = true;
  root.add(floor);

  const openings = (wall: WindowSpec["wall"] | "front", len: number, fromStart: (o: number) => number) => {
    const list: Opening[] = [];
    for (const w of p.windows) if (w.wall === wall) list.push({ cx: fromStart(w.offset), w: w.width, sill: w.sill, top: w.sill + w.height, arch: w.arch, kind: "window" });
    if (wall === "back") for (const n of p.niches) list.push({ cx: fromStart(n.offset), w: n.width, sill: 45, top: 45 + n.height, arch: true, kind: "niche" });
    void len;
    return list;
  };

  const walls: WallRecord[] = [];
  const addWall = (
    len: number,
    ops: Opening[],
    place: (g: THREE.Group) => void,
    point: THREE.Vector3,
    normal: THREE.Vector3,
  ) => {
    const { group, meshes } = buildWall(len + WALL_T * 2, H, ops, mats, mats2);
    place(group);
    root.add(group);
    walls.push({ group, point, normal, meshes });
  };
  const hw = (W / 2) * M;
  const hd = (D / 2) * M;
  const T = WALL_T * M;

  // back wall: local x 0..W+2T maps to world x from -W/2-T
  addWall(
    W,
    openings("back", W, (o) => o + WALL_T),
    (g) => g.position.set(-hw - T, 0, -hd - T),
    new THREE.Vector3(0, 0, -hd),
    new THREE.Vector3(0, 0, 1),
  );
  // left wall: rotated +90°, local x -> world -z (front to back)
  addWall(
    D,
    openings("left", D, (o) => D - o + WALL_T),
    (g) => {
      g.rotation.y = Math.PI / 2;
      g.position.set(-hw - T, 0, hd + T);
    },
    new THREE.Vector3(-hw, 0, 0),
    new THREE.Vector3(1, 0, 0),
  );
  // right wall: rotated -90°, local x -> world +z (back to front)
  addWall(
    D,
    openings("right", D, (o) => o + WALL_T),
    (g) => {
      g.rotation.y = -Math.PI / 2;
      g.position.set(hw + T, 0, -hd - T);
    },
    new THREE.Vector3(hw, 0, 0),
    new THREE.Vector3(-1, 0, 0),
  );
  // front wall (usually cut away)
  addWall(
    W,
    [],
    (g) => {
      g.rotation.y = Math.PI;
      g.position.set(hw + T, 0, hd + T);
    },
    new THREE.Vector3(0, 0, hd),
    new THREE.Vector3(0, 0, -1),
  );

  // framed panel on the back wall (courtyard / gallery)
  if (p.niches.length === 0) {
    const artX = p.id === "gallery" ? 380 : 330;
    const art = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.34, 0.035), mats.artFrame);
    frame.castShadow = true;
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.26), mats.art);
    canvas.position.z = 0.018;
    art.add(frame, canvas);
    art.position.set((artX - W / 2) * M, 1.72, -hd + 0.02);
    walls[0].group.attach(art);
    walls[0].meshes.push({ mesh: frame, mat: mats.artFrame }, { mesh: canvas, mat: mats.art });
  }

  // floor-side AO strips along each wall
  const strip = (len: number, x: number, z: number, rotY: number) => {
    const g = new THREE.PlaneGeometry(len, 0.4);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, mats.ao);
    m.rotation.y = rotY;
    m.position.set(x, 0.003, z);
    m.renderOrder = 1;
    root.add(m);
  };
  strip(W * M, 0, -hd + 0.2, Math.PI);
  strip(D * M, -hw + 0.2, 0, -Math.PI / 2);
  strip(D * M, hw - 0.2, 0, Math.PI / 2);

  // floor vessel with dry branches in a corner
  const decor = new THREE.Group();
  const pot = vessel(mats2, 58, 19);
  decor.add(pot);
  const rand = rng(p.room.w + p.room.d);
  for (let i = 0; i < 6; i++) {
    const pts: THREE.Vector3[] = [];
    const ang = rand() * Math.PI * 2;
    const lean = 0.12 + rand() * 0.25;
    const len = 0.7 + rand() * 0.55;
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      pts.push(new THREE.Vector3(Math.cos(ang) * lean * t * len + (rand() - 0.5) * 0.03, 0.5 + t * len, Math.sin(ang) * lean * t * len + (rand() - 0.5) * 0.03));
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0045 * (1.3 - rand() * 0.4), 5), mats.branch);
    tube.castShadow = true;
    decor.add(tube);
  }
  const cornerX = p.id === "majlis" ? W - 50 : p.id === "gallery" ? 40 : 45;
  const cornerZ = p.id === "majlis" ? 45 : p.id === "gallery" ? 40 : 45;
  decor.position.set((cornerX - W / 2) * M, 0, (cornerZ - D / 2) * M);
  root.add(decor);

  // shadow-only ceiling: daylight enters through the openings, not over the walls
  const ceil = new THREE.Mesh(new THREE.BoxGeometry((W + WALL_T * 2) * M, 0.1, (D + WALL_T * 2) * M), mats.hidden);
  ceil.position.y = H * M + 0.05;
  ceil.castShadow = true;
  ceil.layers.set(1); // shadow camera only (see scene.ts)
  ceil.userData.ceiling = true;
  root.add(ceil);

  return { root, walls, decor };
}

/**
 * Seamless photographic cyclorama for packshots: a floor that sweeps up into a
 * back wall through a large radius, so there is no visible horizon line.
 * Metres; the curve starts behind the origin.
 */
export function cycloramaGeometry(width = 24, start = -2.6, radius = 2.4, height = 8, front = 12) {
  const prof: [number, number][] = [];
  const nFloor = 24;
  for (let i = 0; i <= nFloor; i++) prof.push([front + ((start - front) * i) / nFloor, 0]);
  const nArc = 40;
  for (let i = 1; i <= nArc; i++) {
    const a = (i / nArc) * (Math.PI / 2);
    prof.push([start - Math.sin(a) * radius, radius - Math.cos(a) * radius]);
  }
  const nWall = 16;
  for (let i = 1; i <= nWall; i++) prof.push([start - radius, radius + ((height - radius) * i) / nWall]);
  const cols = 8;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let r = 0; r < prof.length; r++) {
    for (let c = 0; c <= cols; c++) pos.push(-width / 2 + (width * c) / cols, prof[r][1], prof[r][0]);
  }
  for (let r = 0; r < prof.length - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + cols + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // make sure the surface faces the subject (+y on the floor)
  if (g.attributes.normal.getY(0) < 0) {
    g.setIndex(idx.map((_, i) => idx[i - (i % 3) + (2 - (i % 3))]));
    g.computeVertexNormals();
  }
  return g;
}
