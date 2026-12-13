"use client";

import { useEffect, useState } from "react";

/**
 * A phone: a touch screen at or below the `s` breakpoint (768px, where Sidebar
 * turns into a drawer). There a panel that floats beside its trigger on a
 * desktop opens as a bottom sheet instead. False on the server and before the
 * first effect, so the first paint matches the server's.
 */
export const PHONE_QUERY = "(max-width: 768px) and (pointer: coarse)";

export function useIsPhone(enabled = true): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || !window.matchMedia) {
      setPhone(false);
      return;
    }
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, [enabled]);
  return phone;
}
