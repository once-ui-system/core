"use client";

import {
  type AppManifest,
  AppShell,
  appExampleManifest,
  appSettingsSections,
  createDemoAccountAdapter,
  HelpMenu,
  resolveAppNav,
} from "@once-ui-system/blocks";
import { Column, Grid, Heading, Row, StatTile, Text } from "@once-ui-system/core";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

// The worked app.json drawn by AppShell from fake adapters: the Aveiro 2.0
// rail for the demo brand Fjell. Every href moves under /app-shell-proof so
// the nav works in the dev app: /app-shell-proof/fjell/sites, and so on.
// ?role=owner shows the Platform section, ?settings=appearance opens Settings.

const BASE = "/app-shell-proof";

function underBase(manifest: AppManifest): AppManifest {
  const move = (href: string) => (href.startsWith("/") ? `${BASE}${href}` : href);
  const copy: AppManifest = JSON.parse(JSON.stringify(manifest));
  copy.app.home = move(copy.app.home);
  if (copy.workspaces) copy.workspaces.route = move(copy.workspaces.route);
  if (copy.billing) copy.billing.plans = move(copy.billing.plans);
  for (const section of copy.nav.sections)
    for (const item of section.items) {
      item.href = move(item.href);
      item.match = item.match?.map(move);
      for (const child of item.items ?? []) child.href = move(child.href);
    }
  return copy;
}

const manifest = underBase(appExampleManifest);

const workspaces = [
  { value: "fjell", label: "Fjell", description: "Owner" },
  { value: "halden", label: "Halden & Co", description: "Editor" },
  { value: "ember", label: "Ember", description: "Admin" },
];

export default function AppShellProof() {
  const pathname = usePathname() ?? BASE;
  const router = useRouter();
  const current = pathname.split("/")[2] || "fjell";
  const [role] = useState(() =>
    typeof window === "undefined"
      ? "owner"
      : (new URLSearchParams(window.location.search).get("role") ?? "owner"),
  );
  // A stand-in for the person's account: choices kept for this tab only.
  const preferences = useMemo(() => {
    const saved: Record<string, string> = {};
    return {
      load: async () => saved,
      save: (key: string, value: string) => {
        saved[key] = value;
      },
    };
  }, []);
  const settingsSections = useMemo(
    () => appSettingsSections({ account: createDemoAccountAdapter({ latency: 0 }) }),
    [],
  );
  const page = resolveAppNav(manifest, { pathname, workspace: current, role }).items.find(
    (item) => item.selected,
  );

  return (
    <Column position="fixed" top="0" left="0" right="0" bottom="0" zIndex={1} background="page">
      <AppShell
        manifest={manifest}
        pathname={pathname}
        adapters={{
          user: { name: "Maya Okafor", email: "maya@fjell.example" },
          workspaces: {
            items: workspaces,
            current,
            onChange: (value) => router.push(pathname.replace(`/${current}`, `/${value}`)),
          },
          role,
          badges: { inbox: 3 },
          notifications: { unread: 2 },
          onFeedback: () => {},
          feedbackUnread: true,
          onSignOut: () => {},
          settingsSections,
          preferences,
        }}
        slots={{
          StorageMeter: (
            <Column paddingX="12" paddingY="8">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                2.4 of 10 GB
              </Text>
            </Column>
          ),
        }}
      >
        <Column maxWidth="l" paddingX="32" paddingY="40" gap="32">
          <Row fillWidth vertical="center" horizontal="between" gap="16">
            <Heading textVariant="display-strong-xs">{page?.label ?? "Home"}</Heading>
            {/* An app's own header: one Help menu instead of a lightbulb and a megaphone. */}
            <HelpMenu onFeedback={() => {}} onChangelog={() => {}} docs="/docs" unread />
          </Row>
          <Grid columns="3" s={{ columns: "1" }} gap="16">
            <StatTile label="Visitors" value="12,480" />
            <StatTile label="Subscribers" value="3,912" />
            <StatTile label="Posts this week" value="14" />
          </Grid>
          <Column background="page" border radius="l" padding="24" gap="8">
            <Text textVariant="label-strong-m">The page is the app's own</Text>
            <Text onBackground="neutral-weak">
              Everything around this panel comes from app.json.
            </Text>
          </Column>
        </Column>
      </AppShell>
    </Column>
  );
}
