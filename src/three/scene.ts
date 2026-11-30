import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FABRICS, ITEM_IDS, PRESETS, RUGS, WOODS, byId, footprint, type ItemId, type LightId, type ViewId } from "@/lib/catalog";
import type { Config } from "@/lib/state";
import { contactShadowCanvas, fabricTexture, floorTexture, plasterTexture, rugTexture, shadeTexture, woodTexture, type TexturePair } from "@/lib/textures";
import { buildItem, selectionRing, setModelDetail, type Mats } from "./models";
import { aoTexture, artCanvas, buildRoom, cycloramaGeometry, type RoomMats, type WallRecord } from "./room";

export interface SceneOptions {
  onSelect: (id: ItemId) => void;
  onPlace: (id: ItemId, xCm: number, zCm: number) => void;
  onInteract?: () => void;
  reducedMotion: boolean;
  renderMode?: boolean;
  isMobile?: boolean;
}

export interface SceneHandle {
  update(c: Config, selected: ItemId): void;
  setView(v: ViewId, animate: boolean): void;
  orbit(deg: number): void;
  setReducedMotion(v: boolean): void;
  /** fixed camera for still renders (cleared by setView) */
  lookFrom(pos: [number, number, number], target: [number, number, number], fov?: number): void;
  dispose(): void;
  /** still renders only: depth of field (focus distance in metres) */
  setDof(focus: number, aperture: number, maxblur: number): void;
  /** still renders only: packshot framing / key light */
  studioSetup(o: { frame?: Partial<{ yaw: number; pitch: number; fov: number; margin: number }>; key?: Partial<{ elev: number; az: number; intensity: number; softness: number }> }): void;
  /** resolves once nothing is left to draw */
  whenIdle(): Promise<void>;
  /** resolves after the first full frame with textures in place */
  firstFrame: Promise<void>;
  info(): { calls: number; triangles: number; textures: number; geometries: number };
}

const DEG = Math.PI / 180;

interface Spherical {
  yaw: number;
  pitch: number;
  distK: number;
  ty: number;
}

const MOODS: Record<
  LightId,
  { sun: string; sunI: number; elev: number; hemi: number; env: number; lamp: number; exposure: number; day: string; shadeGlow: number; sky: string; ground: string }
> = {
  morning: { sun: "#fff3e4", sunI: 4.2, elev: 38, hemi: 0.7, env: 0.55, lamp: 0, exposure: 1.0, day: "#fbf6ee", shadeGlow: 0, sky: "#eef0f2", ground: "#9a8670" },
  golden: { sun: "#ffc58c", sunI: 5, elev: 22, hemi: 0.5, env: 0.42, lamp: 1.4, exposure: 1.02, day: "#ffe6c4", shadeGlow: 0.35, sky: "#f6e3cc", ground: "#8a6a50" },
  evening: { sun: "#8ea2cc", sunI: 0.35, elev: 30, hemi: 0.1, env: 0.09, lamp: 7.5, exposure: 1.18, day: "#5a6174", shadeGlow: 1.4, sky: "#6d7590", ground: "#3c2e24" },
};

export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions): SceneHandle {
  const renderMode = !!opts.renderMode;
  let reducedMotion = opts.reducedMotion;
  // Still-render options (render=1 only): studio packshot, texture resolution, AO, props.
  // Read from the URL, or from window.__sahnRender (set by scripts/render-stills.mjs before the page
  // loads — the configurator store rewrites the URL to its own keys on hydration).
  const rq = renderMode ? new URLSearchParams(window.location.search) : null;
  const injected = renderMode ? ((window as unknown as { __sahnRender?: Record<string, string> }).__sahnRender ?? {}) : {};
  if (rq) for (const [k, v] of Object.entries(injected)) rq.set(k, String(v));
  const studioParam = rq?.get("studio");
  const studio: ItemId | null = studioParam && (ITEM_IDS as readonly string[]).includes(studioParam) ? (studioParam as ItemId) : null;
  const hiTex = Math.min(2048, Math.max(512, Number(rq?.get("tex")) || 1024));
  const R = renderMode
    ? { fabric: hiTex, wood: Math.max(hiTex, 2048), plaster: 1024, floor: 2048 }
    : { fabric: 512, wood: 512, plaster: 512, floor: 1024 };
  const showProps = rq?.get("props") !== "0";
  setModelDetail(renderMode ? 2 : 1);
  const useAO = renderMode && rq?.get("ao") !== "0";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: renderMode, alpha: false });
  const maxDpr = renderMode ? 2 : opts.isMobile ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#d9d0c3");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);

  /* ---------- textures & materials ---------- */
  const texCache = new Map<string, THREE.Texture>();
  const tex = (key: string, make: () => HTMLCanvasElement, srgb: boolean, repeat = true) => {
    let t = texCache.get(key);
    if (!t) {
      t = new THREE.CanvasTexture(make());
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.generateMipmaps = true;
      texCache.set(key, t);
    }
    return t;
  };
  const pairCache = new Map<string, TexturePair>();
  const pair = (key: string, make: () => TexturePair) => {
    let p = pairCache.get(key);
    if (!p) {
      p = make();
      pairCache.set(key, p);
    }
    return { color: tex(key + ":c", () => p!.color, true), bump: tex(key + ":b", () => p!.bump, false) };
  };

  const contactTex = tex("contact", () => contactShadowCanvas(), false, false);
  const mats: Mats = {
    fabric: new THREE.MeshPhysicalMaterial({ roughness: 0.94, sheen: 0.55, sheenRoughness: 0.75, bumpScale: 1.6 }),
    welt: new THREE.MeshPhysicalMaterial({ roughness: 0.9, sheen: 0.4, sheenRoughness: 0.7, color: "#b8b2aa", bumpScale: 0.8 }),
    wood: new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0, bumpScale: 0.6 }),
    brass: new THREE.MeshStandardMaterial({ color: "#a98a5a", roughness: 0.32, metalness: 1 }),
    ceramic: new THREE.MeshStandardMaterial({ color: "#d9d0c2", roughness: 0.55 }),
    paperA: new THREE.MeshStandardMaterial({ color: "#b9a88e", roughness: 0.85 }),
    paperB: new THREE.MeshStandardMaterial({ color: "#4d4a43", roughness: 0.8 }),
    rug: new THREE.MeshStandardMaterial({ roughness: 1, bumpScale: 1.2 }),
    shade: new THREE.MeshStandardMaterial({ map: tex("shade", () => shadeTexture(), true), roughness: 0.95, side: THREE.DoubleSide, emissive: new THREE.Color("#ffcf96"), emissiveIntensity: 0 }),
    bulb: new THREE.MeshBasicMaterial({ color: "#fff1d6" }),
    contact: new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.75, depthWrite: false, color: "#000000", polygonOffset: true, polygonOffsetFactor: -2 }),
    select: new THREE.MeshBasicMaterial({ color: "#a14f2f", transparent: true, opacity: 0.9, depthWrite: false }),
  };
  mats.contact.color = new THREE.Color("#2a1d14");
  const aoTex = tex("ao", aoTexture, false, false);
  const roomMats: RoomMats = {
    plaster: new THREE.MeshStandardMaterial({ roughness: 0.96, bumpScale: 1.2 }),
    floor: new THREE.MeshStandardMaterial({ roughness: 0.6, bumpScale: 0.6 }),
    frame: new THREE.MeshStandardMaterial({ color: "#3b3129", roughness: 0.45, metalness: 0.6 }),
    daylight: new THREE.MeshBasicMaterial({ color: "#fbf6ee", toneMapped: false }),
    ao: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, color: "#ffffff" }),
    hidden: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    art: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    artFrame: new THREE.MeshStandardMaterial({ roughness: 0.6 }),
    branch: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 0.9 }),
  };
  if (useAO) {
    // real ambient occlusion replaces the painted contact-shadow and wall-base decals
    mats.contact.visible = false;
    roomMats.ao.visible = false;
  }
  const studioMat = new THREE.MeshStandardMaterial({ color: "#d6d1c9", roughness: 0.93, side: THREE.DoubleSide });

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight("#eef0f2", "#9a8670", 0.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff3e4", 3);
  sun.castShadow = true;
  const smap = renderMode ? 4096 : opts.isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(smap, smap);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = renderMode ? 3 : 4;
  sun.shadow.blurSamples = 12;
  // layer 1 = shadow-only geometry (the ceiling): drawn into the shadow map, never seen by the camera
  sun.shadow.camera.layers.enable(1);
  scene.add(sun, sun.target);
  const lampLight = new THREE.PointLight("#ffb46e", 0, 7, 2);
  scene.add(lampLight);
  const fill = new THREE.DirectionalLight("#fff8f0", 0.25);
  scene.add(fill, fill.target);
  // rim light, used only for studio packshots
  const rim = new THREE.DirectionalLight("#fff4e6", 0);
  scene.add(rim, rim.target);

  /* ---------- scene graph ---------- */
  let roomRoot: THREE.Group | null = null;
  let walls: WallRecord[] = [];
  const items = new Map<ItemId, THREE.Group>();
  let ring: THREE.Mesh | null = null;
  let current: Config | null = null;
  let selected: ItemId = "sofa";
  const roomSize = { w: 6, d: 4.8, h: 3 };

  const disposeObject = (o: THREE.Object3D) => {
    o.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
  };

  function setFabric(id: string) {
    const f = byId(FABRICS, id);
    const t = pair("fabric:" + f.id, () => fabricTexture(f, R.fabric));
    mats.fabric.map = t.color;
    mats.fabric.bumpMap = t.bump;
    mats.fabric.sheenColor = new THREE.Color(f.color).lerp(new THREE.Color("#ffffff"), 0.35);
    mats.welt.map = t.color;
    mats.welt.bumpMap = t.bump;
    mats.fabric.needsUpdate = true;
    mats.welt.needsUpdate = true;
  }
  function setWood(id: string) {
    const w = byId(WOODS, id);
    const t = pair("wood:" + w.id, () => woodTexture(w, R.wood));
    mats.wood.map = t.color;
    mats.wood.bumpMap = t.bump;
    mats.wood.roughness = w.id === "ash" ? 0.6 : 0.5;
    mats.wood.needsUpdate = true;
    roomMats.artFrame.color.set(w.color);
  }
  function setRug(id: string) {
    const r = byId(RUGS, id);
    const t = pair("rug:" + r.id, () => rugTexture(r));
    t.color.wrapS = t.color.wrapT = THREE.ClampToEdgeWrapping;
    t.bump.wrapS = t.bump.wrapT = THREE.ClampToEdgeWrapping;
    mats.rug.map = t.color;
    mats.rug.bumpMap = t.bump;
    mats.rug.needsUpdate = true;
  }

  function buildPreset(c: Config) {
    const p = byId(PRESETS, c.preset);
    if (roomRoot) {
      scene.remove(roomRoot);
      disposeObject(roomRoot);
    }
    roomSize.w = p.room.w / 100;
    roomSize.d = p.room.d / 100;
    roomSize.h = p.room.h / 100;
    const pl = pair("plaster:" + p.wall, () => plasterTexture(p.wall, R.plaster));
    roomMats.plaster.map = pl.color;
    roomMats.plaster.bumpMap = pl.bump;
    roomMats.plaster.needsUpdate = true;
    const fl = pair("floor:" + p.floor, () => floorTexture(p.floor, R.floor));
    roomMats.floor.map = fl.color;
    roomMats.floor.bumpMap = fl.bump;
    roomMats.floor.roughness = p.floor === "terrazzo" ? 0.38 : p.floor === "limestone" ? 0.62 : 0.55;
    roomMats.floor.needsUpdate = true;
    const artPal = p.id === "gallery" ? ["#e2ddd3", "#4f4a43", "#b3713f", "#2f2b27"] : ["#e5d6c2", "#b7643f", "#d9a65b", "#5d3c29"];
    const artT = tex("art:" + p.id, () => artCanvas(p.room.w, artPal), true, false);
    roomMats.art.map = artT;
    roomMats.art.needsUpdate = true;
    scene.background = new THREE.Color(p.id === "majlis" ? "#d3c1b1" : p.id === "gallery" ? "#dcd9d2" : "#d9d0c3");

    if (studio) {
      // packshot: seamless cyclorama instead of the room
      roomRoot = new THREE.Group();
      const cyc = new THREE.Mesh(cycloramaGeometry(), studioMat);
      cyc.receiveShadow = true;
      roomRoot.add(cyc);
      walls = [];
      scene.add(roomRoot);
      scene.background = new THREE.Color("#e9e1d5");
      const cam = sun.shadow.camera;
      cam.left = -3;
      cam.right = 3;
      cam.top = 3;
      cam.bottom = -3;
      cam.near = 0.5;
      cam.far = 30;
      cam.updateProjectionMatrix();
      return;
    }

    const built = buildRoom(p, roomMats, mats);
    if (renderMode) {
      // stills look up past the wall tops: make the shadow-only ceiling a real plaster ceiling
      built.root.traverse((n) => {
        if (!n.userData.ceiling) return;
        (n as THREE.Mesh).material = roomMats.plaster;
        n.layers.enable(0);
        (n as THREE.Mesh).receiveShadow = true;
      });
    }
    roomRoot = built.root;
    walls = built.walls;
    scene.add(roomRoot);

    // shadow camera covers the room
    const s = Math.max(roomSize.w, roomSize.d) * 0.75 + 0.6;
    const cam = sun.shadow.camera;
    cam.left = -s;
    cam.right = s;
    cam.top = s;
    cam.bottom = -s;
    cam.near = 0.5;
    cam.far = 30;
    cam.updateProjectionMatrix();
  }

  /** Studio key light: elevation and azimuth in degrees (azimuth 0 = from the camera side, negative = from the left). */
  const studioKey = { elev: 48, az: -40, intensity: 3.4, softness: 12 };

  function placeStudioLights() {
    const el = studioKey.elev * DEG;
    const az = studioKey.az * DEG;
    sun.target.position.set(0, 0, 0);
    sun.position.set(Math.sin(az) * Math.cos(el) * 8, Math.sin(el) * 8, Math.cos(az) * Math.cos(el) * 8);
    sun.color.set("#fff6ec");
    sun.intensity = studioKey.intensity;
    sun.shadow.radius = studioKey.softness;
    hemi.intensity = 0.32;
    hemi.color.set("#f2eee8");
    hemi.groundColor.set("#a89a88");
    scene.environmentIntensity = 0.32;
    renderer.toneMappingExposure = 0.95;
    fill.intensity = 0.3;
    fill.position.set(5, 2.2, 4);
    fill.target.position.set(0, 0.3, 0);
    rim.intensity = 1.1;
    rim.position.set(2.5, 4, -6);
    rim.target.position.set(0, 0.4, 0);
    lampLight.intensity = 0.5;
    mats.shade.emissiveIntensity = 0.18;
    mats.bulb.color.set("#fff1d6");
  }

  function placeSun(c: Config) {
    if (studio) {
      placeStudioLights();
      return;
    }
    const p = byId(PRESETS, c.preset);
    const mood = MOODS[c.light];
    const win = p.windows[0];
    const out = new THREE.Vector3();
    if (win.wall === "left") out.set(-1, 0, -0.28);
    else if (win.wall === "right") out.set(1, 0, -0.22);
    else out.set(-0.35, 0, -1);
    out.normalize();
    const elev = mood.elev * DEG;
    const dist = 12;
    // aim the beam through the window centre
    const wx = win.wall === "left" ? -roomSize.w / 2 : win.wall === "right" ? roomSize.w / 2 : (win.offset / 100) - roomSize.w / 2;
    const wz = win.wall === "back" ? -roomSize.d / 2 : (win.offset / 100) - roomSize.d / 2;
    const wy = (win.sill + win.height * 0.5) / 100;
    const target = new THREE.Vector3(wx, wy, wz).addScaledVector(out, -1.2);
    target.y = 0;
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(out, Math.cos(elev) * dist);
    sun.position.y = Math.sin(elev) * dist;
    sun.color.set(mood.sun);
    sun.intensity = mood.sunI;
    hemi.intensity = mood.hemi;
    hemi.color.set(mood.sky);
    hemi.groundColor.set(mood.ground);
    scene.environmentIntensity = mood.env;
    renderer.toneMappingExposure = mood.exposure;
    roomMats.daylight.color.set(mood.day);
    lampLight.intensity = mood.lamp;
    mats.shade.emissiveIntensity = mood.shadeGlow;
    mats.bulb.color.set(mood.lamp > 0 ? "#fff1d6" : "#d8d2c8");
    fill.intensity = c.light === "evening" ? 0.05 : 0.22;
    fill.position.set(roomSize.w * 0.2, 3, roomSize.d * 1.5);
  }

  function rebuildItem(id: ItemId, c: Config) {
    const old = items.get(id);
    if (old) {
      scene.remove(old);
      disposeObject(old);
    }
    const g = buildItem(id, mats, c.layout);
    g.userData.item = id;
    g.traverse((n) => {
      n.userData.item = id;
      if (!showProps && n.userData.prop) n.visible = false;
    });
    if (studio && id !== studio) g.visible = false;
    items.set(id, g);
    scene.add(g);
  }

  function placeItems(c: Config) {
    const W = roomSize.w;
    const D = roomSize.d;
    for (const id of ITEM_IDS) {
      const g = items.get(id);
      if (!g) continue;
      const p = c.items[id];
      if (studio) {
        g.position.set(0, 0, 0);
        g.rotation.y = 0;
        continue;
      }
      g.position.set(p.x / 100 - W / 2, 0, p.z / 100 - D / 2);
      g.rotation.y = -p.r * DEG;
    }
    const lp = c.items.lamp;
    if (studio) lampLight.position.set(0, 1.38, 0);
    else lampLight.position.set(lp.x / 100 - W / 2, 1.38, lp.z / 100 - D / 2);
  }

  function updateRing(c: Config) {
    if (ring) {
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring = null;
    }
    if (renderMode) return;
    const f = footprint(selected, c.layout);
    ring = selectionRing(mats, f.w, f.d);
    ring.userData.decal = true;
    items.get(selected)?.add(ring);
  }

  /* ---------- camera ---------- */
  const view: Spherical = { yaw: 35 * DEG, pitch: 28 * DEG, distK: 1, ty: 0.55 };
  const goal: Spherical = { ...view };
  let tweenStart = 0;
  let tweenFrom: Spherical = { ...view };
  let tweening = false;

  function viewParams(v: ViewId, c: Config): Spherical {
    const win = byId(PRESETS, c.preset).windows[0].wall;
    switch (v) {
      case "three":
        return { yaw: 32 * DEG, pitch: 27 * DEG, distK: 0.8, ty: 0.45 };
      case "lounge":
        return { yaw: 4 * DEG, pitch: 8 * DEG, distK: 0.74, ty: 0.8 };
      case "window": {
        const yaw = win === "left" ? 52 : win === "right" ? -52 : -22;
        return { yaw: yaw * DEG, pitch: 15 * DEG, distK: 0.74, ty: 0.85 };
      }
      case "top":
        return { yaw: 0, pitch: 89.5 * DEG, distK: 1.0, ty: 0 };
    }
  }

  function fitDistance(pitch: number) {
    const aspect = camera.aspect || 1.5;
    const vf = camera.fov * DEG;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    if (pitch > 80 * DEG) {
      // overhead: fit room rectangle
      const dv = (roomSize.d / 2 + 0.45) / Math.tan(vf / 2);
      const dh = (roomSize.w / 2 + 0.45) / Math.tan(hf / 2);
      return Math.max(dv, dh);
    }
    const r = Math.hypot(roomSize.w, roomSize.d) / 2;
    return (r / Math.sin(Math.min(vf, hf) / 2)) * 0.78;
  }

  let override: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  function applyCamera(s: Spherical) {
    if (override) {
      camera.up.set(0, 1, 0);
      camera.position.copy(override.pos);
      camera.lookAt(override.target);
    } else {
      const dist = fitDistance(s.pitch) * s.distK;
      const t = new THREE.Vector3(0, s.ty, s.pitch > 80 * DEG ? 0 : 0.15);
      camera.position.set(
        t.x + Math.sin(s.yaw) * Math.cos(s.pitch) * dist,
        t.y + Math.sin(s.pitch) * dist,
        t.z + Math.cos(s.yaw) * Math.cos(s.pitch) * dist,
      );
      if (s.pitch > 80 * DEG) camera.up.set(0, 0, -1);
      else camera.up.set(0, 1, 0);
      camera.lookAt(t);
    }
    // cut away walls between camera and room
    for (const w of walls) {
      const behind = camera.position.clone().sub(w.point).dot(w.normal) < 0.05;
      if (w.group.userData.behind !== behind) {
        w.group.userData.behind = behind;
        shadowsDirty = true;
      }
      // hidden (not just colour-masked) so depth-based passes (AO, depth of field) ignore them too
      for (const { mesh } of w.meshes) mesh.visible = !behind;
    }
  }

  /** Packshot framing: same elevation, lens and margin for every piece, fitted to its bounding box. */
  const studioFrame = { yaw: 30, pitch: 15, fov: 30, margin: 0.84 };
  const _box = new THREE.Box3();
  const _v = new THREE.Vector3();
  function frameStudio() {
    const g = studio ? items.get(studio) : null;
    if (!g) return;
    _box.makeEmpty();
    g.updateMatrixWorld(true);
    g.traverse((n) => {
      const m = n as THREE.Mesh;
      if (!m.isMesh || !m.visible || m.userData.decal) return;
      m.geometry.computeBoundingBox();
      _box.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld));
    });
    if (_box.isEmpty()) return;
    const target = _box.getCenter(new THREE.Vector3());
    const yaw = studioFrame.yaw * DEG;
    const pitch = studioFrame.pitch * DEG;
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.fov = studioFrame.fov;
    camera.updateProjectionMatrix();
    const corners: THREE.Vector3[] = [];
    for (const x of [_box.min.x, _box.max.x]) for (const y of [_box.min.y, _box.max.y]) for (const z of [_box.min.z, _box.max.z]) corners.push(new THREE.Vector3(x, y, z));
    let lo = _box.getSize(_v).length() / 2 + 0.05;
    let hi = 40;
    for (let i = 0; i < 40; i++) {
      const d = (lo + hi) / 2;
      camera.position.copy(target).addScaledVector(dir, d);
      camera.up.set(0, 1, 0);
      camera.lookAt(target);
      camera.updateMatrixWorld(true);
      let m = 0;
      for (const c of corners) {
        _v.copy(c).project(camera);
        m = Math.max(m, Math.abs(_v.x), Math.abs(_v.y));
      }
      if (m > studioFrame.margin) lo = d;
      else hi = d;
    }
    override = { pos: target.clone().addScaledVector(dir, hi), target };
    fovLocked = true;
    studioAuto = true;
  }
  let fovLocked = false;
  let studioAuto = false;

  /* ---------- render loop (on demand) ---------- */
  let raf = 0;
  let disposed = false;
  let shadowsDirty = true;
  let resolveFirst: () => void = () => {};
  const firstFrame = new Promise<void>((r) => (resolveFirst = r));
  let framesSinceUpdate = 0;

  const invalidate = () => {
    if (disposed || raf) return;
    raf = requestAnimationFrame(frame);
  };

  function frame(now: number) {
    raf = 0;
    if (tweening) {
      const k = Math.min(1, (now - tweenStart) / 750);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      let dy = goal.yaw - tweenFrom.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      view.yaw = tweenFrom.yaw + dy * e;
      view.pitch = tweenFrom.pitch + (goal.pitch - tweenFrom.pitch) * e;
      view.distK = tweenFrom.distK + (goal.distK - tweenFrom.distK) * e;
      view.ty = tweenFrom.ty + (goal.ty - tweenFrom.ty) * e;
      if (k >= 1) tweening = false;
    }
    applyCamera(view);
    if (shadowsDirty) {
      renderer.shadowMap.needsUpdate = true;
      shadowsDirty = false;
    }
    if (composer) composer.render();
    else renderer.render(scene, camera);
    framesSinceUpdate++;
    // still renders wait for the post-processing chain before reporting the first frame
    if (framesSinceUpdate >= 2 && (!fxPending || composer)) resolveFirst();
    if (tweening || framesSinceUpdate < 2) invalidate();
    if (!raf) {
      const list = idleWaiters.splice(0);
      for (const r of list) r();
    }
  }

  /* ---------- still-render post-processing (render=1 only, loaded on demand) ---------- */
  type Composer = import("three/addons/postprocessing/EffectComposer.js").EffectComposer;
  type Bokeh = import("three/addons/postprocessing/BokehPass.js").BokehPass;
  let composer: Composer | null = null;
  let bokeh: Bokeh | null = null;
  let BokehCtor: (typeof import("three/addons/postprocessing/BokehPass.js"))["BokehPass"] | null = null;
  const idleWaiters: (() => void)[] = [];
  const fxPending = useAO;
  if (useAO) {
    Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/GTAOPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
      import("three/addons/postprocessing/BokehPass.js"),
    ])
      .then(([{ EffectComposer }, { RenderPass }, { GTAOPass }, { OutputPass }, { BokehPass }]) => {
        if (disposed) return;
        const el = canvas.parentElement ?? canvas;
        const w = Math.max(1, el.clientWidth);
        const h = Math.max(1, el.clientHeight);
        // 2× supersampled stills need no MSAA on top
        const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: renderer.getPixelRatio() >= 2 ? 0 : 4 });
        const c = new EffectComposer(renderer, rt);
        c.setPixelRatio(renderer.getPixelRatio());
        c.setSize(w, h);
        c.addPass(new RenderPass(scene, camera));
        const ao = new GTAOPass(scene, camera, w, h);
        ao.updateGtaoMaterial({ radius: studio ? 0.18 : 0.32, distanceExponent: 1.6, thickness: 1.2, scale: 1.05, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
        ao.blendIntensity = 1;
        c.addPass(ao);
        c.addPass(new OutputPass());
        BokehCtor = BokehPass;
        composer = c;
        framesSinceUpdate = 0;
        invalidate();
      })
      .catch(() => {
        // post-processing unavailable: plain renders still work
        composer = null;
        framesSinceUpdate = 0;
        invalidate();
        resolveFirst();
      });
  }

  /** Depth of field for macro stills; focus in metres from the camera. */
  function setDof(focus: number, aperture: number, maxblur: number) {
    if (!composer || !BokehCtor) return;
    if (!bokeh) {
      bokeh = new BokehCtor(scene, camera, { focus, aperture, maxblur });
      composer.insertPass(bokeh, composer.passes.length - 1);
    }
    const u = bokeh.uniforms as Record<string, { value: number }>;
    u.focus.value = focus;
    u.aperture.value = aperture;
    u.maxblur.value = maxblur;
    framesSinceUpdate = 0;
    invalidate();
  }

  /* ---------- resize ---------- */
  const resize = () => {
    const el = canvas.parentElement ?? canvas;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (!fovLocked) camera.fov = w / h < 0.9 ? 46 : 36;
    camera.updateProjectionMatrix();
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(w, h);
    if (studioAuto) frameStudio();
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement ?? canvas);
  resize();

  /* ---------- pointer: orbit, select, drag ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let down: { x: number; y: number; lx: number; ly: number; id: number; type: string; hit: ItemId | null; moved: boolean; drag: boolean; offset: THREE.Vector3 } | null = null;

  const pick = (cx: number, cy: number): { id: ItemId; point: THREE.Vector3 } | null => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const targets = ITEM_IDS.filter((id) => id !== "rug")
      .map((id) => items.get(id))
      .concat(items.get("rug"))
      .filter(Boolean) as THREE.Object3D[];
    const hits = ray.intersectObjects(targets, true).filter((h) => !h.object.userData.decal);
    if (!hits.length) return null;
    // prefer non-rug hits (rug is flat under everything)
    const hit = hits.find((h) => h.object.userData.item !== "rug") ?? hits[0];
    return { id: hit.object.userData.item as ItemId, point: hit.point };
  };
  const floorPoint = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const p = new THREE.Vector3();
    return ray.ray.intersectPlane(floorPlane, p) ? p : null;
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    override = null;
    const hit = pick(e.clientX, e.clientY);
    const drag = !!hit && hit.id === selected && e.pointerType !== "touch";
    const offset = new THREE.Vector3();
    if (drag) {
      const fp = floorPoint(e.clientX, e.clientY);
      const g = items.get(hit!.id)!;
      if (fp) offset.copy(g.position).sub(fp);
    }
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId, type: e.pointerType, hit: hit?.id ?? null, moved: false, drag, offset };
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) {
      if (e.pointerType === "mouse") {
        const hit = pick(e.clientX, e.clientY);
        canvas.style.cursor = hit ? (hit.id === selected ? "move" : "pointer") : "grab";
      }
      return;
    }
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    const mx = e.clientX - down.lx;
    const my = e.clientY - down.ly;
    down.lx = e.clientX;
    down.ly = e.clientY;
    if (!down.moved && Math.hypot(dx, dy) > 4) down.moved = true;
    if (!down.moved) return;
    opts.onInteract?.();
    if (down.drag && current) {
      const fp = floorPoint(e.clientX, e.clientY);
      if (fp) {
        fp.add(down.offset);
        opts.onPlace(selected, (fp.x + roomSize.w / 2) * 100, (fp.z + roomSize.d / 2) * 100);
      }
      return;
    }
    tweening = false;
    view.yaw -= mx * 0.006;
    if (e.pointerType === "mouse") view.pitch = Math.min(88 * DEG, Math.max(5 * DEG, view.pitch + my * 0.004));
    goal.yaw = view.yaw;
    goal.pitch = view.pitch;
    invalidate();
  };
  const onUp = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return;
    if (!down.moved && down.hit) opts.onSelect(down.hit);
    down = null;
  };
  const onCancel = () => {
    down = null;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  /* ---------- public API ---------- */
  function update(c: Config, sel: ItemId) {
    const prev = current;
    const presetChanged = !prev || prev.preset !== c.preset;
    if (presetChanged) buildPreset(c);
    if (!prev || prev.fabric !== c.fabric) setFabric(c.fabric);
    if (!prev || prev.wood !== c.wood) setWood(c.wood);
    if (!prev || prev.rug !== c.rug) setRug(c.rug);
    if (!prev) for (const id of ITEM_IDS) rebuildItem(id, c);
    else if (prev.layout !== c.layout) rebuildItem("sofa", c);
    const selChanged = sel !== selected || !prev || prev.layout !== c.layout;
    selected = sel;
    placeItems(c);
    placeSun(c);
    if (selChanged || presetChanged) updateRing(c);
    current = c;
    if (studio && (studioAuto || !override)) frameStudio();
    shadowsDirty = true;
    framesSinceUpdate = 0;
    invalidate();
  }

  function setView(v: ViewId, animate: boolean) {
    if (!current) return;
    if (studio) {
      if (studioAuto || !override) frameStudio();
      invalidate();
      return;
    }
    override = null;
    const g = viewParams(v, current);
    Object.assign(goal, g);
    if (!animate || reducedMotion) {
      Object.assign(view, g);
      tweening = false;
    } else {
      tweenFrom = { ...view };
      tweenStart = performance.now();
      tweening = true;
    }
    invalidate();
  }

  function orbit(deg: number) {
    tweenFrom = { ...view };
    goal.yaw = view.yaw + deg * DEG;
    goal.pitch = view.pitch;
    goal.distK = view.distK;
    goal.ty = view.ty;
    if (reducedMotion) {
      view.yaw = goal.yaw;
      tweening = false;
    } else {
      tweenStart = performance.now();
      tweening = true;
    }
    invalidate();
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onCancel);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    scene.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    for (const t of texCache.values()) t.dispose();
    for (const m of [...Object.values(mats), ...Object.values(roomMats), studioMat]) (m as THREE.Material).dispose();
    composer?.dispose();
    envRT.dispose();
    renderer.dispose();
  }

  return {
    update,
    setView,
    orbit,
    setReducedMotion: (v) => (reducedMotion = v),
    lookFrom: (pos, target, fov) => {
      override = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...target) };
      studioAuto = false;
      if (fov) {
        camera.fov = fov;
        fovLocked = true;
        camera.updateProjectionMatrix();
      }
      framesSinceUpdate = 0;
      invalidate();
    },
    setDof,
    studioSetup: (o) => {
      Object.assign(studioFrame, o.frame ?? {});
      Object.assign(studioKey, o.key ?? {});
      if (studio) {
        placeStudioLights();
        frameStudio();
        shadowsDirty = true;
        framesSinceUpdate = 0;
        invalidate();
      }
    },
    whenIdle: () =>
      new Promise<void>((r) => {
        if (!raf && framesSinceUpdate >= 2 && (!fxPending || composer)) r();
        else idleWaiters.push(r);
      }),
    dispose,
    firstFrame,
    info: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
    }),
  };
}
