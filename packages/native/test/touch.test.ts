import { describe, expect, it } from "vitest";
import { createTheme, defaultSettings } from "../src";
import { touchSlop } from "../src/components/touch";

describe("touchSlop", () => {
  const phone = createTheme({ ...defaultSettings, theme: "light" }, 390);
  const tablet = createTheme({ ...defaultSettings, theme: "light" }, 900);

  it("grows a small control to core's touch target, never under 44pt", () => {
    // max(2.75rem, 44px): 44pt at the 16pt phone rem; a 24pt control gets 10pt each side.
    expect(touchSlop(phone, 24)).toEqual({ top: 10, bottom: 10, left: 10, right: 10 });
    const small = createTheme({ ...defaultSettings, theme: "light", mobileSize: "13" }, 390);
    expect(touchSlop(small, 24)).toEqual({ top: 10, bottom: 10, left: 10, right: 10 });
    expect(touchSlop(tablet, 24, Number.POSITIVE_INFINITY)).toEqual({
      top: 10,
      bottom: 10,
      left: 0,
      right: 0,
    });
  });

  it("leaves a control that is already big enough alone", () => {
    expect(touchSlop(tablet, 48)).toBeUndefined();
  });
});
