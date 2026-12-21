"use client";

import { useStyle, useTheme } from "@once-ui-system/core";
import { useEffect } from "react";
import type { AppAppearanceSpec } from "./manifest.js";
import { appAppearanceValues } from "./manifest.js";

function storedChoice(key: string): string | null {
  try {
    return window.localStorage.getItem(`data-${storageKey(key)}`);
  } catch {
    return null;
  }
}

/** Where appearance choices live when app.json says `persist: "account"`. */
export interface AppAppearancePreferences {
  /** The person's saved choices, by key (theme, density, scaling, border, mobileSize, tint, emphasis, accent). */
  load?: () => Promise<Partial<Record<string, string>>>;
  /** Keeps one choice on the person's account. */
  save: (key: string, value: string) => void | Promise<void>;
}

const STYLE_KEYS = ["density", "scaling", "border", "mobileSize", "tint", "emphasis"] as const;

/** The key a choice is stored under: `data-mobile-size` for `mobileSize`. */
const storageKey = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Puts the manifest's appearance on the page: a locked setting always takes
 * its default, an adjustable one only until the person has made a choice of
 * their own (kept under `data-<key>`, as core's ThemeInit reads it before
 * paint). With `persist: "account"` and `preferences.load`, the person's
 * saved choices follow them to this browser once they load.
 */
export function useAppAppearanceDefaults(
  appearance?: AppAppearanceSpec,
  preferences?: AppAppearancePreferences,
  onAccent?: (name: string) => void,
) {
  const { theme, setTheme } = useTheme();
  const style = useStyle();
  const { setStyle } = style;
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once per manifest, not on every choice
  useEffect(() => {
    if (!appearance) return;
    const theirs = (key: string, adjustable?: boolean) => adjustable && storedChoice(key) !== null;
    const spec = appearance.theme;
    if (spec && !theirs("theme", spec.userAdjustable) && theme !== spec.default) {
      setTheme(spec.default);
    }
    const next: Record<string, string> = {};
    for (const key of STYLE_KEYS) {
      const setting = appearance[key];
      if (!setting || theirs(key, setting.userAdjustable)) continue;
      if ((style as unknown as Record<string, string | undefined>)[key] !== setting.default) {
        next[key] = setting.default;
      }
    }
    if (Object.keys(next).length) setStyle(next as Parameters<typeof setStyle>[0]);

    if (appearance.persist !== "account" || !preferences?.load) return;
    let live = true;
    preferences
      .load()
      .then((saved) => {
        if (!live) return;
        const allowed = (key: keyof typeof appAppearanceValues | "accent", value?: string) => {
          const setting = appearance[key];
          if (!value || !setting?.userAdjustable) return false;
          const options: readonly string[] =
            setting.options ?? (key === "accent" ? [] : appAppearanceValues[key]);
          return options.includes(value);
        };
        if (allowed("theme", saved.theme)) setTheme(saved.theme as "light" | "dark" | "system");
        const theirsNow: Record<string, string> = {};
        for (const key of STYLE_KEYS) {
          const value = saved[key];
          if (value && allowed(key, value)) theirsNow[key] = value;
        }
        if (Object.keys(theirsNow).length) setStyle(theirsNow as Parameters<typeof setStyle>[0]);
        if (saved.accent && allowed("accent", saved.accent)) onAccent?.(saved.accent);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [appearance]);
}
