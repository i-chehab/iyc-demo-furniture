"use client";

import { useSyncExternalStore } from "react";

/** Fired whenever this app rewrites the query string with history.replaceState. */
export const URL_EVENT = "sahn:url";

function subscribe(cb: () => void) {
  window.addEventListener(URL_EVENT, cb);
  window.addEventListener("popstate", cb);
  window.addEventListener("hashchange", cb);
  return () => {
    window.removeEventListener(URL_EVENT, cb);
    window.removeEventListener("popstate", cb);
    window.removeEventListener("hashchange", cb);
  };
}

/** Current `location.search` ("" on the server and during hydration). */
export function useSearch(): string {
  return useSyncExternalStore(subscribe, () => window.location.search, () => "");
}

/** Current `location.hash` ("" on the server and during hydration). */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => "");
}

export function useOrigin(): string {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
}

/** Replace the query string (no navigation, no history entry) and notify listeners. */
export function replaceSearch(qs: string) {
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs.replace(/^\?/, "")}` : ""}${window.location.hash}`);
  window.dispatchEvent(new Event(URL_EVENT));
}

export function notifyUrl() {
  window.dispatchEvent(new Event(URL_EVENT));
}
