import { afterEach, describe, expect, it, vi } from "vitest";
import { haptic } from "../utils/haptic";

const setVibrate = (fn: unknown) =>
  Object.defineProperty(navigator, "vibrate", { configurable: true, writable: true, value: fn });

afterEach(() => {
  document.documentElement.removeAttribute("data-haptics");
  setVibrate(undefined);
  delete (window as { Capacitor?: unknown }).Capacitor;
});

describe("haptic", () => {
  it("vibrates with a pattern per kind where the Vibration API exists", () => {
    const vibrate = vi.fn();
    setVibrate(vibrate);
    haptic("selection");
    haptic("success");
    expect(vibrate).toHaveBeenNthCalledWith(1, 8);
    expect(vibrate).toHaveBeenNthCalledWith(2, [10, 40, 14]);
  });

  it("does nothing when the page turned haptics off", () => {
    const vibrate = vi.fn();
    setVibrate(vibrate);
    document.documentElement.setAttribute("data-haptics", "off");
    haptic();
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("prefers a Capacitor app's Haptics plugin", () => {
    const vibrate = vi.fn();
    setVibrate(vibrate);
    const selectionChanged = vi.fn(() => Promise.resolve());
    (window as { Capacitor?: unknown }).Capacitor = { Plugins: { Haptics: { selectionChanged } } };
    haptic("selection");
    expect(selectionChanged).toHaveBeenCalledTimes(1);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("is silent where nothing can vibrate", () => {
    expect(() => haptic("warning")).not.toThrow();
  });
});
