import { ActivityIndicator, type ViewStyle } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { TShirtSizes } from "../types";

export interface SpinnerProps {
  size?: TShirtSizes;
  /** Defaults to `neutral-on-background-medium`. */
  color?: string;
  /** The name read out while it spins; `"Loading"` by default. Core 3.0 removed `ariaLabel`. */
  "aria-label"?: string;
  style?: ViewStyle;
  /** Finds the spinner in end-to-end tests. */
  testID?: string;
}

// Spinner.module.scss sizes, in static spacing steps.
const SIZES = { xs: "16", s: "20", m: "24", l: "32", xl: "40" } as const;

/** Core's `Spinner`, drawn by the platform's activity indicator. */
export function Spinner({
  size = "m",
  color,
  "aria-label": ariaLabel,
  style,
  testID,
}: SpinnerProps) {
  const theme = useTheme();
  const words = useWords("spinner");
  const px = theme.space(SIZES[size]);
  return (
    <ActivityIndicator
      accessibilityLabel={ariaLabel ?? words.loading}
      testID={testID}
      color={color ?? theme.color("neutral-on-background-medium")}
      size={px >= 32 ? "large" : "small"}
      style={[{ width: px, height: px }, style]}
    />
  );
}
