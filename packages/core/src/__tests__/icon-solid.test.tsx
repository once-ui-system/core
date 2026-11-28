/**
 * The solid set is an opt-in entry (`@once-ui-system/core/icons/solid`):
 * `<Icon variant="solid">` draws it once an app registers it on IconProvider,
 * and falls back to the line icon otherwise. Cut-outs are masks, not paint.
 */
import type React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Icon } from "../components/Icon";
import { IconProvider } from "../contexts/IconProvider";
import { iconLibrary } from "../icons";
import { solidIconLibrary } from "../icons/solid";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("solid icons", () => {
  it("has a solid version of every built-in icon", () => {
    expect(Object.keys(solidIconLibrary).sort()).toEqual(Object.keys(iconLibrary).sort());
  });

  it("draws the line icon unless solid is registered", () => {
    const line = html(<Icon name="home" />);
    expect(html(<Icon name="home" variant="solid" />)).toBe(line);
  });

  it("draws the solid icon once registered", () => {
    const line = html(<Icon name="home" />);
    const solid = html(
      <IconProvider solidIcons={solidIconLibrary}>
        <Icon name="home" variant="solid" />
      </IconProvider>,
    );
    expect(solid).not.toBe(line);
    expect(solid).toContain('fill="currentColor"');
  });

  it("cuts details out with a mask, never a background colour", () => {
    const solid = html(
      <IconProvider solidIcons={solidIconLibrary}>
        <Icon name="accessibility" variant="solid" />
        <Icon name="accessibility" variant="solid" />
      </IconProvider>,
    );
    expect(solid).not.toContain("--icon-knock");
    expect(solid).not.toContain("data-knock");
    const ids = [...solid.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(solid).toContain(`mask="url(#${id})"`);
  });

  it("keeps the solid set out of the main entry", async () => {
    const { readFileSync } = await import("node:fs");
    const index = readFileSync(`${process.cwd()}/src/index.ts`, "utf8");
    expect(index).not.toMatch(/icons\/solid|solidData/);
  });
});
