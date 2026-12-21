/**
 * Joins class names, as clsx did: strings and numbers are kept, objects add
 * each key whose value is truthy, arrays are read through, and everything
 * falsy is dropped. Kept in the package so it needs no dependency.
 */
export type ClassValue =
  | ClassValue[]
  | Record<string, unknown>
  | string
  | number
  | boolean
  | null
  | undefined;

function toClass(value: ClassValue): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (!value || typeof value !== "object") return "";
  let out = "";
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!item) continue;
      const name = toClass(item);
      if (name) out = out ? `${out} ${name}` : name;
    }
    return out;
  }
  for (const key in value) {
    if (value[key]) out = out ? `${out} ${key}` : key;
  }
  return out;
}

export function cx(...values: ClassValue[]): string {
  let out = "";
  for (const value of values) {
    if (!value) continue;
    const name = toClass(value);
    if (name) out = out ? `${out} ${name}` : name;
  }
  return out;
}

export default cx;
