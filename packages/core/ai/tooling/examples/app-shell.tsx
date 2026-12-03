"use client";

/**
 * The three shells from `ai/tooling/layouts.md`, as code that compiles.
 *
 * A recipe nobody ever ran is a suggestion. These live here so `pnpm typecheck`
 * covers them: if a prop is renamed or a component changes shape, the recipe
 * fails with everything else rather than going quietly stale in a markdown file.
 *
 * Read `ai/tooling/layouts.md` for what each decision is for — the scrolling pane, the
 * rail, the phone drawer, why nav selection needs the longest match rather
 * than an equality check.
 */
import type { IconName, WorkspaceSwitcherItem } from "@once-ui-system/core";
import {
  Avatar,
  Column,
  Line,
  Nav,
  NavItem,
  Row,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  SplitView,
  selectNavHref,
  WorkspaceSwitcher,
} from "@once-ui-system/core";
import { Scrubber } from "@once-ui-system/core/media";
import { Fragment } from "react";

export const Shell = ({
  children,
  nav,
  pathname,
  workspaces,
  workspace,
  onWorkspaceChange,
  user,
  saved,
}: {
  children: React.ReactNode;
  nav: Section[];
  pathname: string;
  workspaces: WorkspaceSwitcherItem[];
  workspace: string;
  onWorkspaceChange: (value: string) => void;
  user: { name: string; avatar?: string };
  // parseSidebarCookie(cookie) on the server, so the first paint has the right width.
  saved?: { width?: number; collapsed?: boolean };
}) => (
  <SidebarProvider persist="app" defaultWidth={saved?.width} defaultCollapsed={saved?.collapsed}>
    <Row fillWidth height="100dvh" padding="8" gap="8">
      <Sidebar aria-label="Workspace" expandOnHover>
        <SidebarHeader>
          <Row fillWidth gap="4" vertical="center">
            <Column flex={1} minWidth={0}>
              <WorkspaceSwitcher
                items={workspaces}
                value={workspace}
                onValueChange={onWorkspaceChange}
              />
            </Column>
            <SidebarTrigger icon="sidebar" />
          </Row>
        </SidebarHeader>
        <SidebarContent>
          <SideNav nav={nav} pathname={pathname} />
        </SidebarContent>
        <SidebarFooter>
          <Nav density="compact" aria-label="Account">
            <NavItem icon="help" label="Help" href="/help" />
            <NavItem
              label={user.name}
              href="/account"
              prefix={<Avatar size="xs" src={user.avatar} value={user.name[0]} />}
            />
          </Nav>
        </SidebarFooter>
      </Sidebar>
      <Column
        as="main"
        flex={1}
        minWidth={0}
        overflowY="auto"
        horizontal="center"
        background="surface"
        border
        radius="l"
      >
        <Row hide s={{ hide: false }} fillWidth padding="8">
          <SidebarTrigger />
        </Row>
        <Column maxWidth="xl" gap="m" paddingX="24" paddingY="32" fitHeight>
          {children}
        </Column>
      </Column>
    </Row>
  </SidebarProvider>
);

type Link = { href: string; label: string; icon: IconName; badge?: number };
type Section = { key: string; items: Link[] };

export const SideNav = ({ nav, pathname }: { nav: Section[]; pathname: string }) => {
  const current = selectNavHref(
    pathname,
    nav.flatMap((section) => section.items.map((item) => item.href)),
  );
  return (
    <Nav density="compact" tone="brand" aria-label="Product">
      {nav.map((section, index) => (
        <Fragment key={section.key}>
          {index > 0 && <Line marginY="4" background="neutral-alpha-weak" />}
          {section.items.map((item) => (
            <NavItem
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              selected={item.href === current}
            />
          ))}
        </Fragment>
      ))}
    </Nav>
  );
};

export const Editor = ({
  duration,
  time,
  setTime,
  tracks,
  pause,
}: {
  duration: number;
  time: number;
  setTime: (t: number) => void;
  tracks: React.ComponentProps<typeof Scrubber>["tracks"];
  pause: () => void;
}) => (
  <Column fill>
    <SplitView
      fill
      leftPanel={<Column fill overflowY="auto" />}
      rightPanel={<Column fill overflowY="auto" />}
      defaultSplit={0.28}
      minSplit={0.2}
      maxSplit={0.6}
      collapseBelow="s"
      labels={{ left: "Layers", right: "Canvas" }}
    />
    <Scrubber
      duration={duration}
      value={time}
      onValueChange={setTime}
      tracks={tracks}
      onGestureStart={pause}
    />
  </Column>
);
