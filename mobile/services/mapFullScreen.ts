import { useSyncExternalStore } from "react";

/**
 * Whether the temple map is filling the screen. The map screen sets it and
 * the tab bar reads it (app/(tabs)/_layout.tsx): the bar belongs to a
 * navigator above the map, so the map cannot hide it by itself.
 */
let full = false;
const listeners = new Set<() => void>();

export function setMapFullScreen(next: boolean): void {
  if (next === full) return;
  full = next;
  for (const listener of listeners) listener();
}

export function isMapFullScreen(): boolean {
  return full;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useMapFullScreen(): boolean {
  return useSyncExternalStore(subscribe, isMapFullScreen, isMapFullScreen);
}
