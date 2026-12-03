"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

/** Decide se vale carregar o 3D neste aparelho. */
export function canUse3D(): { ok: boolean; motivo?: string } {
  if (typeof window === "undefined") return { ok: false, motivo: "servidor" };
  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return { ok: false, motivo: "economia de dados ligada" };
  if (/(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return { ok: false, motivo: "conexão lenta" };
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 2) return { ok: false, motivo: "pouca memória" };
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return { ok: false, motivo: "sem WebGL" };
  } catch {
    return { ok: false, motivo: "sem WebGL" };
  }
  return { ok: true };
}
