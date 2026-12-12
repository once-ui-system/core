"use client";

import {
  Avatar,
  Logo,
  Nav,
  NavItem,
  NavSection,
  Row,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@once-ui-system/core";

// Studio's dashboard rail (a community report, 12 Dec): a rail folded to icons
// with a NavSection, a mark and pin in the header and an avatar at its foot.
export default function RailSectionProof() {
  return (
    <Row fillWidth background="page" style={{ minHeight: "100vh" }}>
      {[true, false].map((collapsed) => (
        <SidebarProvider key={String(collapsed)} persist={false} defaultCollapsed={collapsed} minWidth={224}>
          <Sidebar aria-label={collapsed ? "Folded" : "Open"} collapsible="rail" expandOnHover style={{ height: "100vh" }}>
            <SidebarHeader>
              <Row fillWidth minWidth={224} gap="8" vertical="center">
                <Nav density="compact" flex={1} minWidth={0} aria-label="Brand">
                  <Row vertical="center" horizontal="center" minHeight="40" style={{ width: "2.25rem" }}>
                    <Logo icon="/trademarks/icon-dark.svg" size="s" href="#" aria-label="Home" />
                  </Row>
                </Nav>
                <SidebarTrigger icon="sidebar" labels={{ collapse: "Unpin", expand: "Pin open" }} />
              </Row>
            </SidebarHeader>
            <SidebarContent>
              <Nav density="compact" tone="brand" gap="4" aria-label="Spaces">
                <NavItem label="Home" icon="home" href="#home" selected />
                <NavItem label="Studio" icon="video" href="#studio" />
                <NavSection label="Tools">
                  <NavItem label="Canvas" icon="sparkle" href="#canvas" />
                  <NavItem label="Docs" icon="book" href="#docs" />
                </NavSection>
              </Nav>
            </SidebarContent>
            <SidebarFooter>
              <Nav density="compact" tone="brand" gap="4" aria-label="More">
                <NavItem label="Search" icon="search" />
                <Row paddingY="4" horizontal="center" style={{ width: "2.25rem" }}>
                  <Avatar size={32} value="LT" />
                </Row>
              </Nav>
            </SidebarFooter>
          </Sidebar>
        </SidebarProvider>
      ))}
    </Row>
  );
}
