"use client";

import { A2uiSurface } from "@a2ui/react";
import { MessageProcessor } from "@a2ui/web_core";
import { JSONUIProvider, Renderer } from "@json-render/react";
import { Column, Heading, Text } from "@once-ui-system/core";
import { ONCE_A2UI_CATALOG_ID, onceA2uiCatalog } from "@once-ui-system/core/catalog/a2ui";
import { onceRegistry, validateOnceSpec } from "@once-ui-system/core/catalog/json-render";
import { useEffect, useMemo, useState } from "react";

type Theme = "dark" | "light";

const brandSeed = "#0f9d76";

const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const signups = [120, 148, 141, 172, 190, 186, 214, 241];
const trials = [64, 70, 76, 81, 95, 92, 104, 118];
const chartData = weeks.map((label, i) => ({ label, signups: signups[i], trials: trials[i] }));

const tableColumns = [
  { key: "account", header: "Account" },
  { key: "plan", header: "Plan" },
  { key: "seats", header: "Seats", align: "right" },
  { key: "mrr", header: "MRR", align: "right" },
];
const tableRows = [
  { account: "Fjell Studio", plan: "Team", seats: "14", mrr: "€1,260" },
  { account: "Ember & Oak", plan: "Pro", seats: "6", mrr: "€540" },
  { account: "Northwind Labs", plan: "Team", seats: "22", mrr: "€1,980" },
  { account: "Quarry", plan: "Starter", seats: "3", mrr: "€90" },
];

/** What an agent sends over json-render: a flat element map, state by path. */
const jsonRenderSpec = (theme: Theme) => ({
  root: "scope",
  elements: {
    scope: { type: "StyleScope", props: { theme, brandSeed }, children: ["page"] },
    page: {
      type: "Column",
      props: { gap: "24", padding: "32", fillWidth: true, s: { padding: "16" } },
      children: ["header", "tiles", "chart", "table"],
    },
    header: {
      type: "Row",
      props: {
        fillWidth: true,
        horizontal: "between",
        vertical: "center",
        gap: "16",
        s: { direction: "column" },
      },
      children: ["title", "range"],
    },
    title: {
      type: "Heading",
      props: { text: "Growth this quarter", as: "h1", textVariant: "heading-strong-l" },
    },
    range: {
      type: "SegmentedControl",
      props: {
        buttons: [
          { value: "week", label: "Weekly" },
          { value: "month", label: "Monthly" },
        ],
        value: { $bindState: "/range" },
        fillWidth: false,
      },
    },
    tiles: { type: "StatTiles", props: { columns: 3 }, children: ["t1", "t2", "t3"] },
    t1: {
      type: "StatTile",
      props: {
        label: "Signups",
        value: "1,412",
        delta: { label: "+18%", direction: "up", tone: "success" },
      },
    },
    t2: {
      type: "StatTile",
      props: {
        label: "Trial to paid",
        value: "31.4%",
        delta: { label: "+2.1 pt", direction: "up", tone: "success" },
      },
    },
    t3: {
      type: "StatTile",
      props: {
        label: "Churn",
        value: "2.3%",
        delta: { label: "+0.4 pt", direction: "up", tone: "danger" },
      },
    },
    chart: {
      type: "LineChart",
      props: {
        title: "Signups and trials",
        xKey: "label",
        series: [
          { key: "signups", color: "brand" },
          { key: "trials", color: "accent" },
        ],
        data: chartData,
        height: "18rem",
      },
    },
    table: {
      type: "Table",
      props: { "aria-label": "Largest accounts", columns: tableColumns, rows: tableRows },
    },
  },
});

/** The same dashboard as A2UI 1.0 messages: components by id, data in the model. */
const a2uiMessages = (theme: Theme) => [
  { version: "1.0", createSurface: { surfaceId: "growth", catalogId: ONCE_A2UI_CATALOG_ID } },
  {
    version: "1.0",
    updateComponents: {
      surfaceId: "growth",
      components: [
        { id: "root", component: "StyleScope", theme, brandSeed, children: ["page"] },
        {
          id: "page",
          component: "Column",
          gap: "24",
          padding: "32",
          fillWidth: true,
          s: { padding: "16" },
          children: ["header", "tiles", "chart", "table"],
        },
        {
          id: "header",
          component: "Row",
          fillWidth: true,
          horizontal: "between",
          vertical: "center",
          gap: "16",
          s: { direction: "column" },
          children: ["title", "range"],
        },
        {
          id: "title",
          component: "Heading",
          text: "Growth this quarter",
          as: "h1",
          textVariant: "heading-strong-l",
        },
        {
          id: "range",
          component: "SegmentedControl",
          buttons: [
            { value: "week", label: "Weekly" },
            { value: "month", label: "Monthly" },
          ],
          value: { "@path": "/range" },
          fillWidth: false,
          changeAction: {
            event: { name: "range_changed", context: { range: { "@path": "/range" } } },
          },
        },
        { id: "tiles", component: "StatTiles", columns: 3, children: ["t1", "t2", "t3"] },
        {
          id: "t1",
          component: "StatTile",
          label: "Signups",
          value: { "@path": "/kpi/signups" },
          delta: { label: "+18%", direction: "up", tone: "success" },
        },
        {
          id: "t2",
          component: "StatTile",
          label: "Trial to paid",
          value: { "@path": "/kpi/conversion" },
          delta: { label: "+2.1 pt", direction: "up", tone: "success" },
        },
        {
          id: "t3",
          component: "StatTile",
          label: "Churn",
          value: { "@path": "/kpi/churn" },
          delta: { label: "+0.4 pt", direction: "up", tone: "danger" },
        },
        {
          id: "chart",
          component: "LineChart",
          title: "Signups and trials",
          xKey: "label",
          series: [
            { key: "signups", color: "brand" },
            { key: "trials", color: "accent" },
          ],
          data: { "@path": "/weekly" },
          height: "18rem",
        },
        {
          id: "table",
          component: "Table",
          ariaLabel: "Largest accounts",
          columns: tableColumns,
          rows: { "@path": "/accounts" },
        },
      ],
    },
  },
  {
    version: "1.0",
    updateDataModel: {
      surfaceId: "growth",
      path: "/",
      value: {
        range: "week",
        kpi: { signups: "1,412", conversion: "31.4%", churn: "2.3%" },
        weekly: chartData,
        accounts: tableRows,
      },
    },
  },
];

function JsonRenderDashboard({ theme }: { theme: Theme }) {
  const spec = useMemo(() => jsonRenderSpec(theme), [theme]);
  const check = useMemo(() => validateOnceSpec(spec), [spec]);
  if (!check.ok) return <Text onBackground="danger-weak">{JSON.stringify(check.issues)}</Text>;
  return (
    <JSONUIProvider registry={onceRegistry} initialState={{ range: "week" }}>
      <Renderer spec={spec as never} registry={onceRegistry} />
    </JSONUIProvider>
  );
}

function A2uiDashboard({ theme }: { theme: Theme }) {
  const [, setLast] = useState<unknown>(null);
  const surface = useMemo(() => {
    const processor = new MessageProcessor([onceA2uiCatalog] as never, (action) => setLast(action));
    processor.processMessages(a2uiMessages(theme) as never);
    return [...processor.model.surfacesMap.values()][0];
  }, [theme]);
  // @a2ui/react reads its surface through useSyncExternalStore with no server
  // snapshot, so the surface renders in the browser only.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <A2uiSurface surface={surface as never} /> : null;
}

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Column fillWidth gap="8" data-protocol={label}>
      <Column paddingX="32" paddingTop="24" s={{ paddingX: "16" }}>
        <Text variant="label-default-s" onBackground="neutral-weak">
          {label}
        </Text>
      </Column>
      {children}
    </Column>
  );
}

export function RuntimeSurfaces({
  protocol,
  theme,
}: {
  protocol: "json-render" | "a2ui" | "both";
  theme: Theme;
}) {
  return (
    <Column fillWidth>
      <Column paddingX="32" paddingTop="24" s={{ paddingX: "16" }}>
        <Heading as="h1" variant="heading-strong-xs">
          Runtime catalog
        </Heading>
      </Column>
      {protocol !== "a2ui" && (
        <Labelled label="json-render spec">
          <JsonRenderDashboard theme={theme} />
        </Labelled>
      )}
      {protocol !== "json-render" && (
        <Labelled label="A2UI 1.0 messages">
          <A2uiDashboard theme={theme} />
        </Labelled>
      )}
    </Column>
  );
}
