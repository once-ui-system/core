import { describe, expect, it } from "vitest";
import { WORDS } from "../src/labels/words";
import { ar } from "../src/locales/ar";
import { de } from "../src/locales/de";
import { es } from "../src/locales/es";
import { fr } from "../src/locales/fr";
import { hu } from "../src/locales/hu";

type Words = Record<string, unknown>;
const PACKS = { ar, de, es, fr, hu } as unknown as Record<string, Words>;
const CORE = new URL("../../core/src/locales", import.meta.url).pathname;

/** Every word by its path: `chat.status.sent`. */
const flatten = (group: Words, at = ""): [string, unknown][] =>
  Object.entries(group).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? flatten(value as Words, `${at}${key}.`)
      : [[`${at}${key}`, value] as [string, unknown]],
  );
const keys = (group: Words) => flatten(group).map(([key]) => key);

// Announcements take one object, everything else plain values.
const ARGS: Record<string, unknown[]> = {
  "sortable.lifted": [{ item: "A", position: 1, total: 3 }],
  "sortable.moved": [{ item: "A", position: 1, total: 3, list: "B" }],
  "sortable.dropped": [{ item: "A", position: 1, total: 3, list: "B" }],
  "sortable.cancelled": [{ item: "A", position: 1, total: 3 }],
};
const say = (key: string, word: unknown) =>
  typeof word === "function" ? word(...(ARGS[key] ?? [2, 3, 4, 5])) : word;

describe.each(Object.keys(PACKS))("locale pack %s", (locale) => {
  const pack = PACKS[locale];

  it("translates every word the components write", () => {
    expect(keys(pack)).toEqual(expect.arrayContaining(keys(WORDS as unknown as Words)));
    expect(keys(pack).sort()).toEqual(keys(PACKS.hu).sort());
    for (const [key, word] of flatten(pack)) {
      const said = say(key, word);
      expect(said, key).toBeTypeOf("string");
      expect(said, key).not.toMatch(/undefined|\[object/);
    }
  });

  it("says what core's pack says", async () => {
    // By path, so the type check does not follow core's web components.
    const core = (await import(`${CORE}/${locale}.ts`)).default as Words;
    const web = new Map(flatten(core));
    for (const [key, word] of flatten(pack)) {
      // Core's mentions the Escape key.
      if (!web.has(key) || key === "confirmButton.armed") continue;
      expect(say(key, word), key).toBe(say(key, web.get(key)));
    }
  });
});
