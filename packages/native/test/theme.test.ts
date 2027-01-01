import { describe, expect, it } from "vitest";
import { createTheme, defaultSettings, resolveTokens, withAlpha } from "../src/theme";
import { cssLength } from "../src/theme/typography";

const dark = { ...defaultSettings, theme: "dark" as const };

describe("theme", () => {
  it("follows the cascade: brand, theme and solid all apply", () => {
    const t = resolveTokens({ ...dark, brand: "emerald", solid: "color" }, 1280);
    const base = resolveTokens(dark, 1280);
    expect(t["brand-solid-strong"]).toBe(t["scheme-emerald-500"]);
    // Core's default solid is "contrast": a neutral solid, not the brand.
    expect(base["brand-solid-strong"]).toBe(base["scheme-gray-1000"]);
  });

  it("draws glass as translucent", () => {
    for (const theme of ["dark", "light"] as const) {
      const surfaceTokens = (surface: "filled" | "translucent" | "glass") =>
        Object.fromEntries(
          Object.entries(resolveTokens({ ...dark, theme, surface }, 390)).filter(
            ([name]) => !name.startsWith("floating-"),
          ),
        );
      expect(surfaceTokens("glass")).toEqual(surfaceTokens("translucent"));
      expect(surfaceTokens("glass")).not.toEqual(surfaceTokens("filled"));
    }
  });

  it("resolves translucent references: light alphas are step 400, dark step 600", () => {
    const light = resolveTokens({ ...defaultSettings, theme: "light" }, 400);
    const dark = resolveTokens({ ...defaultSettings, theme: "dark" }, 400);
    const step = (theme: Record<string, unknown>, n: number) =>
      String(theme[`function-neutral-${n}`]).slice(0, 7);
    expect(light["neutral-alpha-weak"]).toBe(`${step(light, 400)}26`);
    expect(light["neutral-alpha-medium"]).toBe(`${step(light, 400)}4d`);
    expect(light["neutral-alpha-strong"]).toBe(`${step(light, 400)}80`);
    expect(String(dark["neutral-alpha-strong"]).slice(0, 7)).toBe(step(dark, 600));
  });

  it("scales a colour's own alpha by a translucent reference", () => {
    expect(withAlpha("#808080", 0.5)).toBe("#80808080");
    expect(withAlpha("#80808080", 0.5)).toBe("#80808040");
    expect(withAlpha("1rem", 0.5)).toBeUndefined();
  });

  it("uses the phone breakpoint and root size on narrow screens", () => {
    const phone = createTheme(dark, 390);
    const desktop = createTheme(dark, 1440);
    expect(phone.rem).toBe(16);
    expect(desktop.rem).toBe(16);
    // responsive-space-m is static-space-24 on desktop, static-space-12 on phones.
    expect(desktop.space("m")).toBe(24);
    expect(phone.space("m")).toBe(12);
    expect(createTheme({ ...dark, mobileSize: "17" }, 390).rem).toBe(17);
  });

  it("scales spacing with `scaling`", () => {
    expect(createTheme({ ...dark, scaling: "110" }, 1440).space("16")).toBeCloseTo(17.6);
  });

  it("reads radius from the border style", () => {
    expect(createTheme({ ...dark, border: "sharp" }, 1440).radius("l")).toBe(0);
    expect(createTheme({ ...dark, border: "rounded" }, 1440).radius("l")).toBe(24);
  });

  describe("a type scale of your own", () => {
    const typography = {
      display: {
        weight: { strong: 700 },
        letterSpacing: "-0.03em",
        xl: { size: 72, m: { size: 56 }, s: { size: "clamp(2rem, 10vw, 3rem)" } },
      },
      body: { m: { lineHeight: 1.6 }, l: { size: 20 }, s: { size: "nonsense" } },
    };
    const at = (width: number) => createTheme(dark, width, {}, undefined, {}, typography);

    it("sets size, height, weight and spacing, and narrows with the screen", () => {
      expect(at(1440).text("display-strong-xl")).toMatchObject({
        fontSize: 72,
        lineHeight: 72,
        fontWeight: "700",
      });
      expect(at(1440).text("display-strong-xl").letterSpacing).toBeCloseTo(-2.16);
      expect(at(900).text("display-strong-xl").fontSize).toBe(56);
      expect(at(390).text("display-strong-xl").fontSize).toBe(39);
      expect(at(390).text("display-strong-xl").lineHeight).toBe(39);
    });

    it("takes a line height alone, the usual ratio for a size alone, and keeps the rest", () => {
      expect(at(1440).text("body-default-m")).toMatchObject({ fontSize: 16, lineHeight: 25.6 });
      expect(at(1440).text("body-default-l").lineHeight).toBeCloseTo(26.6);
      const plain = createTheme(dark, 1440);
      expect(at(1440).text("body-default-s")).toEqual(plain.text("body-default-s"));
      expect(at(1440).text("heading-strong-m")).toEqual(plain.text("heading-strong-m"));
    });

    it("lays a scope's scale over the one around it", () => {
      const app = at(1440);
      const own = { display: { xl: { letterSpacing: "0em" } } };
      const scope = createTheme(dark, 1440, {}, undefined, {}, own, app.typography);
      expect(scope.text("display-strong-xl")).toMatchObject({ fontSize: 72, fontWeight: "700" });
      expect(scope.text("display-strong-xl").letterSpacing).toBeUndefined();
    });

    it("reads lengths as CSS does", () => {
      const context = { rem: 16, width: 400, em: 20 };
      expect(cssLength("clamp(1rem, 2vw + 1rem, 3rem)", context)).toBe(24);
      expect(cssLength("min(10px, 1em)", context)).toBe(10);
      expect(cssLength("calc(1rem - 2px)", context)).toBe(14);
      for (const bad of ["", "1rem 2px", "10", "var(--x)", "clamp(1rem, 2vh, 3rem)"])
        expect(cssLength(bad, context)).toBeUndefined();
    });
  });

  it("builds text styles like core's font classes", () => {
    const t = createTheme(dark, 1440, { heading: "Geist" });
    expect(t.text("display-strong-xl")).toMatchObject({
      fontSize: 80,
      lineHeight: 80,
      fontWeight: "600",
      fontFamily: "Geist",
      letterSpacing: -4,
    });
    expect(t.text("body-default-m")).toMatchObject({
      fontSize: 16,
      lineHeight: 24,
      fontWeight: "300",
    });
  });

  it("turns shadows into boxShadow plus platform fallbacks", () => {
    const s = createTheme(dark, 1440).shadow("m");
    expect(s.boxShadow).toMatch(/^0px 0px 2px 0px #0000001f, /);
    expect(s.elevation).toBeGreaterThan(0);
  });
});

describe("custom scales keep their alpha", () => {
  it("turns rgba() and oklch() alpha steps into 8-digit hex, not opaque", async () => {
    const { customSchemeTokens, toHex } = await import("../src/theme/colorScheme");
    expect(toHex("rgba(144,134,123,0.15)")).toMatch(/^#[0-9a-f]{6}26$/);
    expect(toHex("rgb(144 134 123 / 30%)")).toMatch(/^#[0-9a-f]{6}4d$/);
    expect(toHex("oklch(0.6 0.02 70 / 0.5)")).toMatch(/^#[0-9a-f]{6}80$/);
    expect(toHex("rgb(144,134,123)")).toMatch(/^#[0-9a-f]{6}$/);
    const tokens = customSchemeTokens(
      {},
      { neutral: { 600: "rgb(144,134,123)", "600-15": "rgba(144,134,123,0.15)" } },
    );
    expect(tokens["scheme-neutral-600-15"]).toMatch(/26$/);
    // The steps left out are still made from 600.
    expect(tokens["scheme-neutral-600-30"]).toMatch(/4d$/);
  });
});
