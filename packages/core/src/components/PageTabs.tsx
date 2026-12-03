"use client";

import type React from "react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { IconName } from "../icons.js";
import { Row } from "./Row.js";
import { Tag } from "./Tag.js";
import { ToggleButton } from "./ToggleButton.js";

/** One page in a PageTabs row. */
interface PageTab {
  /** Where it goes. Rendered through the app's Link adapter. */
  href: string;
  label: ReactNode;
  /** What `value` matches to select this tab. Defaults to `href`. */
  value?: string;
  prefixIcon?: IconName;
  /** A count after the label ("12"), or a word ("New"). */
  badge?: ReactNode;
  disabled?: boolean;
}

interface PageTabsProps extends Omit<React.ComponentProps<typeof Row>, "children" | "onSelect"> {
  /** What the row navigates, for a screen reader: "Project views", "Finances". */
  "aria-label": string;
  tabs: readonly PageTab[];
  /**
   * The current page's tab: its `value` (or `href`). Read it from the URL
   * (`usePathname()`, a `?tab=` search param), so the selection lives there.
   */
  value?: string;
  /**
   * Runs on a click, before the link follows. Call `event.preventDefault()`
   * and navigate yourself, such as `startTransition(() => router.push(href))`
   * with `pending` while it renders.
   */
  onSelect?: (tab: PageTab, event: React.MouseEvent<HTMLElement>) => void;
  /**
   * The next page is rendering: the clicked tab stays selected and the row is
   * `aria-busy`. Pass a transition's `isPending`. Without it, the clicked tab
   * is still shown selected until `value` changes.
   */
  pending?: boolean;
  /** `tabs` (default): ghost buttons on the page. `segmented`: inside a bordered rail. */
  look?: "tabs" | "segmented";
  /** The buttons' size. Defaults to the theme's density. */
  size?: "s" | "m" | "l";
}

/**
 * Tabs that are links: each tab is a page with its own URL, so the selection
 * is in the address bar, survives a reload and can be shared. Use `Tabs` for
 * panels that switch in place.
 *
 * The clicked tab is selected at once, before the server has rendered the
 * next page, and stays selected until `value` moves to it (or another tab).
 * The current tab is `aria-current="page"`. A row wider than its box scrolls
 * sideways instead of wrapping.
 */
const PageTabs = ({
  tabs,
  value,
  onSelect,
  pending = false,
  look = "tabs",
  size,
  "aria-label": label,
  ...flex
}: PageTabsProps) => {
  const [clicked, setClicked] = useState<string | null>(null);
  const settled = useRef(value);

  // The page caught up (or moved elsewhere): the URL is the selection again.
  useEffect(() => {
    if (settled.current !== value) {
      settled.current = value;
      setClicked(null);
    }
  }, [value]);

  // A navigation that ended without moving `value` (it failed, or was
  // cancelled) gives the selection back to the URL.
  const wasPending = useRef(pending);
  useEffect(() => {
    if (wasPending.current && !pending) setClicked(null);
    wasPending.current = pending;
  }, [pending]);

  const current = clicked ?? value;
  const segmented = look === "segmented";

  return (
    <Row
      as="nav"
      aria-label={label}
      aria-busy={pending || clicked !== null || undefined}
      maxWidth="100%"
      overflowX="auto"
      {...flex}
    >
      <Row
        gap={segmented ? "2" : "4"}
        padding={segmented ? "4" : undefined}
        radius={segmented ? "l" : undefined}
        border={segmented ? "neutral-alpha-weak" : undefined}
        style={{ minWidth: "max-content" }}
      >
        {tabs.map((tab) => {
          const tabValue = tab.value ?? tab.href;
          const selected = current === tabValue;
          return (
            <ToggleButton
              key={tabValue}
              href={tab.disabled ? undefined : tab.href}
              disabled={tab.disabled}
              size={size}
              prefixIcon={tab.prefixIcon}
              selected={selected}
              aria-current={selected && !clicked ? "page" : undefined}
              data-pending={selected && clicked !== null ? true : undefined}
              style={segmented && !selected ? { opacity: 0.6 } : undefined}
              onClick={(event: React.MouseEvent<HTMLElement>) => {
                if (tab.disabled) return;
                onSelect?.(tab, event);
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
                if (tabValue !== value) setClicked(tabValue);
              }}
            >
              <Row gap="8" vertical="center">
                {tab.label}
                {tab.badge !== undefined && tab.badge !== null && tab.badge !== false && (
                  <Tag size="s" label={String(tab.badge)} />
                )}
              </Row>
            </ToggleButton>
          );
        })}
      </Row>
    </Row>
  );
};

PageTabs.displayName = "PageTabs";

export type { PageTab, PageTabsProps };
export { PageTabs };
