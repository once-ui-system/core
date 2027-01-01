// Copied from packages/core/src/internal/labels.ts: labels merge on the phone as on the web.
import { isValidElement } from "react";

/** A nested group of labels rather than a label: not a string, function or element. */
const isGroup = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) && !isValidElement(value);

/** Labels over their defaults, at any depth, skipping any given as `undefined`. */
export function mergeLabels<L extends object>(defaults: L, labels?: object): L {
  if (!labels) return defaults;
  const merged = { ...(defaults as Record<string, unknown>) };
  for (const [key, value] of Object.entries(labels)) {
    if (value === undefined) continue;
    const base = merged[key];
    merged[key] = isGroup(base) && isGroup(value) ? mergeLabels(base, value) : value;
  }
  return merged as L;
}
