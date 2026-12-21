"use client";

import {
  Column,
  Heading,
  Nav,
  NavItem,
  Row,
  SegmentedControl,
  StatTile,
  StatTiles,
  TabBar,
  TabBarItem,
  ToggleButton,
} from "@once-ui-system/core";
import { BarChart } from "@once-ui-system/core/data";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const income = months.map((month, i) => ({
  month,
  paid: [2100, 3400, 2800, 4100, 3900, 5200, 2600, 3100, 6400, 5900, 7300, 4800][i],
}));

/**
 * `data-emphasis` beside `data-tint`: ?emphasis=solid|soft&tint=brand|accent|neutral&solid=color.
 * The same controls, tiles, chart and tab bar in each.
 */
function Proof() {
  const params = useSearchParams();
  const emphasis = params.get("emphasis") ?? "soft";
  const tint = params.get("tint") ?? undefined;
  const solid = params.get("solid") ?? undefined;
  const [view, setView] = useState("month");
  return (
    <Column
      fillWidth
      gap="24"
      padding="32"
      s={{ padding: "16" }}
      data-emphasis={emphasis}
      data-tint={tint}
      data-solid={solid}
    >
      <Heading variant="heading-strong-m">
        emphasis={emphasis} tint={tint ?? "unset"} solid={solid ?? "page"}
      </Heading>
      <Row fillWidth gap="24" s={{ direction: "column" }}>
        <Column minWidth={14} gap="2">
          <Nav>
            <NavItem icon="home" label="Overview" href="#" selected />
            <NavItem icon="people" label="Clients" href="#" />
            <NavItem icon="document" label="Contracts" href="#" />
          </Nav>
        </Column>
        <Column fillWidth gap="16">
          <Row gap="12" wrap vertical="center">
            <SegmentedControl
              fillWidth={false}
              buttons={[
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
                { value: "year", label: "Year" },
              ]}
              value={view}
              onValueChange={setView}
            />
            <Row gap="4">
              <ToggleButton label="All" selected />
              <ToggleButton label="Overdue" />
              <ToggleButton label="Paid" />
            </Row>
          </Row>
          <StatTiles>
            <StatTile label="Outstanding" value="€12,300" hint="4 installments" />
            <StatTile label="Overdue" value="€6,100" hint="2 past due" tone="danger" />
            <StatTile label="At risk" value="3" hint="due this week" tone="warning" />
            <StatTile label="Goal" value="112%" hint="of the December target" tone="success" />
          </StatTiles>
          <Column border="neutral-alpha-medium" radius="l" background="surface" padding="16">
            <BarChart
              height="14rem"
              data={income}
              xKey="month"
              series={{ key: "paid", label: "Paid" }}
              legend={{ display: false }}
              border={false}
            />
          </Column>
        </Column>
      </Row>
      <TabBar variant="floating" showBelow="s">
        <TabBarItem icon="home" label="Overview" href="#" selected />
        <TabBarItem icon="people" label="Clients" href="#" />
        <TabBarItem icon="document" label="Contracts" href="#" />
        <TabBarItem icon="settings" label="Settings" href="#" />
      </TabBar>
    </Column>
  );
}

export default function EmphasisProof() {
  return (
    <Suspense>
      <Proof />
    </Suspense>
  );
}
