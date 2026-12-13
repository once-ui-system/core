/**
 * A short tap of the phone's vibration motor, for feedback a person feels:
 * `selection` when a choice changes (a tab, a segment), `success` when an
 * action lands, `warning` when it needs a second look, `threshold` when a drag
 * passes the point where letting go acts.
 *
 * Android: the Vibration API with a pattern per kind. iOS Safari has no
 * Vibration API; it ticks when a switch checkbox is toggled, so a hidden one is
 * toggled instead (one fixed tick whatever the kind, and only inside a tap or
 * click handler). A Capacitor app's Haptics plugin is used when present.
 * Anywhere else, and when the person asked for reduced motion or `data-haptics`
 * on <html> is "off", it does nothing. Never the only feedback: pair it with
 * something seen.
 */
type HapticKind = "selection" | "success" | "warning" | "threshold";

const PATTERN: Record<HapticKind, number | number[]> = {
  selection: 8,
  threshold: 10,
  success: [10, 40, 14],
  warning: [16, 60, 16],
};

interface CapacitorHaptics {
  selectionChanged?: () => Promise<void>;
  impact?: (options: { style: string }) => Promise<void>;
  notification?: (options: { type: string }) => Promise<void>;
}

let iosSwitch: HTMLLabelElement | null = null;

/** The hidden switch iOS ticks on, made once. */
function iosToggle() {
  if (!iosSwitch) {
    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.cssText =
      "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    iosSwitch = label;
  }
  iosSwitch.click();
}

const isIos = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function haptic(kind: HapticKind = "selection"): void {
  if (typeof window === "undefined") return;
  if (document.documentElement.getAttribute("data-haptics") === "off") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const capacitor = (window as { Capacitor?: { Plugins?: { Haptics?: CapacitorHaptics } } })
    .Capacitor;
  const native = capacitor?.Plugins?.Haptics;
  if (native) {
    if (kind === "selection") void native.selectionChanged?.();
    else if (kind === "threshold") void native.impact?.({ style: "LIGHT" });
    else void native.notification?.({ type: kind === "success" ? "SUCCESS" : "WARNING" });
    return;
  }
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(PATTERN[kind]);
    return;
  }
  if (isIos()) iosToggle();
}

export type { HapticKind };
