import {
  FABRIC_IDS,
  ITEM_IDS,
  LAYOUT_IDS,
  LIGHT_IDS,
  PRESET_IDS,
  RUG_IDS,
  VIEW_IDS,
  WOOD_IDS,
  PRESETS,
  footprint,
  type FabricId,
  type ItemId,
  type LayoutId,
  type LightId,
  type Placement,
  type PresetId,
  type RugId,
  type ViewId,
  type WoodId,
  byId,
} from "./catalog";

export interface Config {
  preset: PresetId;
  fabric: FabricId;
  wood: WoodId;
  rug: RugId;
  light: LightId;
  layout: LayoutId;
  view: ViewId;
  items: Record<ItemId, Placement>;
}

/** Gap kept between a footprint and the inner wall face (cm). */
export const WALL_GAP = 2;
export const STEP_CM = 10;
export const STEP_LARGE_CM = 50;
export const ROTATE_STEP = 15;

export function presetOf(c: Pick<Config, "preset">) {
  return byId(PRESETS, c.preset);
}

export function defaultConfig(preset: PresetId = "courtyard"): Config {
  const p = byId(PRESETS, preset);
  const items = Object.fromEntries(ITEM_IDS.map((id) => [id, { ...p.defaults.items[id] }])) as Record<ItemId, Placement>;
  const base: Config = {
    preset: p.id,
    fabric: p.defaults.fabric,
    wood: p.defaults.wood,
    rug: p.defaults.rug,
    light: p.defaults.light,
    layout: p.defaults.layout,
    view: p.defaults.view,
    items,
  };
  return clampAll(base);
}

const norm = (deg: number) => {
  const snapped = Math.round(deg / ROTATE_STEP) * ROTATE_STEP;
  return ((snapped % 360) + 360) % 360;
};

/** Half extents of the axis-aligned box around a rotated footprint. */
export function halfExtents(item: ItemId, layout: LayoutId, r: number) {
  const f = footprint(item, layout);
  const a = (r * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  return { hx: (c * f.w + s * f.d) / 2, hz: (s * f.w + c * f.d) / 2 };
}

/**
 * Keep a placement fully inside the room. If an item is larger than the room
 * along an axis (cannot happen with the shipped presets) it is centred.
 */
export function clampPlacement(item: ItemId, p: Placement, c: Pick<Config, "layout" | "preset">): Placement {
  const room = presetOf(c).room;
  const r = norm(p.r);
  const { hx, hz } = halfExtents(item, c.layout, r);
  const minX = hx + WALL_GAP;
  const maxX = room.w - hx - WALL_GAP;
  const minZ = hz + WALL_GAP;
  const maxZ = room.d - hz - WALL_GAP;
  const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  return {
    x: Math.round(clamp(Number.isFinite(p.x) ? p.x : room.w / 2, minX, maxX)),
    z: Math.round(clamp(Number.isFinite(p.z) ? p.z : room.d / 2, minZ, maxZ)),
    r,
  };
}

export function clampAll(c: Config): Config {
  const items = { ...c.items };
  for (const id of ITEM_IDS) items[id] = clampPlacement(id, items[id], c);
  return { ...c, items };
}

export function isInside(item: ItemId, c: Config): boolean {
  const room = presetOf(c).room;
  const p = c.items[item];
  const { hx, hz } = halfExtents(item, c.layout, p.r);
  return p.x - hx >= 0 && p.x + hx <= room.w && p.z - hz >= 0 && p.z + hz <= room.d;
}

/* ---------------- URL encoding ---------------- */

const pick = <T extends string>(list: readonly T[], v: string | null, fallback: T): T =>
  v && (list as readonly string[]).includes(v) ? (v as T) : fallback;

export function encodeConfig(c: Config): string {
  const q = new URLSearchParams();
  q.set("room", c.preset);
  q.set("fabric", c.fabric);
  q.set("wood", c.wood);
  q.set("rug", c.rug);
  q.set("light", c.light);
  q.set("sofa", c.layout);
  q.set("view", c.view);
  q.set("at", ITEM_IDS.map((id) => `${c.items[id].x}.${c.items[id].z}.${c.items[id].r}`).join("_"));
  return q.toString();
}

/** Parse untrusted query strings; anything invalid falls back to preset defaults, positions are clamped. */
export function decodeConfig(search: string): Config | null {
  const q = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (!q.has("room")) return null;
  const preset = pick(PRESET_IDS, q.get("room"), "courtyard");
  const d = defaultConfig(preset);
  const c: Config = {
    preset,
    fabric: pick(FABRIC_IDS, q.get("fabric"), d.fabric),
    wood: pick(WOOD_IDS, q.get("wood"), d.wood),
    rug: pick(RUG_IDS, q.get("rug"), d.rug),
    light: pick(LIGHT_IDS, q.get("light"), d.light),
    layout: pick(LAYOUT_IDS, q.get("sofa"), d.layout),
    view: pick(VIEW_IDS, q.get("view"), d.view),
    items: { ...d.items },
  };
  const at = (q.get("at") ?? "").split("_");
  ITEM_IDS.forEach((id, i) => {
    const parts = (at[i] ?? "").split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && Math.abs(n) < 100000)) {
      c.items[id] = { x: parts[0], z: parts[1], r: parts[2] };
    }
  });
  return clampAll(c);
}

export function configsEqual(a: Config, b: Config) {
  return encodeConfig(a) === encodeConfig(b);
}

/** Fictional reference code — not an order number or SKU. */
export function referenceCode(c: Config): string {
  const s = encodeConfig(c);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `SAHN-${c.preset.slice(0, 3).toUpperCase()}-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(0, 6)}`;
}
