"use client";

import {
  Column,
  Heading,
  HoverCard,
  IconButton,
  Line,
  PageTabs,
  Row,
  Text,
  type TextVariant,
} from "@once-ui-system/core";
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";
import classNames from "../internal/cx.js";
import styles from "./AppPageHeader.module.scss";
import { defaultAppShellLabels } from "./labels.js";
import { matchLength, pathOf } from "./matchPath.js";

/** One page of a section, in the header's tab row. */
export interface AppPageTab {
  href: string;
  label: string;
  /** A count, or a word such as "New". */
  badge?: ReactNode;
}

export interface AppPageHeaderProps {
  /** Left out, the nav entry's label. */
  title?: string;
  /** What the page needs explained, in a card behind an info icon by the title. */
  info?: ReactNode;
  /** A short fact beside the title that stays visible: a project's client. */
  subtitle?: ReactNode;
  /** The record's status, beside the title: a `Tag`. */
  tag?: ReactNode;
  /** The list a record belongs to. */
  back?: { href: string; label: string };
  /** The section's pages. Left out, the nav entry's `tabs`; `[]` for none. */
  tabs?: readonly AppPageTab[];
  /** The current tab's `href`. Left out, the path picks it; give it for tabs that are `?tab=` views. */
  value?: string;
  /**
   * Runs on a tab's click, before the link follows, as `PageTabs`' `onSelect`:
   * `event.preventDefault()` and navigate in a transition of your own, with
   * `pending` while it renders. A `?tab=` view shows no `loading.tsx`.
   */
  onTabSelect?: (tab: AppPageTab, event: MouseEvent<HTMLElement>) => void;
  /** The next tab is rendering. */
  pending?: boolean;
  /** At the end of the row: buttons, a New menu. */
  actions?: ReactNode;
  /** On phones, actions with an icon show only the icon; their label stays for screen readers. */
  compactActions?: boolean;
  /** The page column's width, so the header lines up with it. */
  maxWidth?: "s" | "m" | "l" | "xl" | "none";
  titleVariant?: TextVariant;
  titleClassName?: string;
}

/** How every page header in an app looks (`AppShell`'s `pageHeader`); a page's own props win. */
export type AppPageHeaderLook = Pick<
  AppPageHeaderProps,
  "maxWidth" | "titleVariant" | "titleClassName" | "compactActions"
>;

/** What the nav says about the page someone is on. */
export interface AppPageRoute {
  title: string;
  href: string;
  info?: string;
  tabs?: AppPageTab[];
}

interface PageHeaderState {
  pathname: string;
  route?: AppPageRoute;
  about: string;
  look?: AppPageHeaderLook;
  slot: HTMLElement | null;
  actions: HTMLElement | null;
  setActions: (node: HTMLElement | null) => void;
  /** The page draws the header itself; returns what gives it back. */
  claim: () => () => void;
  /** The first render in the browser is over, so an empty slot really is empty. */
  ready: boolean;
}

const PageHeaderContext = createContext<PageHeaderState | null>(null);

// Runs before the paint, so the nav's header and a page's own never show together.
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The bar's content: one row on a wide screen, the tabs on their own row on phones. */
function HeaderRow({
  title,
  info,
  subtitle,
  tag,
  back,
  tabs = [],
  value,
  onTabSelect,
  pending,
  actions,
  compactActions = false,
  maxWidth = "xl",
  titleVariant = "heading-strong-m",
  titleClassName,
  pathname,
  about,
  own,
  setActions,
}: Omit<AppPageHeaderProps, "title"> & {
  title: string;
  pathname?: string;
  about: string;
  /** The header names this very page, not the section it sits in. */
  own: boolean;
  setActions?: (node: HTMLElement | null) => void;
}) {
  let current = value;
  if (current === undefined && pathname !== undefined) {
    let best = -1;
    for (const tab of tabs) {
      const length = matchLength(pathname, tab.href);
      if (length > best) {
        best = length;
        current = tab.href;
      }
    }
  }
  const text = (
    <span className={styles.title} title={title}>
      {title}
    </span>
  );
  return (
    <Row
      fillWidth
      horizontal="center"
      paddingX="l"
      paddingY="8"
      borderBottom
      s={{ paddingX: "16" }}
    >
      <Row
        fillWidth
        maxWidth={maxWidth === "none" ? undefined : maxWidth}
        minHeight="40"
        vertical="center"
        gap="16"
        s={{ wrap: true, gap: "8" }}
      >
        <Row
          className={classNames(styles.name, back || tag || subtitle ? styles.record : undefined)}
          gap="8"
          vertical="center"
          minWidth={0}
        >
          {back ? (
            <IconButton
              href={back.href}
              icon="chevronLeft"
              size="m"
              variant="ghost"
              tooltip={back.label}
              tooltipPosition="bottom"
              aria-label={back.label}
            />
          ) : null}
          {own ? (
            <Heading as="h1" textVariant={titleVariant} className={styles.heading}>
              <span className={classNames(styles.title, titleClassName)} title={title}>
                {title}
              </span>
            </Heading>
          ) : (
            // The page below has its own heading; this names the section.
            <Text textVariant={titleVariant} className={classNames(styles.heading, titleClassName)}>
              {text}
            </Text>
          )}
          {tag}
          {subtitle ? (
            <Text
              textVariant="body-default-s"
              onBackground="neutral-weak"
              className={styles.heading}
            >
              <span className={styles.title}>{subtitle}</span>
            </Text>
          ) : null}
          {info ? (
            <HoverCard
              placement="bottom-start"
              trigger={
                <IconButton
                  type="button"
                  icon="info"
                  className={styles.info}
                  size="s"
                  variant="ghost"
                  aria-label={typeof info === "string" ? info : about}
                />
              }
            >
              <Column
                className={styles.card}
                padding="12"
                background="surface"
                border
                radius="m"
                shadow="l"
              >
                <Text textVariant="body-default-s" onBackground="neutral-medium">
                  {info}
                </Text>
              </Column>
            </HoverCard>
          ) : null}
        </Row>
        {tabs.length > 1 ? (
          <Row className={styles.tabs} flex={1} minWidth={0} vertical="center" gap="16">
            <Row s={{ hide: true }}>
              <Line vert height="24" />
            </Row>
            <Row flex={1} minWidth={0}>
              <PageTabs
                aria-label={title}
                size="m"
                value={current}
                onSelect={
                  onTabSelect &&
                  ((tab, event) => {
                    const own = tabs.find((entry) => entry.href === tab.href);
                    if (own) onTabSelect(own, event);
                  })
                }
                pending={pending}
                tabs={tabs.map(({ href, label, badge }) => ({ href, label, badge }))}
              />
            </Row>
          </Row>
        ) : null}
        <Row
          className={classNames(styles.actions, compactActions && styles.compact)}
          gap="8"
          vertical="center"
        >
          <Row ref={setActions} className={styles.slot} gap="8" vertical="center" />
          {actions}
        </Row>
      </Row>
    </Row>
  );
}

/** Whether the header names the page itself, so its title is the page's one h1. */
function namesPage(
  pathname: string | undefined,
  tabs: readonly AppPageTab[] | undefined,
  href: string | undefined,
  given: boolean,
  value: string | undefined,
): boolean {
  if (pathname === undefined || value !== undefined) return true;
  const here = pathOf(pathname);
  if (tabs && tabs.length > 1) return tabs.some((tab) => pathOf(tab.href) === here);
  return given || (href !== undefined && pathOf(href) === here);
}

/**
 * The page header of an `AppShell`: the title, its info card, the section's
 * tabs and the page's actions, in a bar that stays at the top of the surface.
 * Render it anywhere in a page or a section's layout and the shell shows it in
 * the bar. Outside an `AppShell` it draws in place.
 */
export function AppPageHeader(props: AppPageHeaderProps) {
  const shell = useContext(PageHeaderContext);
  const claim = shell?.claim;
  useClientLayoutEffect(() => claim?.(), [claim]);

  const title = props.title ?? shell?.route?.title;
  if (!title) return null;
  const tabs = props.tabs ?? shell?.route?.tabs;
  const row = (
    <HeaderRow
      {...shell?.look}
      {...props}
      title={title}
      info={props.info ?? shell?.route?.info}
      tabs={tabs}
      pathname={shell?.pathname}
      about={shell?.about ?? defaultAppShellLabels.about}
      own={namesPage(
        shell?.pathname,
        tabs,
        shell?.route?.href,
        props.title !== undefined,
        props.value,
      )}
      setActions={shell?.setActions}
    />
  );
  if (!shell) return row;
  if (shell.slot) return createPortal(row, shell.slot);
  // The server can't draw into the bar above, so the bar keeps the header's
  // height free (see `.bar` in the stylesheet) and the page doesn't move.
  return <span hidden data-page-header={tabs && tabs.length > 1 ? "tabs" : "title"} />;
}

/**
 * Buttons a page adds to the header its section already draws, at the end of
 * the row. On a page without a header they show in place.
 */
export function AppPageActions({ children }: { children: ReactNode }) {
  const shell = useContext(PageHeaderContext);
  if (shell?.actions) return createPortal(children, shell.actions);
  return !shell || shell.ready ? children : null;
}

/** The shell's side: the bar, and what a page needs to fill it. */
export function PageHeaderFrame({
  pathname,
  route,
  always,
  about,
  look,
  children,
}: {
  pathname: string;
  route?: AppPageRoute;
  /** `"header": true`: every page gets the nav's title and tabs. */
  always: boolean;
  about: string;
  look?: AppPageHeaderLook;
  children: ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [actions, setActions] = useState<HTMLElement | null>(null);
  const [claims, setClaims] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const claim = useMemo(
    () => () => {
      setClaims((n) => n + 1);
      return () => setClaims((n) => n - 1);
    },
    [],
  );
  const state = useMemo(
    () => ({ pathname, route, about, look, slot, actions, setActions, claim, ready }),
    [pathname, route, about, look, slot, actions, claim, ready],
  );
  const drawn = claims === 0 && route && (always || (route.tabs?.length ?? 0) > 1);
  return (
    <PageHeaderContext.Provider value={state}>
      <Column ref={setSlot} className={styles.bar} fillWidth background="surface">
        {drawn ? (
          <HeaderRow
            {...look}
            title={route.title}
            info={route.info}
            tabs={route.tabs}
            pathname={pathname}
            about={about}
            own={namesPage(pathname, route.tabs, route.href, false, undefined)}
            setActions={setActions}
          />
        ) : null}
      </Column>
      {children}
    </PageHeaderContext.Provider>
  );
}
