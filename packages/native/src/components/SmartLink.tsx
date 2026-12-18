import type { ReactNode } from "react";
import { type GestureResponderEvent, Pressable, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { TextVariant, TShirtSizes } from "../types";
import { pressHandler } from "./Button";
import { type IconSlot, renderIcon } from "./Icon";
import { Text } from "./Text";
import { touchSlop } from "./touch";

export interface SmartLinkProps {
  /** Opens this URL with `Linking` when there is no `onPress`. */
  href?: string;
  /** Runs instead of opening `href`: a router's `push`, say. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Core's name for `onPress`. */
  onClick?: () => void;
  prefixIcon?: IconSlot;
  suffixIcon?: IconSlot;
  iconSize?: TShirtSizes;
  /** The current page: underlined, in the strong neutral colour, as in core. */
  selected?: boolean;
  /** Drops the link colour and the side padding, for a link wrapped around other content. */
  unstyled?: boolean;
  /**
   * The text style. Core's link takes its size from the paragraph around it;
   * native text inherits nothing outside a `Text`, so it is set here.
   * Default `"body-default-m"`.
   */
  textVariant?: TextVariant;
  fillWidth?: boolean;
  children: ReactNode;
  "aria-label"?: string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Core's `SmartLink`: a text link with optional icons, in the brand colour,
 * that opens `href` (or runs `onPress`). For a link inside a sentence, nest a
 * `Text` with `onPress` instead: a pressable cannot sit inline in text.
 */
export function SmartLink({
  href,
  onPress,
  onClick,
  prefixIcon,
  suffixIcon,
  iconSize = "xs",
  selected = false,
  unstyled = false,
  textVariant = "body-default-m",
  fillWidth = false,
  children,
  "aria-label": ariaLabel,
  style,
  testID,
}: SmartLinkProps) {
  const theme = useTheme();
  const line = Number(theme.text(textVariant).lineHeight ?? 20);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={ariaLabel}
      accessibilityState={selected ? { selected } : undefined}
      onPress={pressHandler(onPress, onClick, href)}
      hitSlop={touchSlop(theme, line)}
      testID={testID}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: theme.space("8"),
          alignSelf: fillWidth ? "stretch" : "flex-start",
          paddingHorizontal: unstyled ? 0 : theme.space("2"),
          borderRadius: theme.radius("s"),
        },
        style,
      ]}
    >
      {({ pressed }) => {
        const color = unstyled
          ? theme.color("neutral-on-background-strong")
          : selected
            ? theme.color("neutral-on-background-strong")
            : theme.color(pressed ? "brand-on-background-strong" : "brand-on-background-medium");
        return (
          <>
            {prefixIcon !== undefined && renderIcon(prefixIcon, iconSize, color)}
            {typeof children === "string" || typeof children === "number" ? (
              <Text
                textVariant={textVariant}
                style={{
                  color,
                  ...(selected && {
                    textDecorationLine: "underline",
                    textDecorationColor: theme.color("neutral-border-strong"),
                  }),
                }}
                numberOfLines={fillWidth ? 1 : undefined}
              >
                {children}
              </Text>
            ) : (
              children
            )}
            {suffixIcon !== undefined && renderIcon(suffixIcon, iconSize, color)}
          </>
        );
      }}
    </Pressable>
  );
}
