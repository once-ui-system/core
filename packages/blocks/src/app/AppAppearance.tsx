"use client";

import { Column, SegmentedControl, Setting, useStyle, useTheme } from "@once-ui-system/core";
import { useEffect } from "react";
import { type AppShellLabels, defaultAppShellLabels } from "./labels.js";
import type { AppAppearanceSpec } from "./manifest.js";
import { appAppearanceValues } from "./manifest.js";
import { adjustableAppearance } from "./resolve.js";

export interface AppAppearanceProps {
  /** The manifest's `appearance`: only its adjustable settings get a control. */
  appearance?: AppAppearanceSpec;
  /** Called after a choice is applied, to keep it on the person's account. */
  onChange?: (key: string, value: string) => void;
  /** The current accent's name, and what picking one does: the app maps names to seeds. */
  accent?: string;
  onAccentChange?: (name: string) => void;
  labels?: Partial<AppShellLabels>;
}

/**
 * Settings › Appearance from the app's manifest: a control for each setting
 * the app lets people change, and nothing for the ones it locks. Theme goes
 * through ThemeProvider; density, text size and corners through `setStyle`,
 * which writes `data-*` on `<html>` and stores it, so ThemeInit applies it
 * before the next first paint.
 */
export function AppAppearance({
  appearance,
  onChange,
  accent,
  onAccentChange,
  labels: labelsProp,
}: AppAppearanceProps) {
  const labels = { ...defaultAppShellLabels, ...labelsProp };
  const word = (value: string) => labels.values[value] ?? value;
  const { theme, setTheme } = useTheme();
  const style = useStyle();
  const settings = adjustableAppearance(appearance);

  const current: Record<string, string | undefined> = {
    theme,
    density: style.density,
    scaling: style.scaling,
    border: style.border,
    accent,
  };

  const apply = (key: string, value: string) => {
    if (key === "theme") setTheme(value as "light" | "dark" | "system");
    else if (key === "accent") onAccentChange?.(value);
    else style.setStyle({ [key]: value } as Parameters<typeof style.setStyle>[0]);
    onChange?.(key, value);
  };

  return (
    <Column fillWidth gap="16">
      {settings.map((setting) => {
        const options =
          setting.options ??
          (setting.key === "accent"
            ? [setting.default]
            : [...appAppearanceValues[setting.key as keyof typeof appAppearanceValues]]);
        return (
          <Setting
            key={setting.key}
            label={labels[setting.key as "theme" | "density" | "scaling" | "border" | "accent"]}
            control={
              <SegmentedControl
                aria-label={labels[setting.key as "theme"]}
                semantics="radio"
                value={current[setting.key] ?? setting.default}
                onValueChange={(value) => apply(setting.key, value)}
                buttons={options.map((value) => ({ value, label: word(value) }))}
              />
            }
          />
        );
      })}
    </Column>
  );
}

function storedChoice(key: string): string | null {
  try {
    return window.localStorage.getItem(`data-${key}`);
  } catch {
    return null;
  }
}

/**
 * Puts the manifest's appearance on the page: a locked setting always takes
 * its default, an adjustable one only until the person has made a choice of
 * their own (kept under `data-<key>`, as core's ThemeInit reads it before paint).
 */
export function useAppAppearanceDefaults(appearance?: AppAppearanceSpec) {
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
    for (const key of ["density", "scaling", "border"] as const) {
      const setting = appearance[key];
      if (!setting || theirs(key, setting.userAdjustable)) continue;
      if ((style as unknown as Record<string, string | undefined>)[key] !== setting.default) {
        next[key] = setting.default;
      }
    }
    if (Object.keys(next).length) setStyle(next as Parameters<typeof setStyle>[0]);
  }, [appearance]);
}
