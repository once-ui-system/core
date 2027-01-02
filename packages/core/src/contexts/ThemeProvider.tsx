"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useAgentControl } from "../internal/agentRegistry.js";
import type { Schemes } from "../types.js";
import type { ThemedSchemeScale } from "../utils/colorScheme.js";
import type { CursorPresetValue } from "../utils/cursor.js";
import { DEFAULT_DENSITY, type Density, densityScaling } from "../utils/density.js";
import { dev } from "../utils/devLogger.js";
import { type ThemeColor, type ThemeInk, themeStyle } from "../utils/themeCss.js";
import { type TypographyConfig, typographyCss } from "../utils/typography.js";

export type { Density } from "../utils/density.js";
export type { ThemeColor, ThemeInk } from "../utils/themeCss.js";
export type {
  TypographyConfig,
  TypographyFamily,
  TypographyFamilyConfig,
  TypographyMeasures,
  TypographySize,
  TypographyStyle,
  TypographyWeight,
} from "../utils/typography.js";

export type Theme = "dark" | "light" | "system";
/** Every neutral scheme tokens.css ships a `[data-neutral]` mapping for. */
export type NeutralColor = "sand" | "gray" | "slate" | "rose" | "mint" | "dusk";
export type SolidType = "color" | "contrast" | "inverse";
export type SolidStyle = "flat" | "plastic" | "glow" | "cartoon";
/** Every corner style tokens.css ships a `[data-border]` mapping for. */
export type BorderStyle = "rounded" | "playful" | "conservative" | "sharp";
/**
 * `"filled"` draws opaque surfaces, `"translucent"` blurs what is behind them.
 * `"glass"` keeps translucent cards and turns what floats (menus, dialogs,
 * drawers, toasts, `background="floating"`) into liquid glass.
 */
export type SurfaceStyle = "filled" | "translucent" | "glass";
/**
 * The colour selected and filled controls take: `data-tint`. `"neutral"` is
 * the grey every control has without one.
 */
export type TintStyle = "neutral" | "brand" | "accent";
/**
 * How selected and filled controls carry the tint: `data-emphasis`. `"soft"`
 * (the default) is a faint tile; `"solid"` fills them in the tint's solid
 * colour (ink with no tint) and draws charts with a solid fill.
 */
export type EmphasisStyle = "soft" | "solid";
export type TransitionStyle = "all" | "micro" | "macro" | "none";
export type ScalingSize = "90" | "95" | "100" | "105" | "110";
export type BodySize = "90" | "95" | "100" | "105" | "110";
export type BodyLineHeight = "90" | "100" | "110" | "120";
/**
 * The root font size, in px, for one width range — what `rem` resolves to,
 * so everything sized in rem follows it. Defaults: 16 on desktop and tablet,
 * 15 on mobile.
 */
export type DeviceFontSize = "13" | "14" | "15" | "16" | "17" | "18";
/** The cursor over interactive elements. Defaults to `"pointer"`. */
export type InteractiveCursor = "pointer" | "default";

/**
 * Where style choices are read from and written to.
 *
 * `"local"` keeps today's behaviour: every change is mirrored into
 * localStorage under `data-<kebab-key>`. `"none"` applies choices to the
 * document but persists nothing — the right setting when a host owns the
 * state, for example an editor holding an unsaved draft.
 *
 * An adapter routes persistence somewhere else entirely, such as a database.
 * `get` is synchronous because it runs during hydration, where an await would
 * show a flash of the wrong theme; when the values live somewhere async, omit
 * it and seed the provider through its props from the server instead. `set`
 * and `remove` may return a promise — nothing waits on them.
 */
export type StylePersistenceAdapter = {
  get?: (key: string) => string | null;
  set: (key: string, value: string) => void | Promise<void>;
  remove?: (key: string) => void | Promise<void>;
};

export type StylePersistence = "local" | "none" | StylePersistenceAdapter;

// Reading `window.localStorage` throws a SecurityError where storage is
// blocked: a sandboxed or third-party iframe, or cookies turned off. The theme
// then simply is not remembered, instead of the provider failing to render.
const localAdapter: StylePersistenceAdapter = {
  get: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};

function resolvePersistence(persistence: StylePersistence = "local") {
  if (persistence === "none") return null;
  if (persistence === "local") return localAdapter;
  return persistence;
}
export type DataStyle = "categorical" | "divergent" | "sequential";

/**
 * The `style` section of `once-ui.config`, exactly as the file writes it.
 *
 * Every key is optional and named the way `ThemeProvider` takes it, so the
 * object goes to the providers as written — `<ThemeProvider {...style}>` and
 * `<ThemeInit config={style} />` — with no casts and no renaming. Each key
 * becomes the `data-<kebab-key>` attribute on `<html>` (`solidStyle` →
 * `data-solid-style`).
 */
export interface OnceUIStyleConfig {
  /**
   * On `ThemeProvider`, `"light"` or `"dark"` *forces* that theme: a visitor's
   * choice is ignored and `setTheme` cannot change it. For a theme that is
   * only the starting point, leave this `"system"` and set `defaultTheme`.
   */
  theme?: Theme;
  /**
   * The theme a visitor sees until they choose one, which they can then
   * change. `"light"` gives a light site with a working theme switch.
   * `ThemeInit` reads it too, so the first paint is already right.
   */
  defaultTheme?: Theme;
  neutral?: NeutralColor | "custom";
  brand?: Schemes | "custom";
  accent?: Schemes | "custom";
  solid?: SolidType;
  solidStyle?: SolidStyle;
  border?: BorderStyle;
  surface?: SurfaceStyle;
  /**
   * The colour of selected and filled controls (ToggleButton's selected
   * state, the nav's current row, SegmentedControl's pill, the row Slider):
   * `data-tint`. Unset, they keep their grey; a control's own `tone` wins,
   * and a StyleScope can set another tint for its subtree.
   */
  tint?: TintStyle;
  /**
   * How selected and filled controls carry the tint: a faint tile (`soft`,
   * the default) or filled solid with on-solid text (`solid`): the
   * SegmentedControl pill, the selected ToggleButton, the nav's current row,
   * the TabBar's current item. Under `solid`, bar charts with no `variant`
   * prop of their own draw their bars solid. `data-emphasis`.
   */
  emphasis?: EmphasisStyle;
  transition?: TransitionStyle;
  /**
   * Everything sized in rem, and every number on a size, spacing or offset
   * prop, multiplied by this percentage: `data-scaling`. Left out, `density`
   * picks it (compact 95, normal 100, spacious 105).
   */
  scaling?: ScalingSize;
  /**
   * How roomy the controls are: `data-density`. Every Button, IconButton,
   * ToggleButton, SegmentedControl, Tag, Switch, Checkbox, RadioButton and
   * Slider given no `size` takes s when `"compact"`, m when `"normal"` (the
   * default) and l when `"spacious"`, through CSS; a `size` on the control,
   * or on its `Form`, always wins. Without its own `scaling` the theme also
   * scales to 95, 100 or 105.
   */
  density?: Density;
  bodySize?: BodySize;
  bodyLineHeight?: BodyLineHeight;
  /** Root font size above 1024px: `data-desktop-size`. */
  desktopSize?: DeviceFontSize;
  /** Root font size from 769px to 1024px: `data-tablet-size`. */
  tabletSize?: DeviceFontSize;
  /** Root font size at 768px and below: `data-mobile-size`. */
  mobileSize?: DeviceFontSize;
  /** `data-cursor-interactive`. */
  cursorInteractive?: InteractiveCursor;
  /**
   * `data-cursor`: a cursor preset for the whole app, `"soft"`, `"rounded"`
   * or `"dot"`. The browser draws it, with its own pointer, text and
   * disabled states over the controls. Unset (or `"system"`), the browser's
   * own cursors. A Flex or Grid can set another one, or `"system"`, for its
   * subtree with its `cursor` prop.
   */
  cursor?: CursorPresetValue;
  /**
   * An exact brand colour — hex, `rgb()` or `oklch()` — for `brand: "custom"`,
   * which it implies when `brand` is not set. The colour itself is step 500,
   * what filled buttons and other solids use in both themes (with
   * `solid: "color"`); the other steps are generated around it. This is all
   * an exact brand colour needs: `brandSeed: "#0F766E"`.
   * `ThemeInit` renders the scheme on the server, so it is there before the
   * first paint.
   */
  brandSeed?: string;
  /** As {@link OnceUIStyleConfig.brandSeed}, for `accent: "custom"`. */
  accentSeed?: string;
  /** As {@link OnceUIStyleConfig.brandSeed}, for `neutral: "custom"`. */
  neutralSeed?: string;
  /**
   * The brand scheme step by step, `{ 100: "#…", …, 1200: "#…" }`, for a
   * brand book that fixes every shade. Implies `brand: "custom"`. Steps it
   * leaves out come from `brandSeed`; without a seed it needs at least step
   * 600. For one exact colour, `brandSeed` alone is simpler.
   *
   * Steps run dark to light in both themes: 100 is the darkest and 1200 the
   * lightest (the reverse of Tailwind's numbering). Solids use 500, brand text
   * on a light page 400, on a dark page 900 and 700.
   *
   * One scale serves both themes. For a ramp per theme, write
   * `{ light: { … }, dark: { … } }`; a theme left out uses the other's.
   */
  brandScale?: ThemedSchemeScale;
  /** As {@link OnceUIStyleConfig.brandScale}, for `accent: "custom"`. */
  accentScale?: ThemedSchemeScale;
  /** As {@link OnceUIStyleConfig.brandScale}, for `neutral: "custom"`. */
  neutralScale?: ThemedSchemeScale;
  /**
   * The page background (`--page-background`, `background="page"`): a token
   * such as `"neutral-background-weak"` or any CSS colour, for both themes or
   * `{ light, dark }`. Unset, light mode keeps its off-white neutral step and
   * dark mode its own. `ThemeInit` renders it, so the first paint is right.
   */
  pageBackground?: ThemeColor;
  /**
   * The filled surface's background (`--surface-background`,
   * `background="surface"`), as {@link OnceUIStyleConfig.pageBackground}.
   * Applies with `surface: "filled"`; a translucent surface keeps its own.
   */
  surfaceBackground?: ThemeColor;
  /**
   * The strongest text colour, per theme: `{ dark: "#F6F0E2" }` for ivory in
   * place of white. Strong text (`onBackground="neutral-strong"`, headings)
   * takes it, and so do the `solid: "contrast"` buttons, whose own text stays
   * black on dark and white on light. Pick one that reads on the page. A
   * theme left out keeps its default.
   */
  ink?: ThemeInk;
  /**
   * The type scale, family by family (`display`, `heading`, `body`, `label`,
   * `code`): the weight behind each weight name, and the size, line height and
   * letter spacing of each size, with `m` and `s` for narrower screens.
   *
   * ```ts
   * typography: {
   *   display: {
   *     weight: { strong: 700 },
   *     letterSpacing: "-0.02em",
   *     xl: { size: 88, lineHeight: 1, m: { size: 60 }, s: { size: 44 } },
   *   },
   *   body: { m: { size: 17, lineHeight: 1.6 } },
   * }
   * ```
   *
   * Whatever is left out keeps its default. A size given without `m` or `s`
   * holds on phones too. `ThemeInit` renders it, so the first paint is right.
   */
  typography?: TypographyConfig;
}

interface StyleOptions {
  theme: Theme;
  neutral: NeutralColor | "custom";
  brand: Schemes | "custom";
  accent: Schemes | "custom";
  solid: SolidType;
  solidStyle: SolidStyle;
  border: BorderStyle;
  surface: SurfaceStyle;
  transition: TransitionStyle;
  scaling: ScalingSize;
  density: Density;
  bodySize: BodySize;
  bodyLineHeight: BodyLineHeight;
  // No defaults: the CSS already has them, and writing them onto <html>
  // would override an app that sets the custom properties itself.
  desktopSize?: DeviceFontSize;
  tabletSize?: DeviceFontSize;
  mobileSize?: DeviceFontSize;
  cursorInteractive?: InteractiveCursor;
  cursor?: CursorPresetValue;
  tint?: TintStyle;
  emphasis?: EmphasisStyle;
}

type ThemeProviderState = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

type StyleProviderState = StyleOptions & {
  setStyle: (style: Partial<StyleOptions>) => void;
};

export type ThemeProviderProps = OnceUIStyleConfig & {
  children: React.ReactNode;
  /** Defaults to `"local"`. See {@link StylePersistence}. */
  persistence?: StylePersistence;
};

const initialThemeState: ThemeProviderState = {
  theme: "system",
  resolvedTheme: "dark",
  setTheme: () => null,
};

const defaultStyleOptions: StyleOptions = {
  theme: "system",
  neutral: "gray",
  brand: "blue",
  accent: "indigo",
  solid: "contrast",
  solidStyle: "flat",
  border: "playful",
  surface: "filled",
  transition: "all",
  scaling: "100",
  density: DEFAULT_DENSITY,
  bodySize: "100",
  bodyLineHeight: "100",
};

const initialStyleState: StyleProviderState = {
  ...defaultStyleOptions,
  setStyle: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialThemeState);
const StyleProviderContext = createContext<StyleProviderState>(initialStyleState);

function getStoredStyleValues(store: StylePersistenceAdapter | null) {
  if (typeof window === "undefined" || !store?.get) return {};

  try {
    // Stored values are whatever an earlier visit wrote; they are trusted to
    // be one of the union's members, as they always have been.
    const storedStyle: Record<string, string> = {};
    const styleKeys = [
      "neutral",
      "brand",
      "accent",
      "solid",
      "solid-style",
      "border",
      "surface",
      "transition",
      "scaling",
      "density",
      "body-size",
      "body-line-height",
      "desktop-size",
      "tablet-size",
      "mobile-size",
      "cursor-interactive",
      "cursor",
      "tint",
      "emphasis",
    ];

    for (const kebabKey of styleKeys) {
      const camelKey = kebabKey.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      const value = store.get(`data-${kebabKey}`);
      if (value) storedStyle[camelKey] = value;
    }

    return storedStyle as Partial<StyleOptions>;
  } catch (e) {
    dev.error("Error reading stored style values:", e);
    return {};
  }
}

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark" || value === "system";

/** The visitor's saved choice, else the default. Client only. */
const getStoredTheme = (store: StylePersistenceAdapter | null, defaultTheme: Theme): Theme => {
  const savedTheme = store?.get?.("data-theme") ?? null;
  return isTheme(savedTheme) ? savedTheme : defaultTheme;
};

/** What ThemeInit painted, else the fallback. Client only. */
const getDomResolvedTheme = (fallback: "light" | "dark"): "light" | "dark" => {
  const domTheme = document.documentElement.getAttribute("data-theme");
  return domTheme === "dark" || domTheme === "light" ? domTheme : fallback;
};

// Layout effect on the client, so the stored theme is in state before paint;
// a plain effect on the server, where layout effects warn.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const camelToKebab = (str: string): string => {
  return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, "$1-$2").toLowerCase();
};

export function ThemeProvider({
  children,
  theme: propTheme = "system",
  defaultTheme = "system",
  neutral,
  brand,
  accent,
  solid,
  solidStyle,
  border,
  surface,
  transition,
  scaling,
  density,
  bodySize,
  bodyLineHeight,
  desktopSize,
  tabletSize,
  mobileSize,
  cursorInteractive,
  cursor,
  tint,
  emphasis,
  brandSeed,
  accentSeed,
  neutralSeed,
  brandScale,
  accentScale,
  neutralScale,
  pageBackground,
  surfaceBackground,
  ink,
  typography,
  persistence = "local",
}: ThemeProviderProps) {
  const store = useMemo(() => resolvePersistence(persistence), [persistence]);
  const isForced = propTheme !== "system";
  // The first render is the same on the server and the client, so nothing
  // that reads the theme mismatches on hydration; the saved choice and what
  // ThemeInit painted are read in the layout effect below, before paint.
  const [theme, setTheme] = useState<Theme>(isForced ? propTheme : defaultTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(
    isForced ? propTheme : defaultTheme === "light" ? "light" : "dark",
  );
  // False until the saved theme is in state: before that, writing `theme` to
  // the DOM would overwrite what ThemeInit painted with the default.
  const [themeSynced, setThemeSynced] = useState(isForced);

  useIsomorphicLayoutEffect(() => {
    if (isForced) return;
    // A transition: ThemeInit has already painted the theme, so nothing is
    // waiting on this. As an urgent update it reached every Suspense boundary
    // still hydrating (a lazy CodeBlock or chart), and React threw away their
    // server HTML for the empty fallback until their chunk loaded: the page
    // collapsed and grew back, a layout shift on every page with one.
    startTransition(() => {
      setTheme(getStoredTheme(store, defaultTheme));
      setResolvedTheme((current) => getDomResolvedTheme(current));
      setThemeSynced(true);
    });
  }, [isForced, store, defaultTheme]);

  const getResolvedTheme = useCallback((t: Theme): "light" | "dark" => {
    if (t === "system") {
      return typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return t;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Only listen for system theme changes if:
    // 1. Current theme is 'system' AND
    // 2. propTheme is 'system' (not forcing light/dark)
    if (theme === "system" && propTheme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      const handleChange = () => {
        const newResolved = mediaQuery.matches ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", newResolved);
        setResolvedTheme(newResolved);
        dev.log(`System theme changed to: ${newResolved}`);
      };

      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [theme, propTheme]);

  const setThemeAndSave = useCallback(
    (newTheme: Theme) => {
      try {
        // If propTheme is light/dark, we always use that for the DOM (forced mode)
        const resolved = isForced
          ? propTheme
          : newTheme === "system"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light"
            : newTheme;

        // Only persist if not in forced mode
        if (!isForced) {
          // With a light or dark default, "system" has to be saved: removing
          // the key would bring the default back on the next load.
          if (newTheme === "system" && defaultTheme === "system") {
            store?.remove?.("data-theme");
          } else {
            store?.set("data-theme", newTheme);
          }
        }

        // Always update React state
        setTheme(newTheme);
        setResolvedTheme(resolved);

        // Set the DOM attribute to the resolved theme
        document.documentElement.setAttribute("data-theme", resolved);

        dev.log(`Theme set to ${newTheme} (resolved: ${resolved})`);
      } catch (e) {
        dev.error("Error setting theme:", e);
      }
    },
    [propTheme, isForced, defaultTheme, store],
  );

  const storedValues = typeof window !== "undefined" ? getStoredStyleValues(store) : {};

  const directProps: Partial<StyleOptions> = {};
  if (neutral) directProps.neutral = neutral;
  if (brand) directProps.brand = brand;
  if (accent) directProps.accent = accent;
  if (solid) directProps.solid = solid;
  if (solidStyle) directProps.solidStyle = solidStyle;
  if (border) directProps.border = border;
  if (surface) directProps.surface = surface;
  if (transition) directProps.transition = transition;
  if (scaling) directProps.scaling = scaling;
  if (density) directProps.density = density;
  if (bodySize) directProps.bodySize = bodySize;
  if (bodyLineHeight) directProps.bodyLineHeight = bodyLineHeight;
  if (desktopSize) directProps.desktopSize = desktopSize;
  if (tabletSize) directProps.tabletSize = tabletSize;
  if (mobileSize) directProps.mobileSize = mobileSize;
  if (cursorInteractive) directProps.cursorInteractive = cursorInteractive;
  if (cursor) directProps.cursor = cursor;
  if (tint) directProps.tint = tint;
  if (emphasis) directProps.emphasis = emphasis;

  // A seed's scheme, written as the `--scheme-<name>-*` properties that
  // `data-<name>="custom"` reads. ThemeInit puts the same values in a server-
  // rendered <style>; writing them here as well is what lets a seed change
  // after load, and what makes a seed work in an app without ThemeInit.
  // A scale per theme and the backgrounds cannot be inline styles, which know
  // no theme: they go in a <style> of their own, the rules ThemeInit renders.
  // Scales are compared by value, so a config object written inline in the
  // JSX does not rebuild the stylesheet on every render.
  const scalesKey = JSON.stringify([brandScale, accentScale, neutralScale]);
  const backgroundsKey = JSON.stringify([pageBackground, surfaceBackground, ink]);
  const styleSheet = useMemo(() => {
    const [brand, accent, neutral] = JSON.parse(scalesKey) as (ThemedSchemeScale | null)[];
    const [page, surface, inkColors] = JSON.parse(backgroundsKey) as [
      ThemeColor | null,
      ThemeColor | null,
      ThemeInk | null,
    ];
    return themeStyle({
      seeds: { brand: brandSeed, accent: accentSeed, neutral: neutralSeed },
      scales: {
        brand: brand ?? undefined,
        accent: accent ?? undefined,
        neutral: neutral ?? undefined,
      },
      pageBackground: page ?? undefined,
      surfaceBackground: surface ?? undefined,
      ink: inkColors ?? undefined,
    });
  }, [brandSeed, accentSeed, neutralSeed, scalesKey, backgroundsKey]);
  const typographyKey = JSON.stringify(typography);
  const typeCss = useMemo(
    () => typographyCss("html:root", typographyKey ? JSON.parse(typographyKey) : undefined),
    [typographyKey],
  );
  const { root: schemeProperties, schemes } = styleSheet;
  const themeCss = styleSheet.css + typeCss;
  // A seed implies "custom" when the scheme is not named — but only a seed
  // that parsed, or the scheme would point at properties that do not exist.
  if (!brand && schemes.includes("brand")) directProps.brand = "custom";
  if (!accent && schemes.includes("accent")) directProps.accent = "custom";
  if (!neutral && schemes.includes("neutral")) directProps.neutral = "custom";

  // A scaling set by a prop or chosen earlier (stored) is the theme's own;
  // otherwise the density picks it, now and whenever the density changes.
  const [scalingSet, setScalingSet] = useState(Boolean(scaling || storedValues.scaling));

  const [style, setStyleState] = useState<StyleOptions>(() => {
    const initial = { ...defaultStyleOptions, ...directProps, ...storedValues, theme };
    if (!scaling && !storedValues.scaling) {
      initial.scaling = densityScaling(initial.density) ?? initial.scaling;
    }
    return initial;
  });

  useEffect(() => {
    setStyleState((prevStyle) =>
      prevStyle.theme === theme ? prevStyle : { ...prevStyle, theme: theme },
    );
  }, [theme]);

  // Memoized, like the style value below: a render that changes nothing
  // (themeSynced flipping on mount) must not hand consumers a new object, or
  // the context change reaches Suspense boundaries still hydrating.
  const themeValue = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme: setThemeAndSave,
    }),
    [theme, resolvedTheme, setThemeAndSave],
  );

  useAgentControl({
    kind: "theme",
    element: () => (typeof document === "undefined" ? null : document.documentElement),
    label: () => "Theme",
    state: () => ({
      theme,
      resolvedTheme,
      brand: style.brand,
      accent: style.accent,
      neutral: style.neutral,
    }),
    choices: () => [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "System" },
    ],
    disabled: () => isForced,
    actions: {
      setTheme: (next) => {
        if (next !== "light" && next !== "dark" && next !== "system") {
          throw new Error(`The theme is light, dark or system, not ${String(next)}.`);
        }
        setThemeAndSave(next);
      },
    },
  });

  const styleValue: StyleProviderState = useMemo(
    () => ({
      ...style,
      setStyle: (newStyle: Partial<StyleOptions>) => {
        // A new density brings its scaling along, unless the scaling is the
        // theme's own; that one is applied but not stored, so it is worked
        // out again from the density on the next visit.
        const derived =
          newStyle.density && !newStyle.scaling && !scalingSet
            ? densityScaling(newStyle.density)
            : undefined;
        if (newStyle.scaling) setScalingSet(true);
        setStyleState((prevStyle) => ({
          ...prevStyle,
          ...newStyle,
          ...(derived && { scaling: derived }),
        }));
        if (derived) document.documentElement.setAttribute("data-scaling", derived);

        Object.entries(newStyle).forEach(([key, value]) => {
          if (value && key !== "setStyle") {
            const attrName = `data-${camelToKebab(key)}`;

            if (key === "theme") {
              if (value === "system") {
                if (defaultTheme === "system") store?.remove?.("data-theme");
                else store?.set("data-theme", "system");
                const resolvedValue = window.matchMedia("(prefers-color-scheme: dark)").matches
                  ? "dark"
                  : "light";
                document.documentElement.setAttribute(attrName, resolvedValue);
              } else {
                store?.set("data-theme", value.toString());
                document.documentElement.setAttribute(attrName, value.toString());
              }
            } else {
              document.documentElement.setAttribute(attrName, value.toString());
              store?.set(attrName, value.toString());
            }
          }
        });
      },
    }),
    [style, scalingSet, store, defaultTheme],
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      Object.entries(style).forEach(([key, value]) => {
        if (value && key !== "setStyle") {
          if (key === "theme") {
            if (!themeSynced) return;
            // If propTheme is light/dark, always use that for the DOM (forced mode)
            if (propTheme !== "system") {
              document.documentElement.setAttribute(`data-${camelToKebab(key)}`, propTheme);
            } else if (value === "system") {
              const resolvedValue = window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light";
              document.documentElement.setAttribute(`data-${camelToKebab(key)}`, resolvedValue);
            } else {
              document.documentElement.setAttribute(`data-${camelToKebab(key)}`, value.toString());
            }
          } else {
            document.documentElement.setAttribute(`data-${camelToKebab(key)}`, value.toString());
          }
        }
      });
    }
  }, [style, propTheme, themeSynced]);

  useEffect(() => {
    const root = document.documentElement;
    for (const [property, value] of Object.entries(schemeProperties)) {
      root.style.setProperty(property, value);
    }
    return () => {
      for (const property of Object.keys(schemeProperties)) root.style.removeProperty(property);
    };
  }, [schemeProperties]);

  // Before paint, so switching to a per-theme scale never shows a frame of
  // the old ramp.
  useIsomorphicLayoutEffect(() => {
    if (!themeCss || typeof document === "undefined") return;
    const sheet = document.createElement("style");
    sheet.setAttribute("data-once-ui-theme-style", "");
    sheet.textContent = themeCss;
    document.head.appendChild(sheet);
    return () => sheet.remove();
  }, [themeCss]);

  return (
    <ThemeProviderContext.Provider value={themeValue}>
      <StyleProviderContext.Provider value={styleValue}>{children}</StyleProviderContext.Provider>
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export const useStyle = () => {
  const context = useContext(StyleProviderContext);
  if (context === undefined) {
    throw new Error("useStyle must be used within a ThemeProvider");
  }
  return context;
};

export { defaultStyleOptions };
