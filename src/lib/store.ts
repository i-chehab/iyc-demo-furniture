"use client";

import { useSyncExternalStore } from "react";
import type { ItemId } from "./catalog";
import { notifyUrl } from "./url";
import { clampAll, clampPlacement, decodeConfig, defaultConfig, encodeConfig, type Config } from "./state";

export interface StoreState {
  config: Config;
  selected: ItemId;
  /** true once the URL has been read on the client */
  hydrated: boolean;
  /** last polite announcement for screen readers */
  announcement: string;
  /** monotonically increasing; scene uses it to re-apply the camera view */
  viewNonce: number;
}

const SERVER_STATE: StoreState = {
  config: defaultConfig("courtyard"),
  selected: "sofa",
  hydrated: false,
  announcement: "",
  viewNonce: 0,
};

let state: StoreState = SERVER_STATE;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

/** Non-configuration flags that must survive URL rewrites (fallback / still-render modes). */
const KEEP = ["gl", "render"];

function writeUrl(c: Config) {
  if (typeof window === "undefined") return;
  const cur = new URLSearchParams(window.location.search);
  const extra = KEEP.filter((k) => cur.has(k))
    .map((k) => `&${k}=${encodeURIComponent(cur.get(k) ?? "")}`)
    .join("");
  const url = `${window.location.pathname}?${encodeConfig(c)}${extra}${window.location.hash}`;
  window.history.replaceState(window.history.state, "", url);
  notifyUrl();
}

export const store = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** Read URL once on the client (after hydration to avoid mismatches). */
  hydrateFromUrl() {
    if (state.hydrated) return;
    const fromUrl = decodeConfig(window.location.search);
    state = { ...state, config: fromUrl ?? state.config, hydrated: true, viewNonce: state.viewNonce + 1 };
    if (fromUrl) writeUrl(fromUrl); // normalise (clamped) values back into the URL
    emit();
  },
  setConfig(patch: Partial<Config>, announcement?: string) {
    const next = clampAll({ ...state.config, ...patch });
    state = {
      ...state,
      config: next,
      announcement: announcement ?? state.announcement,
      viewNonce: patch.view ? state.viewNonce + 1 : state.viewNonce,
    };
    writeUrl(next);
    emit();
  },
  applyPreset(preset: Config["preset"], announcement?: string) {
    const next = defaultConfig(preset);
    state = { ...state, config: next, announcement: announcement ?? "", viewNonce: state.viewNonce + 1 };
    writeUrl(next);
    emit();
  },
  moveItem(id: ItemId, dx: number, dz: number, dr = 0): { blocked: boolean } {
    const c = state.config;
    const cur = c.items[id];
    const wanted = { x: cur.x + dx, z: cur.z + dz, r: cur.r + dr };
    const placed = clampPlacement(id, wanted, c);
    const blocked = (dx !== 0 && placed.x !== Math.round(wanted.x)) || (dz !== 0 && placed.z !== Math.round(wanted.z));
    state = { ...state, config: { ...c, items: { ...c.items, [id]: placed } } };
    writeUrl(state.config);
    emit();
    return { blocked };
  },
  placeItem(id: ItemId, x: number, z: number) {
    const c = state.config;
    const placed = clampPlacement(id, { x, z, r: c.items[id].r }, c);
    state = { ...state, config: { ...c, items: { ...c.items, [id]: placed } } };
    writeUrl(state.config);
    emit();
  },
  select(id: ItemId) {
    if (state.selected === id) return;
    state = { ...state, selected: id };
    emit();
  },
  announce(msg: string) {
    state = { ...state, announcement: msg };
    emit();
  },
  reapplyView() {
    state = { ...state, viewNonce: state.viewNonce + 1 };
    emit();
  },
};

export function useStore<T>(selector: (s: StoreState) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(state),
    () => selector(SERVER_STATE),
  );
}

export function shareUrl(locale: string): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/${locale}/planner/?${encodeConfig(state.config)}`;
}
