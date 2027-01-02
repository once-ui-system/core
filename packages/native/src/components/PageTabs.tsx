import { type ReactNode, useEffect, useRef, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import { pressHandler } from "./Button";
import { type FlexProps, Row } from "./Flex";
import type { IconName } from "./Icon";
import { Scroller, type ScrollerRef } from "./Scroller";
import { Tag } from "./Tag";
import { ToggleButton } from "./ToggleButton";

/** One screen in a PageTabs row. */
export interface PageTab {
  /** Where it goes: a route for your router, given to `onSelect`. */
  href: string;
  label: ReactNode;
  /** What `value` matches to select this tab. Defaults to `href`. */
  value?: string;
  prefixIcon?: IconName;
  /** A count after the label ("12"), or a word ("New"). */
  badge?: string | number | false | null;
  disabled?: boolean;
}

export interface PageTabsProps extends Omit<FlexProps, "children"> {
  /** What the row navigates, for a screen reader: "Project views", "Finances". */
  "aria-label": string;
  tabs: readonly PageTab[];
  /**
   * The current screen's tab: its `value` (or `href`). Read it from the route
   * (Expo Router's `usePathname()`), so the selection lives there.
   */
  value?: string;
  /**
   * Goes to the tab's screen: `(tab) => router.replace(tab.href)`. Without
   * it, `href` opens with `Linking`, which is for web addresses.
   */
  onSelect?: (tab: PageTab, event: GestureResponderEvent) => void;
  /**
   * The next screen is loading: the tapped tab stays selected and the row is
   * busy. Without it, the tapped tab is still shown selected until `value` changes.
   */
  pending?: boolean;
  /** `tabs` (default): ghost buttons on the screen. `segmented`: inside a bordered rail. */
  look?: "tabs" | "segmented";
  size?: "s" | "m" | "l";
  /** Finds the row in end-to-end tests; each tab gets `${testID}-${value}`. */
  testID?: string;
}

/**
 * Core's `PageTabs`: tabs that are screens of their own, so the selection is
 * the route. Use `Tabs` for panels that switch in place.
 *
 * The tapped tab is selected at once and stays selected until `value` moves
 * to it (or another tab). A row wider than the screen scrolls sideways, and
 * brings the current tab into view.
 */
export function PageTabs({
  tabs,
  value,
  onSelect,
  pending = false,
  look = "tabs",
  size = "m",
  "aria-label": label,
  testID,
  ...flex
}: PageTabsProps) {
  const [tapped, setTapped] = useState<string | null>(null);

  // The route caught up (or moved elsewhere): it is the selection again.
  const settled = useRef(value);
  useEffect(() => {
    if (settled.current === value) return;
    settled.current = value;
    setTapped(null);
  }, [value]);

  // A navigation that ended without moving `value` gives the selection back.
  const wasPending = useRef(pending);
  useEffect(() => {
    if (wasPending.current && !pending) setTapped(null);
    wasPending.current = pending;
  }, [pending]);

  const current = tapped ?? value;
  const segmented = look === "segmented";

  const scroller = useRef<ScrollerRef>(null);
  const places = useRef(new Map<string, { x: number; width: number }>());
  const room = useRef(0);
  const reveal = (animated: boolean) => {
    const place = current === undefined ? undefined : places.current.get(current);
    if (!place || !room.current) return;
    const x = Math.max(0, place.x + place.width / 2 - room.current / 2);
    scroller.current?.scrollTo({ x, animated });
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new selection scrolls the row.
  useEffect(() => reveal(true), [current]);

  return (
    <Row
      fillWidth
      role="navigation"
      aria-label={label}
      aria-busy={pending || tapped !== null}
      testID={testID}
      onLayout={(event) => {
        room.current = event.nativeEvent.layout.width;
        reveal(false);
      }}
      {...flex}
    >
      <Scroller ref={scroller} fillWidth onContentSizeChange={() => reveal(false)}>
        <Row
          gap={segmented ? "2" : "4"}
          padding={segmented ? "4" : undefined}
          radius={segmented ? "l" : undefined}
          border={segmented ? "neutral-alpha-weak" : undefined}
        >
          {tabs.map((tab) => {
            const tabValue = tab.value ?? tab.href;
            const selected = current === tabValue;
            const badge = tab.badge ?? false;
            return (
              <ToggleButton
                key={tabValue}
                accessibilityRole="link"
                testID={testID && `${testID}-${tabValue}`}
                size={size}
                prefixIcon={tab.prefixIcon}
                suffixIcon={badge === false ? undefined : <Tag size="s" label={String(badge)} />}
                label={tab.label}
                selected={selected}
                disabled={tab.disabled}
                style={segmented && !selected ? { opacity: 0.6 } : undefined}
                onLayout={(event) => {
                  const { x, width } = event.nativeEvent.layout;
                  places.current.set(tabValue, { x, width });
                  if (selected) reveal(false);
                }}
                onPress={(event) => {
                  if (tabValue !== value) setTapped(tabValue);
                  pressHandler(onSelect && ((e) => onSelect(tab, e)), undefined, tab.href)?.(event);
                }}
              />
            );
          })}
        </Row>
      </Scroller>
    </Row>
  );
}
