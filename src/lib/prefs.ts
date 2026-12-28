import { useSyncExternalStore } from "react";

export type Prefs = { dark: boolean; contrast: boolean; fontSize: number; rate: number };

const KEY = "caminho.prefs";
export const FONT_MIN = 15;
export const FONT_MAX = 28;

function load(): Prefs {
  const base: Prefs = { dark: false, contrast: false, fontSize: 18, rate: 1 };
  try {
    return { ...base, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Prefs>) };
  } catch {
    return base;
  }
}

let prefs = load();
const listeners = new Set<() => void>();

export function applyPrefs() {
  const root = document.documentElement;
  root.classList.toggle("dark", prefs.dark);
  root.classList.toggle("contrast", prefs.contrast);
}

export function setPrefs(change: Partial<Prefs>) {
  prefs = { ...prefs, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // sem armazenamento: vale só até fechar
  }
  applyPrefs();
  listeners.forEach((l) => l());
}

export function usePrefs() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => prefs,
  );
}
