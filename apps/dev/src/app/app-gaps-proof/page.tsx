"use client";

import {
  Column,
  Heading,
  PageTabs,
  StatTile,
  StatTiles,
  TabBar,
  TabBarItem,
  TabBarMore,
  Text,
} from "@once-ui-system/core";
import { BreakdownList, Treemap } from "@once-ui-system/core/data";
import { useState } from "react";

const views = [
  { href: "#contracts", value: "contracts", label: "Contracts" },
  { href: "#payments", value: "payments", label: "Payments", badge: 3 },
  { href: "#files", value: "files", label: "Files" },
  { href: "#chat", value: "chat", label: "Chat" },
  { href: "#updates", value: "updates", label: "Updates" },
];

const pages = [
  { label: "/", value: 4210 },
  { label: "/pricing", value: 1830 },
  { label: "/docs/getting-started", value: 1204 },
  { label: "/blog/launch-week", value: 640 },
  { label: "/contact", value: 210 },
  { label: "/careers", value: 90 },
  { label: "/legal", value: 40 },
];

const holdings = [
  { label: "Fjell", value: 4200, change: 12, shares: 40, cost: "88.10" },
  { label: "Halden & Co", value: 2600, change: -6, shares: 120, cost: "23.40" },
  { label: "Ember", value: 1500, change: 3, shares: 18, cost: "79.00" },
  { label: "Northwind", value: 900, change: -14, shares: 60, cost: "17.25" },
];

export default function AppGapsProof() {
  const [tab, setTab] = useState("payments");
  const [segment, setSegment] = useState("week");
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <Column fillWidth maxWidth="m" gap="40" paddingX="24" paddingY="48" marginX="auto">
      <Column fillWidth gap="12">
        <Heading textVariant="heading-strong-m">PageTabs</Heading>
        <PageTabs
          aria-label="Project views"
          tabs={views}
          value={tab}
          onSelect={(t, e) => {
            e.preventDefault();
            setTimeout(() => setTab(t.value ?? t.href), 600);
          }}
        />
        <PageTabs
          aria-label="Range"
          look="segmented"
          size="s"
          tabs={[
            { href: "#day", value: "day", label: "Day" },
            { href: "#week", value: "week", label: "Week" },
            { href: "#month", value: "month", label: "Month" },
          ]}
          value={segment}
          onSelect={(t, e) => {
            e.preventDefault();
            setSegment(t.value ?? t.href);
          }}
        />
      </Column>
      <Column fillWidth gap="12">
        <Heading textVariant="heading-strong-m">StatTiles, size s</Heading>
        <StatTiles>
          <StatTile size="s" label="Visitors" value="8,224" delta={{ label: "+12%", direction: "up", tone: "success" }} />
          <StatTile size="s" label="Page views" value="21,903" />
          <StatTile size="s" label="Bounce rate" value="38%" delta={{ label: "−3%", direction: "down", tone: "success" }} />
          <StatTile size="s" label="Avg visit" value="2m 14s" hint="last 7 days" />
        </StatTiles>
      </Column>
      <Column fillWidth gap="12">
        <BreakdownList
          title="Top pages"
          headings={["Page", "Visitors"]}
          data={pages}
          limit={5}
          showShare
          valueFormat="compact"
          href={(row) => `#${row.label}`}
          padding="16"
          radius="l"
          border="neutral-alpha-weak"
        />
      </Column>
      <Column fillWidth gap="12" style={{ height: 280 }}>
        <Heading textVariant="heading-strong-m">Treemap with details</Heading>
        <Text onBackground="neutral-weak">Hover a tile: shares and average cost come from details(row).</Text>
        <Treemap
          data={holdings}
          toneKey="change"
          valueFormat="compact"
          details={(row) => [`${row.shares} shares`, `Avg cost ${row.cost}`]}
        />
      </Column>
      <TabBar aria-label="Product" showBelow={false}>
        <TabBarItem href="#" icon="home" label="Home" selected />
        <TabBarItem href="#" icon="person" label="Clients" />
        <TabBarItem href="#" icon="document" label="Contracts" badge={2} />
        <TabBarMore
          open={moreOpen}
          onOpenChange={setMoreOpen}
          places={[
            { href: "#", icon: "folder", label: "Projects" },
            { href: "#", icon: "barChart", label: "Finances" },
            { href: "#", icon: "settings", label: "Settings", badge: true },
            { href: "#", icon: "help", label: "Help" },
            { href: "#", icon: "chat", label: "Feedback" },
          ]}
          footer={<Text onBackground="neutral-weak">Strike workspace · Account</Text>}
        />
      </TabBar>
    </Column>
  );
}
