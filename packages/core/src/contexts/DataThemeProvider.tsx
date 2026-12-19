"use client";

import {
  createContext,
  type ReactNode,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ChartMode, ChartVariant } from "../modules/data/interfaces.js";
import type { CSSUnit } from "../types.js";

export interface ChartOptions {
  variant: ChartVariant;
  mode: ChartMode;
  /** The chart's height: a number is on the token scale (`384` is 24rem), or any CSS length (`"24rem"`). */
  height: number | CSSUnit;
  axis: {
    stroke: string;
  };
  tick: {
    fill: string;
    fontSize: number;
    line: boolean;
  };
}

/**
 * The `dataStyle` section of `once-ui.config`, exactly as the file writes it:
 * `<DataThemeProvider {...dataStyle}>`, and `<ThemeInit dataStyle={dataStyle} />`
 * so the chart mode is on `<html>` before the first paint.
 */
export type OnceUIDataStyleConfig = Partial<ChartOptions>;

interface DataThemeState extends ChartOptions {
  /**
   * True while `variant` is core's default (no `dataStyle.variant`, none set
   * since): bars then follow `data-emphasis`, solid under `"solid"`.
   */
  variantIsDefault: boolean;
  setChartOptions: (options: Partial<ChartOptions>) => void;
}

export interface DataThemeProviderProps extends OnceUIDataStyleConfig {
  children: ReactNode;
}

const defaultChartOptions: ChartOptions = {
  variant: "gradient",
  mode: "categorical",
  height: "24rem",
  axis: {
    stroke: "var(--neutral-alpha-weak)",
  },
  tick: {
    fill: "var(--neutral-on-background-weak)",
    fontSize: 11,
    line: false,
  },
};

const DataThemeContext = createContext<DataThemeState>({
  ...defaultChartOptions,
  variantIsDefault: true,
  setChartOptions: () => null,
});

// Helper function to get stored chart options from localStorage
function getStoredChartOptions() {
  if (typeof window === "undefined") return {};

  try {
    const dataVizMode = localStorage.getItem("data-viz-style");

    if (dataVizMode) {
      return { mode: dataVizMode as ChartMode };
    }
    return {};
  } catch (e) {
    console.error("Error reading stored chart options:", e);
    return {};
  }
}

export function DataThemeProvider({
  children,
  variant,
  mode,
  height,
  axis,
  tick,
  ...rest
}: DataThemeProviderProps) {
  const camelToKebab = (str: string): string => {
    return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, "$1-$2").toLowerCase();
  };

  // Initialize with defaults and provided props for server-side rendering
  const [chartOptions, setChartOptionsState] = useState<ChartOptions>({
    ...defaultChartOptions,
    ...(variant ? { variant } : {}),
    ...(mode ? { mode } : {}),
    ...(height ? { height } : {}),
    ...(axis ? { axis } : {}),
    ...(tick ? { tick } : {}),
  });

  const [variantIsDefault, setVariantIsDefault] = useState(!variant);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedOptions = getStoredChartOptions();

    // A transition, so Suspense boundaries still hydrating keep their server
    // HTML (see ThemeProvider).
    startTransition(() => {
      if (Object.keys(storedOptions).length > 0) {
        setChartOptionsState((prev) => ({
          ...prev,
          ...storedOptions,
        }));
      }

      setMounted(true);
    });
  }, []);

  const applyDataVizAttribute = (mode: ChartMode, saveToLocalStorage = false) => {
    if (typeof document !== "undefined") {
      if (document.documentElement.hasAttribute("data-data-viz")) {
        document.documentElement.removeAttribute("data-data-viz");
      }

      document.documentElement.setAttribute("data-viz-style", mode);

      if (saveToLocalStorage) {
        // Storage is blocked in sandboxed iframes; the choice then lasts the visit.
        try {
          localStorage.setItem("data-viz-style", mode);
        } catch {}
      }
    }
  };

  useEffect(() => {
    if (mounted) {
      applyDataVizAttribute(chartOptions.mode, false);
    }
  }, [chartOptions.mode, mounted]);

  const handleSetChartOptions = useCallback(
    (newOptions: Partial<ChartOptions>) => {
      setChartOptionsState((prevOptions) => {
        const updatedOptions = {
          ...prevOptions,
          ...newOptions,
        };

        if (newOptions.variant) setVariantIsDefault(false);

        if (newOptions.mode && mounted && typeof window !== "undefined") {
          applyDataVizAttribute(newOptions.mode, true);
        }

        return updatedOptions;
      });
    },
    [mounted],
  );

  // Memoized so a render that changes nothing hands consumers the same object
  // (see ThemeProvider).
  const value: DataThemeState = useMemo(
    () => ({
      ...chartOptions,
      variantIsDefault,
      setChartOptions: handleSetChartOptions,
    }),
    [chartOptions, variantIsDefault, handleSetChartOptions],
  );

  return <DataThemeContext.Provider value={value}>{children}</DataThemeContext.Provider>;
}

export const useDataTheme = () => {
  const context = useContext(DataThemeContext);
  if (context === undefined) {
    throw new Error("useDataTheme must be used within a DataThemeProvider");
  }
  return context;
};

export { defaultChartOptions };
