"use client";

import {
  Avatar,
  Column,
  Heading,
  Line,
  Nav,
  NavGroup,
  NavItem,
  Row,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  Text,
  WorkspaceSwitcher,
} from "@once-ui-system/core";
import { useState } from "react";

const workspaces = [
  { value: "lumen", label: "Lumen", description: "Owner" },
  { value: "fjell", label: "Fjell", description: "Admin" },
];

// The 3.2.0 bench's sidebar (t01): open NavGroups with a selected child on the
// light page backdrop, next to flat rows split by lines. Screenshot it in both
// themes to check the selected, hover and open-group fills.
export default function SidebarTonesProof() {
  const [workspace, setWorkspace] = useState("lumen");
  return (
    <SidebarProvider persist={false}>
      <Row fillWidth background="page" style={{ minHeight: "100vh" }}>
        <Sidebar aria-label="Workspace">
          <SidebarHeader>
            <Row fillWidth gap="4" vertical="center" padding="8">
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
            <Nav density="compact" tone="brand" aria-label="Product">
              <NavItem icon="home" label="Home" href="#home" />
              <NavItem icon="inbox" label="Inbox" href="#inbox" badge={3} />
              <Line marginY="4" background="neutral-alpha-weak" />
              <NavGroup label="Analytics" icon="trendUp" defaultOpen>
                <NavItem label="Overview" href="#overview" selected />
                <NavItem label="Reports" href="#reports" />
              </NavGroup>
              <NavGroup label="Workspace" icon="folder" defaultOpen>
                <NavItem label="Projects" href="#projects" />
                <NavItem label="Settings" href="#settings" />
              </NavGroup>
              <NavGroup label="Billing" icon="document">
                <NavItem label="Invoices" href="#invoices" />
              </NavGroup>
            </Nav>
          </SidebarContent>
          <SidebarFooter>
            <Nav density="compact" aria-label="Account">
              <NavItem icon="help" label="Help" href="#help" />
              <NavItem
                label="Maya Okafor"
                href="#account"
                prefix={<Avatar size="xs" value="MO" />}
              />
            </Nav>
          </SidebarFooter>
        </Sidebar>
        <Column flex={1} padding="8">
          <Column
            fill
            background="surface"
            radius="l"
            border="neutral-alpha-weak"
            padding="32"
            gap="16"
          >
            <Heading textVariant="display-strong-xs">Welcome back, Maya</Heading>
            <Text onBackground="neutral-weak">
              Selected, hover and open-group fills on the page backdrop.
            </Text>
          </Column>
        </Column>
      </Row>
    </SidebarProvider>
  );
}
