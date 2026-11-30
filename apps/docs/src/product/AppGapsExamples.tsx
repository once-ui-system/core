"use client";

import {
  Button,
  Column,
  Heading,
  Media,
  PageTabs,
  Row,
  TabBar,
  TabBarItem,
  TabBarMore,
  Text,
} from "@once-ui-system/core";
import { Treemap } from "@once-ui-system/core/data";
import {
  createMemoryMediaAdapter,
  type MediaAsset,
  MediaLibrary,
  MediaPicker,
} from "@once-ui-system/core/media";
import { useMemo, useState, useTransition } from "react";

const VIEWS = [
  { href: "#contracts", value: "contracts", label: "Contracts" },
  { href: "#payments", value: "payments", label: "Payments", badge: 3 },
  { href: "#files", value: "files", label: "Files" },
  { href: "#chat", value: "chat", label: "Chat" },
  { href: "#updates", value: "updates", label: "Updates" },
];

/**
 * PageTabs with a slow "navigation": the clicked tab is selected at once and
 * the row is aria-busy until `value` catches up, as it would after a real
 * router.push renders the next page.
 */
export function PageTabsExample() {
  const [value, setValue] = useState("payments");
  const [pending, startTransition] = useTransition();
  return (
    <Column fillWidth gap="16">
      <PageTabs
        aria-label="Project views"
        tabs={VIEWS}
        value={value}
        pending={pending}
        onSelect={(tab, event) => {
          event.preventDefault();
          startTransition(async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            setValue(tab.value ?? tab.href);
          });
        }}
      />
      <Text textVariant="body-default-s" onBackground="neutral-weak">
        Current page: {VIEWS.find((view) => view.value === value)?.label}
      </Text>
    </Column>
  );
}

/** The segmented look: the same links inside a bordered rail. */
export function PageTabsSegmentedExample() {
  const [value, setValue] = useState("week");
  return (
    <PageTabs
      aria-label="Range"
      look="segmented"
      size="s"
      tabs={[
        { href: "#day", value: "day", label: "Day" },
        { href: "#week", value: "week", label: "Week" },
        { href: "#month", value: "month", label: "Month" },
      ]}
      value={value}
      onSelect={(tab, event) => {
        event.preventDefault();
        setValue(tab.value ?? tab.href);
      }}
    />
  );
}

/**
 * A phone-sized frame whose TabBar ends in TabBarMore. The frame's transform
 * keeps the fixed bar and its sheet inside the docs page.
 */
export function TabBarMoreExample() {
  const [current, setCurrent] = useState("home");
  const [open, setOpen] = useState(false);
  const places = [
    { id: "projects", icon: "folder", label: "Projects" },
    { id: "finances", icon: "barChart", label: "Finances" },
    { id: "settings", icon: "settings", label: "Settings" },
    { id: "help", icon: "help", label: "Help" },
    { id: "feedback", icon: "chat", label: "Feedback" },
  ] as const;
  return (
    <Column
      fillWidth
      maxWidth="22rem"
      height="32rem"
      radius="xl"
      border
      background="page"
      overflow="hidden"
      style={{ transform: "translateZ(0)" }}
    >
      <Column fillWidth flex={1} padding="24" gap="8">
        <Heading as="h3" textVariant="heading-strong-l">
          {current.charAt(0).toUpperCase() + current.slice(1)}
        </Heading>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          Tap More: the places that didn't fit open as tiles on a sheet, with the workspace and
          account at its foot.
        </Text>
      </Column>
      <TabBar aria-label="Product" showBelow={false} spacer>
        <TabBarItem
          icon="home"
          label="Home"
          selected={current === "home"}
          onClick={() => setCurrent("home")}
        />
        <TabBarItem
          icon="person"
          label="Clients"
          selected={current === "clients"}
          onClick={() => setCurrent("clients")}
        />
        <TabBarItem
          icon="document"
          label="Contracts"
          badge={2}
          selected={current === "contracts"}
          onClick={() => setCurrent("contracts")}
        />
        <TabBarMore
          open={open}
          onOpenChange={setOpen}
          places={places.map((place) => ({ href: "#", icon: place.icon, label: place.label }))}
          footer={
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Fjell workspace · Account
            </Text>
          }
        />
      </TabBar>
    </Column>
  );
}

const DEMO_IMAGES = ["01", "02", "03", "04", "05", "06", "07", "08"];

function useDemoAdapter() {
  return useMemo(
    () =>
      createMemoryMediaAdapter({
        latency: 300,
        pageSize: 12,
        folders: [
          { id: "brand", name: "Brand", parentId: null },
          { id: "launch", name: "Launch film", parentId: null },
          { id: "stills", name: "Stills", parentId: "launch" },
        ],
        assets: DEMO_IMAGES.map((n, index) => ({
          id: `still-${n}`,
          name: `still-${n}.jpg`,
          src: `/images/movies/${n}.jpg`,
          kind: "image" as const,
          folderId: index < 2 ? "brand" : index < 5 ? "stills" : null,
        })),
      }),
    [],
  );
}

/** MediaLibrary on the in-memory adapter: browse, upload, rename, move, delete. */
export function MediaLibraryExample() {
  const adapter = useDemoAdapter();
  return (
    <Row fillWidth height="36rem">
      <MediaLibrary adapter={adapter} />
    </Row>
  );
}

/** MediaPicker: the "choose an image" dialog over the same adapter. */
export function MediaPickerExample() {
  const adapter = useDemoAdapter();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<MediaAsset | null>(null);
  return (
    <Row gap="16" vertical="center" wrap>
      <Button label="Choose an image" prefixIcon="image" onClick={() => setOpen(true)} />
      {picked && (
        <Row gap="12" vertical="center">
          <Media src={picked.src} alt={picked.name} width={4} height={4} radius="m" />
          <Text textVariant="body-default-s">{picked.name}</Text>
        </Row>
      )}
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        adapter={adapter}
        accept={["image"]}
        onPick={(assets) => {
          setPicked(assets[0] ?? null);
          setOpen(false);
        }}
      />
    </Row>
  );
}

const HOLDINGS = [
  { label: "Fjell", value: 4200, change: 0.18, shares: 42, cost: 3560 },
  { label: "Halden", value: 2600, change: -0.06, shares: 130, cost: 2770 },
  { label: "Ember", value: 1900, change: 0.04, shares: 19, cost: 1830 },
  { label: "Quill", value: 1300, change: -0.21, shares: 65, cost: 1650 },
];

/** Treemap with `details`: extra lines in each tile's hover card. */
export function TreemapDetailsExample() {
  return (
    <Treemap
      title="Holdings"
      data={HOLDINGS}
      toneKey="change"
      toneFormat="percent"
      valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      details={(row) => [`${row.shares} shares`, `Cost €${row.cost.toLocaleString("en")}`]}
    />
  );
}
