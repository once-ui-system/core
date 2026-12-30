import { useEffect, useState } from "react";
import { useReduceMotion } from "../useReduceMotion";

export interface GaugeLine {
  /** How many ticks. Default 48. */
  count?: number;
  /** A tick's thickness. Default 3. */
  width?: number;
  /** A tick's length. Default 40. */
  length?: number;
}

export type GaugeTone = "success" | "neutral" | "warning" | "danger";

/** Core's hue ramps: blue to green, orange to yellow, red to orange. */
export function resolveHueRange(
  tone?: GaugeTone,
  hueRange?: [number, number],
): [number, number] | undefined {
  if (hueRange) return hueRange;
  if (tone === "danger") return [0, 30];
  if (tone === "neutral" || tone === "warning") return [30, 60];
  return tone === "success" ? [200, 120] : undefined;
}

/** The ramp's colour at `t`, 0 to 1 across the gauge. */
export const hueAt = ([from, to]: [number, number], t: number) =>
  `hsl(${Math.round(from + (to - from) * t)}, 100%, 50%)`;

/** How many ticks are lit; they light up one by one when the value changes. */
export function useLitTicks(value: number, count: number): number {
  const reduceMotion = useReduceMotion();
  const target = Math.floor((Math.min(100, Math.max(0, value)) / 100) * count);
  const [lit, setLit] = useState(target);
  useEffect(() => {
    if (lit === target) return;
    if (reduceMotion) return setLit(target);
    const timer = setTimeout(() => setLit(lit + (target > lit ? 1 : -1)), 20);
    return () => clearTimeout(timer);
  }, [lit, target, reduceMotion]);
  return lit;
}
