"use client";

import {
  Column,
  Nav,
  NavGroup,
  NavItem,
  NavSection,
  Row,
  StyleScope,
  Text,
} from "@once-ui-system/core";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Proof() {
  const openOn = useSearchParams().get("on") === "hover" ? "hover" : "click";
  return (
    <StyleScope config={{ theme: "dark" }} fillWidth>
      <Row fillWidth background="page" style={{ minHeight: "100vh" }}>
        <Column padding="8" borderRight="neutral-alpha-weak" style={{ width: 240, flexShrink: 0 }}>
          <Nav
            aria-label="Platform"
            density="compact"
            variant="subtle"
            groups="flyout"
            groupsOpenOn={openOn}
          >
            <NavItem icon="home" label="Home" />
            <NavItem icon="sparkle" label="Agents" />
            <NavGroup icon="music" label="Audio" selected>
              <NavItem label="Live" selected />
              <NavItem label="Realtime" />
              <NavItem label="Translate" />
              <NavItem label="Text to speech" />
              <NavItem label="Voices" />
            </NavGroup>
            <NavGroup icon="image" label="Images">
              <NavItem label="Generate" />
              <NavItem label="Edit" />
            </NavGroup>
            <NavItem icon="code" label="Codex" />
            <NavSection label="Manage">
              <NavItem icon="key" label="API keys" />
              <NavItem icon="settings" label="Settings" />
            </NavSection>
          </Nav>
        </Column>
        <Column fill padding="32">
          <Text onBackground="neutral-weak">groups="flyout", groupsOpenOn="{openOn}"</Text>
        </Column>
      </Row>
    </StyleScope>
  );
}

export default function NavFlyoutProof() {
  return (
    <Suspense>
      <Proof />
    </Suspense>
  );
}
