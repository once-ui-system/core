"use client";

import React, {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Column } from "../../components/Column.js";
import { Flex } from "../../components/Flex.js";
import { Icon } from "../../components/Icon.js";
import { Input } from "../../components/Input.js";
import { Option } from "../../components/Option.js";
import { Row } from "../../components/Row.js";
import { ScrollLock } from "../../components/ScrollLock.js";
import { Text } from "../../components/Text.js";
import { ToggleButton } from "../../components/ToggleButton.js";
import { useAdapters } from "../../contexts/AdapterProvider.js";
import type { IconName } from "../../icons.js";
import { InsideControlContext } from "../../internal/InsideControlContext.js";
import { KbdCap } from "../../internal/KbdCap.js";
import { useListInput } from "../../internal/listInput.js";
import { useLabels } from "../../internal/localeLabels.js";
import { useScopeAttributes } from "../../internal/scopeAttributes.js";
import { useControllableState } from "../../internal/useControllableState.js";
import type { TShirtSizes } from "../../types.js";
import { sanitizeHref } from "../../utils/safe-html.js";
import styles from "./Kbar.module.scss";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface KbarItem {
  id: string;
  name: string;
  section: string;
  shortcut?: string[];
  keywords?: string;
  href?: string;
  perform?: () => void;
  icon?: IconName;
  description?: ReactNode;
  placeholder?: string;
  /** Drawn in the preview pane while the item is active (see `preview` on Kbar). */
  preview?: ReactNode;
}

/**
 * Decides which items a query shows, and in what order. Kbar renders exactly
 * what it returns: sections appear in the order of their first item, and items
 * keep the returned order within their section. Only called for a non-empty
 * query; an empty one lists every item.
 */
export type KbarFilter = (items: KbarItem[], query: string) => KbarItem[];

/** The palette's own words. Omitted fields keep the English default. */
export interface KbarLabels {
  /** The dialog's accessible name. Defaults to `"Command palette"`. */
  dialog?: string;
  /** The results list's accessible name. Defaults to `"Results"`. */
  results?: string;
  /** Shown when a query matches nothing. Defaults to `"No results found"`. */
  noResults?: string;
  /** The footer hint beside the arrow keys. Defaults to `"Navigate"`. */
  navigate?: string;
  /** The footer hint beside Enter. Defaults to `"Go to"`. */
  goTo?: string;
  /** The first tab, every section at once. Defaults to `"All"`. */
  all?: string;
  /** The tab row's accessible name. Defaults to `"Sections"`. */
  tabs?: string;
  /** The preview pane's accessible name. Defaults to `"Preview"`. */
  preview?: string;
}

const DEFAULT_LABELS: Required<KbarLabels> = {
  dialog: "Command palette",
  results: "Results",
  noResults: "No results found",
  navigate: "Navigate",
  goTo: "Go to",
  all: "All",
  tabs: "Sections",
  preview: "Preview",
};

/**
 * Where an anchored palette opens, in viewport pixels: its top-left corner at
 * `top`/`left`, or, when it does not fit below, its bottom edge at `above`
 * (the trigger's top edge, less a margin), so it grows upwards from there.
 */
export interface KbarAnchor {
  top: number;
  left: number;
  above?: number;
}

/** Where an anchored palette ended up: one of `top` or `bottom` is set. */
type KbarPlace = { left: number; top?: number; bottom?: number };

/** Below this width an anchored palette opens centred, as ⌘K does. */
const ANCHOR_MIN_VIEWPORT = 768;
const ANCHOR_MARGIN = 8;

/** Case-insensitive substring match on name, keywords and section, in the given order. */
const matchItems: KbarFilter = (items, query) => {
  const searchLower = query.toLowerCase();
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchLower) ||
      (item.keywords ? item.keywords.toLowerCase().includes(searchLower) : false) ||
      (item.section ? item.section.toLowerCase().includes(searchLower) : false),
  );
};

interface KbarOption {
  value: string;
  label: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  description?: ReactNode;
  href?: string;
  onClick?: () => void;
}

const SectionHeader = ({ id, label }: { id: string; label: string }) => (
  <Row
    id={id}
    paddingX="12"
    paddingBottom="8"
    paddingTop="12"
    textVariant="label-default-s"
    onBackground="neutral-weak"
  >
    {label}
  </Row>
);

/**
 * The search field is the combobox: focus stays in it while the arrow keys
 * move the active option, which `aria-activedescendant` points at, so typing
 * and choosing never fight over focus.
 */
const KbarSearchInput = ({
  id,
  placeholder,
  searchQuery,
  onSearchChange,
  onKeyDown,
  inputRef,
  size = "m",
  listboxId,
  activeOptionId,
}: {
  id: string;
  placeholder: string;
  searchQuery: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  size?: TShirtSizes;
  /** Set while there are results to show; the popup is collapsed otherwise. */
  listboxId?: string;
  activeOptionId?: string;
}) => (
  <Input
    id={id}
    placeholder={placeholder}
    aria-label={placeholder}
    role="combobox"
    aria-autocomplete="list"
    aria-expanded={Boolean(listboxId)}
    aria-controls={listboxId}
    aria-activedescendant={activeOptionId}
    value={searchQuery}
    onChange={onSearchChange}
    onKeyDown={onKeyDown}
    ref={inputRef}
    height={size}
    prefix={<Icon marginLeft="4" onBackground="neutral-weak" name="search" size="xs" />}
    autoComplete="off"
  />
);

export interface KbarTriggerProps extends Omit<React.ComponentProps<typeof Row>, "onClick"> {
  onClick?: () => void;
}

export const KbarTrigger = ({ onClick, children, ...rest }: KbarTriggerProps) => {
  return (
    <Row onClick={onClick} {...rest}>
      {children}
    </Row>
  );
};

export interface KbarContentProps {
  open: boolean;
  onClose: () => void;
  items: KbarItem[];
  placeholder?: string;
  /** The search field's height. */
  size?: TShirtSizes;
  /**
   * Your own matching and ranking: return the items to show for `query`, in
   * order. Without it, a case-insensitive substring match on name, keywords
   * and section, in the items' own order.
   */
  filter?: KbarFilter;
  /** The palette's own words, for a translated interface. */
  labels?: KbarLabels;
  /** Open at this point instead of the middle of the screen (see `anchor` on Kbar). */
  anchor?: KbarAnchor | null;
  /** A tab per section above the results, with All first. Tab and Shift+Tab move between them. */
  tabs?: boolean;
  /**
   * An item made from what the visitor typed, shown first in every tab: "Build
   * this", "Ask the docs", "Create a page named …". Return nothing to leave it out.
   */
  queryItem?: (query: string) => KbarItem | null | undefined;
  /**
   * A pane beside the results that draws the active item: what this returns,
   * else the item's own `preview`. Shown when this is set or any item has a
   * `preview`; hidden on phones.
   */
  preview?: (item: KbarItem) => ReactNode;
}

export const KbarContent = ({
  open,
  onClose,
  items,
  placeholder = "Search",
  size = "m",
  filter,
  labels,
  anchor,
  tabs = false,
  queryItem,
  preview,
}: KbarContentProps) => {
  const words = useLabels("kbar", DEFAULT_LABELS, labels);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // One highlight for mouse and keyboard: see useListInput.
  const listRef = useRef<HTMLDivElement>(null);
  useListInput(listRef, undefined, open);
  const { useNavigate } = useAdapters();
  const navigate = useNavigate();
  const [isClosing, setIsClosing] = useState(false);
  const [tab, setTab] = useState<string | null>(null);
  const [place, setPlace] = useState<KbarPlace | null>(null);
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const sectionId = (index: number) => `${baseId}-section-${index}`;

  const handleClose = useCallback(() => {
    setIsClosing(true);
    // Add a small delay to allow animations to complete
    requestAnimationFrame(() => {
      onClose();
    });
  }, [onClose]);

  // The item made from the query, if the app makes one.
  const typed = useMemo(() => {
    const query = searchQuery.trim();
    return query && queryItem ? (queryItem(query) ?? null) : null;
  }, [searchQuery, queryItem]);

  // Every item the palette can act on: the typed one first.
  const allItems = useMemo(() => (typed ? [typed, ...items] : items), [typed, items]);

  // The items the query matches, before a tab narrows them.
  const matched = useMemo(
    () => (searchQuery ? (filter ?? matchItems)(items, searchQuery) : items),
    [items, searchQuery, filter],
  );

  // One tab per section, in the order sections first appear in `items`.
  const tabNames = useMemo(
    () => (tabs ? Array.from(new Set(items.map((item) => item.section))) : []),
    [tabs, items],
  );
  const activeTab = tab && tabNames.includes(tab) ? tab : null;

  // The items the query shows, in the order to show them.
  const filteredItems = useMemo(() => {
    const inTab = activeTab ? matched.filter((item) => item.section === activeTab) : matched;
    return typed ? [typed, ...inTab] : inTab;
  }, [matched, activeTab, typed]);

  const hasPreview = Boolean(preview) || items.some((item) => item.preview != null);

  // Group items by section. `start` is the section's first index in the flat
  // list the arrow keys and `aria-activedescendant` count in.
  const sections = useMemo(() => {
    const names = Array.from(new Set(filteredItems.map((item) => item.section)));
    let start = 0;

    return names.map((section) => {
      const options = filteredItems
        .filter((item) => item.section === section)
        .map(
          (item): KbarOption => ({
            value: item.id,
            label: item.name,
            prefix: item.icon ? (
              <Icon name={item.icon} size="xs" onBackground="neutral-weak" />
            ) : undefined,
            suffix:
              item.shortcut && item.shortcut.length > 0 ? (
                <Row gap="2" style={{ transform: "scale(0.9)", transformOrigin: "right" }}>
                  {item.shortcut.map((key, i, keys) => (
                    <Row gap="2" key={i}>
                      <KbdCap minWidth="24" style={{ transform: "scale(0.8)" }}>
                        {key}
                      </KbdCap>
                      {i < keys.length - 1 && <Text onBackground="neutral-weak">+</Text>}
                    </Row>
                  ))}
                </Row>
              ) : undefined,
            description: item.description,
            href: sanitizeHref(item.href),
            onClick: item.perform
              ? () => {
                  item.perform?.();
                  onClose();
                }
              : undefined,
          }),
        );
      const group = { section, start, options };
      start += options.length;
      return group;
    });
  }, [filteredItems, onClose]);

  const options = useMemo(() => sections.flatMap((group) => group.options), [sections]);
  const hasResults = options.length > 0;
  const active = hasResults ? Math.min(activeIndex, options.length - 1) : -1;

  const activeItem =
    active >= 0 ? allItems.find((item) => item.id === options[active]?.value) : undefined;
  const previewContent = activeItem ? (preview?.(activeItem) ?? activeItem.preview) : null;

  // Handle item selection
  const handleSelect = useCallback(
    (index: number) => {
      const selectedOption = options[index];
      if (selectedOption) {
        const originalItem = allItems.find((item) => item.id === selectedOption.value);
        if (originalItem) {
          const href = sanitizeHref(originalItem.href);
          if (href) {
            navigate(href);
            handleClose();
          } else if (originalItem.perform) {
            originalItem.perform();
            handleClose();
          }
        }
      }
    },
    [options, allItems, navigate, handleClose],
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const count = options.length;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (count > 0) setActiveIndex((active + 1) % count);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (count > 0) setActiveIndex((active - 1 + count) % count);
        break;
      case "Home":
      case "End":
        if (count === 0) return;
        e.preventDefault();
        setActiveIndex(e.key === "Home" ? 0 : count - 1);
        break;
      case "Enter":
        if (active < 0) return;
        e.preventDefault();
        handleSelect(active);
        break;
      case "Tab": {
        // The search field is the dialog's only tab stop. Tab stays on it
        // rather than walking out to the page behind the modal overlay; with
        // tabs it moves between them instead.
        e.preventDefault();
        if (tabNames.length === 0) break;
        const order = [null, ...tabNames];
        const at = order.indexOf(activeTab);
        const next = (at + (e.shiftKey ? -1 : 1) + order.length) % order.length;
        setTab(order[next]);
        setActiveIndex(0);
        break;
      }
    }
  };

  // Keep the active option in view as the arrow keys move it. Focus no
  // longer goes to the option, so nothing else would scroll the list.
  useEffect(() => {
    if (active < 0) return;
    document.getElementById(`${baseId}-option-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [active, baseId]);

  // Escape closes the palette, and only the palette: it is caught before
  // anything else sees it and marked handled, so a Drawer, Dialog or Modal the
  // palette was opened from stays open.
  useEffect(() => {
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscapeKey, true);
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey, true);
    };
  }, [open, handleClose]);

  // Clear search query when kbar is closed
  useEffect(() => {
    if (!open) {
      setSearchQuery("");
      setActiveIndex(0);
      setTab(null);
    }
  }, [open]);

  // An anchored palette keeps inside the viewport, and opens centred where
  // there is no room for it beside its trigger.
  useIsomorphicLayoutEffect(() => {
    if (!open || !anchor || window.innerWidth < ANCHOR_MIN_VIEWPORT) {
      setPlace(null);
      return;
    }
    const width = containerRef.current?.offsetWidth ?? 0;
    const height = containerRef.current?.offsetHeight ?? 0;
    const left = Math.max(
      ANCHOR_MARGIN,
      Math.min(anchor.left, window.innerWidth - width - ANCHOR_MARGIN),
    );
    const roomBelow = window.innerHeight - anchor.top - ANCHOR_MARGIN;
    // A trigger low on the screen (a sidebar's foot) opens the palette upwards,
    // its bottom edge held there while the results change its height.
    if (height > roomBelow && anchor.above != null && anchor.above > roomBelow) {
      setPlace({ left, bottom: window.innerHeight - anchor.above });
    } else {
      setPlace({ left, top: anchor.top });
    }
  }, [open, anchor?.top, anchor?.left, anchor?.above]);

  // Focus search input when kbar is opened
  useEffect(() => {
    if (open && inputRef.current) {
      // Use a small timeout to ensure the component is fully rendered
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [open]);

  // Hand focus back to whatever had it before the palette opened — usually
  // its trigger — when it closes or unmounts. A layout effect runs before the
  // palette leaves the DOM; a passive one ran after, so focus sat on <body> in
  // between and a slow machine could see it there.
  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      opener?.focus();
    };
  }, [open]);

  // Handle search input change. A new query starts at the top of its results.
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setActiveIndex(0);
  };

  // Render nothing if not open
  if (!open) return null;

  // Create portal for the kbar
  return (
    <>
      {/* The whole panel, not just the results: the search field sits outside
          the list, and keys typed into it (Space among them) must not be
          swallowed as page-scroll keys. */}
      <ScrollLock enabled={open} allowScrollInElement={containerRef} />
      <Row
        position="fixed"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex={10}
        center={!anchor}
        background={anchor ? undefined : "overlay"}
        className={`${anchor ? styles.anchoredOverlay : styles.overlay} ${isClosing ? styles.closing : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}
      >
        <Column
          ref={containerRef}
          fitHeight
          maxWidth={hasPreview ? "m" : "xs"}
          background="floating"
          radius="l-4"
          border="neutral-alpha-medium"
          overflow="hidden"
          shadow="l"
          className={`${styles.content} ${anchor ? styles.anchored : ""} ${isClosing ? styles.closing : ""}`}
          style={
            anchor
              ? place
                ? { position: "fixed", top: place.top, bottom: place.bottom, left: place.left }
                : // measured on the first frame, then placed
                  { position: "fixed", top: anchor.top, left: anchor.left, opacity: 0 }
              : undefined
          }
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={words.dialog}
        >
          <Row fillWidth padding="8">
            <KbarSearchInput
              id={`${baseId}-search`}
              placeholder={placeholder}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onKeyDown={handleInputKeyDown}
              inputRef={inputRef}
              size={size}
              listboxId={hasResults ? listboxId : undefined}
              activeOptionId={hasResults ? optionId(active) : undefined}
            />
          </Row>
          {tabNames.length > 0 && (
            <Row
              role="tablist"
              aria-label={words.tabs}
              fillWidth
              gap="4"
              paddingX="8"
              paddingBottom="8"
              overflowX="auto"
            >
              {[null, ...tabNames].map((name) => (
                <ToggleButton
                  key={name ?? "__all"}
                  role="tab"
                  aria-selected={activeTab === name}
                  tabIndex={-1}
                  size="s"
                  selected={activeTab === name}
                  label={name ?? words.all}
                  onClick={() => {
                    setTab(name);
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                />
              ))}
            </Row>
          )}
          <Row fillWidth vertical="start">
            <Column
              ref={listRef}
              maxHeight="32rem"
              fillWidth
              padding="4"
              gap="2"
              overflowY="auto"
              radius="l"
              border
              role={hasResults ? "listbox" : undefined}
              id={hasResults ? listboxId : undefined}
              aria-label={hasResults ? words.results : undefined}
            >
              {sections.map((group, sectionIndex) => (
                // A labelled group per section, so the section name is read as
                // the options' context instead of loose text inside the list.
                <Column
                  key={group.section}
                  role="group"
                  aria-labelledby={sectionId(sectionIndex)}
                  fillWidth
                  gap="2"
                >
                  <SectionHeader id={sectionId(sectionIndex)} label={group.section} />
                  {group.options.map((option, i) => {
                    const index = group.start + i;
                    return (
                      <Option
                        key={option.value}
                        id={optionId(index)}
                        // Selection follows the active option, as in any
                        // single-select combobox; the look stays the keyboard
                        // highlight it always was.
                        aria-selected={index === active}
                        highlighted={index === active}
                        tabIndex={-1}
                        // Moved, not entered: the arrow keys also scroll the
                        // list under a resting mouse.
                        onPointerMove={(event: React.PointerEvent<HTMLDivElement>) => {
                          if (event.pointerType !== "touch" && index !== active) {
                            setActiveIndex(index);
                          }
                        }}
                        label={option.label}
                        value={option.value}
                        prefix={option.prefix}
                        suffix={option.suffix}
                        description={option.description}
                        {...(option.href
                          ? {
                              href: option.href,
                              onClick: undefined,
                              onLinkClick: handleClose,
                            }
                          : { onClick: option.onClick })}
                      />
                    );
                  })}
                </Column>
              ))}
              {searchQuery && filteredItems.length === 0 && (
                <Flex
                  fillWidth
                  center
                  paddingX="16"
                  paddingY="64"
                  textVariant="body-default-m"
                  onBackground="neutral-weak"
                >
                  {words.noResults}
                </Flex>
              )}
            </Column>
            {hasPreview && (
              <Column
                role="region"
                aria-label={words.preview}
                aria-live="polite"
                fillWidth
                maxHeight="32rem"
                overflow="hidden"
                marginLeft="8"
                radius="l"
                // An item with nothing to draw leaves the pane empty, not a box.
                border={previewContent != null ? "neutral-alpha-weak" : undefined}
                background={previewContent != null ? "neutral-alpha-weak" : undefined}
                fitHeight
                s={{ hide: true }}
              >
                {previewContent}
              </Column>
            )}
          </Row>
          <Row fillWidth paddingX="24" paddingY="8">
            <Row
              style={{ transform: "scale(0.8)", transformOrigin: "left" }}
              gap="8"
              onBackground="neutral-weak"
              textVariant="label-default-m"
              vertical="center"
            >
              <KbdCap minWidth="20">
                <Row>
                  <Icon name="chevronUp" size="xs" />
                </Row>
              </KbdCap>
              <KbdCap minWidth="20">
                <Row>
                  <Icon name="chevronDown" size="xs" />
                </Row>
              </KbdCap>
              <Text marginLeft="8" marginRight="24">
                {words.navigate}
              </Text>
              <KbdCap minWidth="20">
                <Row>
                  <Icon name="enter" size="xs" />
                </Row>
              </KbdCap>
              <Text marginLeft="8">{words.goTo}</Text>
            </Row>
          </Row>
        </Column>
      </Row>
    </>
  );
};

export interface KbarProps {
  items: KbarItem[];
  /**
   * The trigger, wrapped in a focusable row that opens the palette. Leave it
   * out to open the palette from your own Button or menu item with `open`.
   */
  children?: React.ReactNode;
  /** The search field's height. */
  size?: TShirtSizes;
  /** The search field's placeholder inside the palette. Defaults to "Search". */
  placeholder?: string;
  /**
   * Your own matching and ranking: return the items to show for `query`, in
   * order, and Kbar renders exactly that (sections in the order of their first
   * item). Without it, a case-insensitive substring match on name, keywords
   * and section. Only called for a non-empty query.
   */
  filter?: KbarFilter;
  /** The palette's own words, for a translated interface. */
  labels?: KbarLabels;
  /** Open or not, controlled. Leave it out to let Kbar keep its own state,
   *  starting from `defaultOpen`. */
  open?: boolean;
  /** The starting state of an uncontrolled Kbar (no `open`). */
  defaultOpen?: boolean;
  /** Called with the state Kbar moves to: on the trigger, ⌘K/Ctrl+K, a
   *  dismissal, and a route change. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Where the palette opens from its trigger. `"center"` (default) is the
   * middle of the screen; `"trigger"` drops it from the trigger, like a menu,
   * its left edge on the trigger's. ⌘K/Ctrl+K and a controlled `open` still
   * open it centred, and so does a phone.
   */
  anchor?: "center" | "trigger";
  /**
   * Toggle the palette with ⌘K/Ctrl+K. Default true. Turn it off on a second
   * Kbar mounted for another breakpoint, so one keypress opens one palette.
   */
  shortcut?: boolean;
  /** A tab per section above the results, with All first. Tab and Shift+Tab move between them. */
  tabs?: boolean;
  /**
   * An item made from what the visitor typed, shown first in every tab: "Build
   * this", "Ask the docs", "Create a page named …". Return nothing to leave it out.
   */
  queryItem?: (query: string) => KbarItem | null | undefined;
  /**
   * A pane beside the results that draws the active item: what this returns,
   * else the item's own `preview`. Shown when this is set or any item has a
   * `preview`; hidden on phones.
   */
  preview?: (item: KbarItem) => ReactNode;
  [key: string]: any; // Allow any additional props
}

export const Kbar = ({
  items,
  children,
  size,
  placeholder,
  filter,
  labels,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  anchor = "center",
  shortcut = true,
  tabs,
  queryItem,
  preview,
  ...rest
}: KbarProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const { usePathname } = useAdapters();
  const pathname = usePathname();

  const triggerRef = useRef<HTMLDivElement>(null);
  // Where Kbar sits in the tree, so the palette keeps the look of the
  // StyleScope (or data-theme section) around it, with or without a trigger.
  const markerRef = useRef<HTMLSpanElement>(null);
  const scope = useScopeAttributes(markerRef, open);
  // Set only when the trigger opened the palette; ⌘K leaves it centred.
  const [anchorAt, setAnchorAt] = useState<KbarAnchor | null>(null);

  const handleOpen = () => {
    const rect = anchor === "trigger" ? triggerRef.current?.getBoundingClientRect() : undefined;
    setAnchorAt(
      rect
        ? { top: rect.bottom + ANCHOR_MARGIN, left: rect.left, above: rect.top - ANCHOR_MARGIN }
        : null,
    );
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  // Close Kbar when pathname changes (not on mount, so defaultOpen holds).
  const lastPathname = useRef(pathname);
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    if (open) {
      handleClose();
    }
  }, [pathname]);

  // Add keyboard shortcut listener
  useEffect(() => {
    if (!shortcut) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Command+K (Mac) or Control+K (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault(); // Prevent default browser behavior
        setAnchorAt(null);
        setOpen((prev) => !prev); // Toggle Kbar open/close
      }
    };

    // Add the event listener
    document.addEventListener("keydown", handleKeyDown);

    // Clean up the event listener on component unmount
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [shortcut]);

  return (
    <>
      {children != null && (
        <KbarTrigger
          ref={triggerRef}
          tabIndex={0}
          // It is the element Tab lands on (its Button child stays a plain
          // div, through InsideControlContext), so it is the button: it had no role, and said nothing about
          // the palette it opens.
          role="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={handleOpen}
          onKeyDown={(e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpen();
            }
          }}
          {...rest}
        >
          <InsideControlContext.Provider value>{children}</InsideControlContext.Provider>
        </KbarTrigger>
      )}
      {open && <span ref={markerRef} hidden data-kbar-anchor="" />}
      {open &&
        createPortal(
          <div {...scope} style={{ display: "contents" }}>
            <KbarContent
              open={open}
              onClose={handleClose}
              items={items}
              placeholder={placeholder}
              size={size}
              filter={filter}
              labels={labels}
              anchor={anchorAt}
              tabs={tabs}
              queryItem={queryItem}
              preview={preview}
            />
          </div>,
          document.body,
        )}
    </>
  );
};
