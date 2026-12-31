import { useLabels } from "../labels/useLabels";
import { useThemeChoice } from "../theme/ThemeProvider";
import type { Theme, Tone } from "../types";
import { type FlexProps, Row } from "./Flex";
import { IconButton } from "./IconButton";

const THEMES = [
  { value: "system", icon: "computer" },
  { value: "dark", icon: "dark" },
  { value: "light", icon: "light" },
] as const;

/** Each option's accessible name. Omitted fields keep the English default. */
export interface ThemeSwitcherLabels {
  /** Defaults to `"System theme"`. */
  system?: string;
  /** Defaults to `"Dark theme"`. */
  dark?: string;
  /** Defaults to `"Light theme"`. */
  light?: string;
}

const DEFAULT_LABELS: Required<ThemeSwitcherLabels> = {
  system: "System theme",
  dark: "Dark theme",
  light: "Light theme",
};

export interface ThemeSwitcherProps extends Omit<FlexProps, "children"> {
  /**
   * The theme to show as active, when the host owns the state. Pair with
   * `onValueChange`; the switcher then never sets the theme itself.
   */
  value?: Theme;
  /** Called with the chosen theme. Without `value`, after it has been set. */
  onValueChange?: (theme: Theme) => void;
  /**
   * Taken so web code ports unchanged. A phone cannot hover, so all three
   * options always show, as core does on a device without hover.
   */
  collapsed?: boolean;
  /** Taken with `collapsed`, and ignored for the same reason. */
  direction?: "row" | "column";
  /** The options' accessible names, for a translated interface. */
  labels?: ThemeSwitcherLabels;
  /**
   * `"toggle"` (the default): three buttons, the active one selected.
   * `"radio"`: a radio group, for a settings form.
   */
  semantics?: "toggle" | "radio";
  /** The palette of the active option. `"neutral"` by default. */
  tone?: Tone;
}

/**
 * Core's `ThemeSwitcher`: system, dark and light as three round icon buttons.
 * It sets the theme on the nearest `ThemeProvider`, whose `onThemeChange`
 * hears the choice so the app can keep it for the next launch.
 */
export function ThemeSwitcher({
  value,
  onValueChange,
  collapsed: _collapsed,
  direction: _direction,
  labels,
  semantics = "toggle",
  tone = "neutral",
  ...flex
}: ThemeSwitcherProps) {
  const choice = useThemeChoice();
  const controlled = value !== undefined;
  const theme = controlled ? value : choice.theme;
  const names = useLabels("themeSwitcher", DEFAULT_LABELS, labels);
  const radio = semantics === "radio";

  const choose = (next: Theme) => {
    if (!controlled) choice.setTheme(next);
    onValueChange?.(next);
  };

  return (
    <Row
      fit
      gap="2"
      border
      radius="full"
      accessibilityRole={radio ? "radiogroup" : undefined}
      {...flex}
    >
      {THEMES.map(({ value: option, icon }) => {
        const active = theme === option;
        return (
          <IconButton
            key={option}
            icon={icon}
            rounded
            variant={active ? "primary" : "tertiary"}
            tone={tone}
            aria-label={names[option]}
            accessibilityRole={radio ? "radio" : "button"}
            accessibilityState={radio ? { checked: active } : { selected: active }}
            onPress={() => choose(option)}
          />
        );
      })}
    </Row>
  );
}
