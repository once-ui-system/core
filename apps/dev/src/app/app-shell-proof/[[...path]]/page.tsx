"use client";

import {
  type AppManifest,
  AppPageHeader,
  AppShell,
  appExampleManifest,
  appSettingsSections,
  createDemoAccountAdapter,
  resolveAppNav,
} from "@once-ui-system/blocks";
import {
  Button,
  Column,
  Grid,
  Heading,
  IconButton,
  Row,
  StatTile,
  Tag,
  Text,
} from "@once-ui-system/core";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChatProof } from "../../chat-screen-proof/ChatProof";
import { InboxProof } from "../../chat-screen-proof/InboxProof";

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

// ?logo=1 also gives Analytics two pages under it: a row with children, which
// the folded rail shows as a menu.
function withChildren(source: AppManifest): AppManifest {
  const copy: AppManifest = JSON.parse(JSON.stringify(source));
  for (const section of copy.nav.sections)
    for (const item of section.items)
      if (item.id === "analytics")
        item.items = [
          { id: "traffic", label: "Traffic", href: `${item.href}/traffic` },
          { id: "revenue", label: "Revenue", href: `${item.href}/revenue` },
        ];
  return copy;
}

// ?customize=1: people may arrange the nav, and three rows start under More.
function customizable(source: AppManifest): AppManifest {
  const copy = withChildren(source);
  copy.nav.customize = true;
  for (const section of copy.nav.sections)
    for (const item of section.items)
      if (["inbox", "products", "analytics"].includes(item.id)) item.more = true;
  return copy;
}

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
  // ?bar=1: an app's own phone top bar (a title and an icon) with the
  // shell's Help, bell and avatar at its end, on a page that scrolls the window.
  const [bar] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("bar"),
  );
  // ?logo=1: no workspaces, so the rail's header is the app's Logo.
  const [logo] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("logo"),
  );
  // ?sheet=1: More opens the bottom sheet instead of the page of tiles.
  const [sheet] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("sheet"),
  );
  // ?theme=light|dark: the app.json's default theme, for screenshots of either.
  const [theme] = useState(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("theme"),
  );
  const [customize] = useState(
    () =>
      typeof window !== "undefined" && new URLSearchParams(window.location.search).has("customize"),
  );
  const chosen = useMemo<AppManifest>(
    () =>
      customize
        ? customizable(manifest)
        : sheet && manifest.phone
          ? { ...manifest, phone: { ...manifest.phone, moreLook: "sheet" } }
          : logo
            ? withChildren(manifest)
            : bar && manifest.phone
              ? {
                  ...manifest,
                  phone: { ...manifest.phone, topBar: ["help", "notifications", "account"] },
                  slots: { ...manifest.slots, "main.header": "PhoneBar" },
                }
              : manifest,
    [bar, logo, sheet, customize],
  );
  // ?header=1: a record's page header, with a long name and more tabs than fit.
  const [header] = useState(
    () =>
      typeof window !== "undefined" && new URLSearchParams(window.location.search).has("header"),
  );
  // ?chat=1: a ChatScreen as the page, to check the shell hands it its height.
  const [chat] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("chat"),
  );
  // ?inbox=1: a FillScreen with a conversation list beside the chat.
  const [inbox] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("inbox"),
  );
  const shown = useMemo<AppManifest>(
    () =>
      (theme === "light" || theme === "dark") && chosen.appearance?.theme
        ? {
            ...chosen,
            appearance: {
              ...chosen.appearance,
              theme: { ...chosen.appearance.theme, default: theme },
            },
          }
        : chosen,
    [chosen, theme],
  );
  const page = resolveAppNav(manifest, { pathname, workspace: current, role }).items.find(
    (item) => item.selected,
  );

  return (
    <Column
      position={bar ? undefined : "fixed"}
      top="0"
      left="0"
      right="0"
      bottom="0"
      zIndex={1}
      background="page"
    >
      <AppShell
        manifest={shown}
        pathname={pathname}
        adapters={{
          user: { name: "Maya Okafor", email: "maya@fjell.example" },
          workspaces: logo
            ? undefined
            : {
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
          PhoneBar: (
            <Row hide s={{ hide: false }} minHeight="56" vertical="center" gap="4" paddingLeft="16">
              <Row flex={1}>
                <Text textVariant="label-strong-m">Fjell</Text>
              </Row>
              <IconButton icon="sparkle" size="m" variant="ghost" tooltip="Assistant" />
            </Row>
          ),
          StorageMeter: (
            <Column paddingX="12" paddingY="8">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                2.4 of 10 GB
              </Text>
            </Column>
          ),
        }}
      >
        {header ? (
          <AppPageHeader
            title="Harbour sauna and boat house, second season refit and signage"
            subtitle="Halden & Co"
            info="What the client sees is under Shared."
            tag={<Tag size="s" label="Active" />}
            back={{ href: `${BASE}/${current}/sites`, label: "Projects" }}
            value={`${pathname}?tab=files`}
            tabs={["Overview", "Files", "Studio", "Contracts", "Payments", "Chat", "Updates"].map(
              (label) => ({ href: `${pathname}?tab=${label.toLowerCase()}`, label }),
            )}
            compactActions
            actions={<Button size="s" prefixIcon="plus" label="New" />}
          />
        ) : null}
        {inbox ? (
          <InboxProof />
        ) : chat ? (
          <ChatProof />
        ) : (
          <Column maxWidth="l" paddingX="32" paddingY="40" gap="32">
            <Heading textVariant="display-strong-xs">{page?.label ?? "Home"}</Heading>
            <Grid columns="3" s={{ columns: "1" }} gap="16">
              <StatTile label="Visitors" value="12,480" />
              <StatTile label="Subscribers" value="3,912" />
              <StatTile label="Posts this week" value="14" />
            </Grid>
            {bar
              ? Array.from({ length: 12 }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed filler rows
                  <StatTile key={i} label={`Row ${i + 1}`} value="—" />
                ))
              : null}
            <Column background="page" border radius="l" padding="24" gap="8">
              <Text textVariant="label-strong-m">The page is the app's own</Text>
              <Text onBackground="neutral-weak">
                Everything around this panel comes from app.json.
              </Text>
            </Column>
          </Column>
        )}
      </AppShell>
    </Column>
  );
}
