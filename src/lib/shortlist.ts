"use client";

/**
 * Shortlist, sample bag and saved rooms. Kept only in this browser's
 * localStorage — nothing is sent anywhere. Every storage access is guarded
 * so private windows / blocked storage still render (the list is then
 * session-only, in memory).
 */
import { useSyncExternalStore } from "react";
import { FABRICS, RUGS, WOODS } from "./catalog";
import { productBySlug, type Finish } from "./products";

export interface ShortlistItem {
  slug: string;
  finish: Finish;
}
export interface SampleItem {
  kind: "fabric" | "wood" | "rug";
  id: string;
}
export interface SavedRoom {
  query: string;
  ref: string;
}
export interface ShortlistState {
  items: ShortlistItem[];
  samples: SampleItem[];
  rooms: SavedRoom[];
}

export const MAX_SAMPLES = 6;
export const MAX_ROOMS = 6;
const KEY = "sahn.shortlist.v1";
const EMPTY: ShortlistState = { items: [], samples: [], rooms: [] };

let state: ShortlistState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const validSample = (s: SampleItem) =>
  (s.kind === "fabric" && FABRICS.some((x) => x.id === s.id)) || (s.kind === "wood" && WOODS.some((x) => x.id === s.id)) || (s.kind === "rug" && RUGS.some((x) => x.id === s.id));

function sanitise(raw: unknown): ShortlistState {
  if (!raw || typeof raw !== "object") return EMPTY;
  const r = raw as Partial<ShortlistState>;
  const items = Array.isArray(r.items) ? r.items.filter((i) => i && typeof i.slug === "string" && productBySlug(i.slug)).map((i) => ({ slug: i.slug, finish: { ...(i.finish ?? {}) } })) : [];
  const samples = Array.isArray(r.samples) ? r.samples.filter((s) => s && validSample(s)).slice(0, MAX_SAMPLES) : [];
  const rooms = Array.isArray(r.rooms) ? r.rooms.filter((x) => x && typeof x.query === "string" && x.query.startsWith("room=") && typeof x.ref === "string").slice(0, MAX_ROOMS) : [];
  return { items, samples, rooms };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const s = window.localStorage.getItem(KEY);
    if (s) state = sanitise(JSON.parse(s));
  } catch {
    /* storage unavailable: keep in-memory */
  }
  try {
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      try {
        state = sanitise(e.newValue ? JSON.parse(e.newValue) : null);
      } catch {
        state = EMPTY;
      }
      emit();
    });
  } catch {
    /* ignore */
  }
}

function emit() {
  for (const l of listeners) l();
}

function commit(next: ShortlistState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: keep in-memory */
  }
  emit();
}

const sameFinish = (a: Finish, b: Finish) => a.fabric === b.fabric && a.wood === b.wood && a.rug === b.rug;

export const shortlist = {
  get: () => {
    load();
    return state;
  },
  subscribe(l: () => void) {
    load();
    listeners.add(l);
    return () => listeners.delete(l);
  },
  has(slug: string, finish: Finish) {
    return shortlist.get().items.some((i) => i.slug === slug && sameFinish(i.finish, finish));
  },
  toggle(slug: string, finish: Finish): boolean {
    const s = shortlist.get();
    if (shortlist.has(slug, finish)) {
      commit({ ...s, items: s.items.filter((i) => !(i.slug === slug && sameFinish(i.finish, finish))) });
      return false;
    }
    commit({ ...s, items: [...s.items, { slug, finish }] });
    return true;
  },
  removeAt(index: number) {
    const s = shortlist.get();
    commit({ ...s, items: s.items.filter((_, i) => i !== index) });
  },
  hasSample(kind: SampleItem["kind"], id: string) {
    return shortlist.get().samples.some((x) => x.kind === kind && x.id === id);
  },
  /** returns "added" | "removed" | "full" */
  toggleSample(kind: SampleItem["kind"], id: string): "added" | "removed" | "full" {
    const s = shortlist.get();
    if (shortlist.hasSample(kind, id)) {
      commit({ ...s, samples: s.samples.filter((x) => !(x.kind === kind && x.id === id)) });
      return "removed";
    }
    if (s.samples.length >= MAX_SAMPLES) return "full";
    commit({ ...s, samples: [...s.samples, { kind, id }] });
    return "added";
  },
  saveRoom(query: string, ref: string): "added" | "exists" | "full" {
    const s = shortlist.get();
    if (s.rooms.some((r) => r.query === query)) return "exists";
    if (s.rooms.length >= MAX_ROOMS) return "full";
    commit({ ...s, rooms: [...s.rooms, { query, ref }] });
    return "added";
  },
  removeRoom(index: number) {
    const s = shortlist.get();
    commit({ ...s, rooms: s.rooms.filter((_, i) => i !== index) });
  },
  clear() {
    commit(EMPTY);
  },
};

export function useShortlist(): ShortlistState {
  return useSyncExternalStore(shortlist.subscribe, shortlist.get, () => EMPTY);
}

export const shortlistCount = (s: ShortlistState) => s.items.length + s.samples.length + s.rooms.length;
