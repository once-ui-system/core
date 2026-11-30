"use client";

import {
  Avatar,
  Breadcrumbs,
  Button,
  Column,
  Dropdown,
  Icon,
  Kbar,
  type KbarItem,
  Line,
  Nav,
  NavItem,
  Option,
  Row,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  selectNavHref,
  Text,
  ThemeSwitcher,
  WorkspaceSwitcher,
} from "@once-ui-system/core";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { app, nav, navLinks, user, workspaces } from "../resources/app";

/**
 * The signed-in frame on core's Sidebar: the workspace switcher and the fold
 * button on top, flat nav sections split by lines, the account at the foot, an
 * icon rail when folded (⌘B), a drawer below `s`. Only the content panel
 * scrolls. Edit src/resources/app.ts for the name, user and nav; edit this file
 * only to change the frame itself.
 */
export function AppShell({
  children,
  saved,
}: {
  children: React.ReactNode;
  saved?: { width?: number; collapsed?: boolean };
}) {
  const pathname = usePathname() ?? "";
  const current = selectNavHref(
    pathname,
    navLinks.map((link) => link.href),
  );
  const [workspace, setWorkspace] = useState(workspaces[0].value);
  const [searchOpen, setSearchOpen] = useState(false);

  const page = navLinks.find((link) => link.href === current);
  const crumbs = [
    { label: app.name, href: navLinks[0].href },
    ...(page ? [{ label: page.label }] : []),
  ];

  const commands: KbarItem[] = navLinks.map((link) => ({
    id: link.href,
    name: link.label,
    section: "Pages",
    shortcut: [],
    keywords: link.label.toLowerCase(),
    href: link.href,
    icon: link.icon,
  }));

  return (
    <SidebarProvider persist="app" defaultWidth={saved?.width} defaultCollapsed={saved?.collapsed}>
      <Row fillWidth height="100dvh" padding="8" gap="8">
        <Sidebar aria-label="Workspace" expandOnHover>
          <SidebarHeader>
            <Row fillWidth gap="4" vertical="center">
              <Column flex={1} minWidth={0}>
                <WorkspaceSwitcher
                  items={workspaces}
                  value={workspace}
                  onValueChange={setWorkspace}
                />
              </Column>
              <SidebarTrigger icon="sidebar" />
            </Row>
          </SidebarHeader>
          <SidebarContent>
            <Nav density="compact" tone="brand" aria-label="Main">
              {nav.map((section, index) => (
                <Fragment key={section.key}>
                  {index > 0 && <Line marginY="4" background="neutral-alpha-weak" />}
                  {section.items.map((link) => (
                    <NavItem
                      key={link.href}
                      href={link.href}
                      icon={link.icon}
                      label={link.label}
                      selected={link.href === current}
                    />
                  ))}
                </Fragment>
              ))}
            </Nav>
          </SidebarContent>
          <SidebarFooter>
            <Nav density="compact" aria-label="Account">
              <Dropdown
                placement="right-end"
                trigger={
                  <NavItem
                    label={user.name}
                    prefix={
                      <Avatar
                        size="xs"
                        value={initials(user.name)}
                        src={user.avatar || undefined}
                      />
                    }
                  />
                }
              >
                <Column padding="4" gap="2" minWidth="12rem">
                  <Column paddingX="12" paddingY="8">
                    <Text textVariant="label-strong-s">{user.name}</Text>
                    <Text textVariant="body-default-xs" onBackground="neutral-weak">
                      {user.email}
                    </Text>
                  </Column>
                  <Option
                    value="sign-out"
                    label="Sign out"
                    prefix={<Icon name="logout" size="s" onBackground="neutral-weak" />}
                  />
                </Column>
              </Dropdown>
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
          <Row fillWidth vertical="center" gap="8" paddingX="16" paddingY="8">
            {/* Opens the sidebar's drawer on a phone; above `s` the sidebar is in view. */}
            <Row hide s={{ hide: false }}>
              <SidebarTrigger />
            </Row>
            <Row flex={1} minWidth={0}>
              <Breadcrumbs items={crumbs} />
            </Row>
            <Button
              size="s"
              variant="secondary"
              prefixIcon="search"
              label="Search"
              onClick={() => setSearchOpen(true)}
            />
            <ThemeSwitcher collapsed direction="column" />
          </Row>
          <Column maxWidth="xl" paddingX="24" paddingY="32" fitHeight>
            {children}
          </Column>
        </Column>
      </Row>
      <Kbar items={commands} open={searchOpen} onOpenChange={setSearchOpen} />
    </SidebarProvider>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
