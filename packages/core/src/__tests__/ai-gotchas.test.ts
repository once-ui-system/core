import { describe, expect, it } from "vitest";
import gotchas from "../../ai/tooling/gotchas.json";
import spec from "../../ai/tooling/spec.json";

/**
 * A gotcha is one rule an agent reads next to the components it names. A
 * component name the spec does not have points the agent at nothing. The 2.1
 * behaviour fixes keep their notes so agents stop writing the workarounds
 * (toast refs, remount keys, local pickers) the apps carried, worded as what to
 * do now: a "Fixed in" history lesson costs every bundle bytes and teaches
 * nothing.
 */
type Gotcha = { rule: string; components: string[] };
const entries = Object.entries(gotchas as Record<string, Gotcha>);
const components = spec.components as unknown as Record<string, unknown>;

describe("ai gotchas", () => {
  it.each(entries)("%s is one rule naming components the spec has", (_, gotcha) => {
    expect(typeof gotcha.rule).toBe("string");
    expect(gotcha.rule).not.toMatch(/\n/);
    expect(gotcha.components.length).toBeGreaterThan(0);
    expect(gotcha.components.filter((name) => !components[name])).toEqual([]);
  });

  it.each([
    "Toast.stable",
    "NumberInput.value",
    "Select.closed",
    "Button.trigger",
    "Dropdown.contents",
  ])("%s keeps its note, worded as what to do", (id) => {
    expect((gotchas as Record<string, Gotcha>)[id]?.rule).toBeTruthy();
  });

  it("words no rule as version history", () => {
    expect(entries.filter(([, g]) => /^Fixed in/.test(g.rule)).map(([id]) => id)).toEqual([]);
  });
});
