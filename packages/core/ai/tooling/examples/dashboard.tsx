"use client";

import {
  Button,
  Column,
  Grid,
  Heading,
  Icon,
  Row,
  SegmentedControl,
  StatTile,
  StatTiles,
  Table,
  Tag,
  Text,
  useInViewport,
} from "@once-ui-system/core";
import { CountFx } from "@once-ui-system/fx";
/**
 * Gold example: dashboard
 * Target: KPI stat row, chart placeholders, recent activity table
 */
import { useEffect, useRef, useState } from "react";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const count = (n: number) => Math.round(n).toLocaleString("en-US");

const stats: {
  label: string;
  value: number;
  format: (n: number) => string;
  change: string;
  direction: "up" | "down";
  good: boolean;
  hint: string;
  href: string;
  tone?: "danger" | "warning";
}[] = [
  {
    label: "Revenue",
    value: 128400,
    format: money,
    change: "+12.4%",
    direction: "up",
    good: true,
    hint: "vs last 7 days",
    href: "/revenue",
  },
  {
    label: "Active users",
    value: 2847,
    format: count,
    change: "+8.1%",
    direction: "up",
    good: true,
    hint: "signed in this week",
    href: "/users",
  },
  {
    label: "Churn rate",
    value: 2.1,
    format: (n) => `${n.toFixed(1)}%`,
    change: "−0.3 pt",
    direction: "down",
    good: true,
    hint: "of paying teams",
    href: "/churn",
  },
  {
    label: "Open tickets",
    value: 34,
    format: count,
    change: "+4",
    direction: "up",
    good: false,
    hint: "6 waiting over a day",
    href: "/support",
    tone: "warning",
  },
];

// Rows as arrays of cells: each column shows the cell at its position.
const activity = {
  columns: [
    { header: "Event", key: "event" },
    { header: "User", key: "user" },
    { header: "Status", key: "status" },
    { header: "Time", key: "time" },
  ],
  rows: [
    [
      "Plan upgraded to Pro",
      "jane@acme.co",
      <Tag key="s" size="s" tone="success">
        Completed
      </Tag>,
      "2m ago",
    ],
    [
      "New signup",
      "alex@studio.io",
      <Tag key="s" size="s" tone="brand">
        New
      </Tag>,
      "14m ago",
    ],
    [
      "Payment failed",
      "ops@build.dev",
      <Tag key="s" size="s" tone="danger">
        Action
      </Tag>,
      "1h ago",
    ],
  ],
};

export function DashboardExample() {
  const [range, setRange] = useState("7d");
  const statsRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(statsRef);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (inViewport) setSeen(true);
  }, [inViewport]);

  return (
    <Column as="main" fillWidth horizontal="center" paddingY="48" paddingX="24" gap="40">
      <Column maxWidth="l" gap="40">
        <Row
          fillWidth
          horizontal="between"
          vertical="end"
          gap="24"
          s={{ direction: "column", horizontal: "start" }}
        >
          <Column gap="8">
            <Text textVariant="label-default-s" onBackground="brand-medium">
              Analytics
            </Text>
            <Heading as="h1" textVariant="display-strong-s">
              Overview
            </Heading>
          </Column>
          <SegmentedControl
            aria-label="Date range"
            value={range}
            onValueChange={setRange}
            buttons={[
              { value: "7d", label: "7 days" },
              { value: "30d", label: "30 days" },
              { value: "90d", label: "90 days" },
            ]}
          />
        </Row>

        {/* Key figures: StatTiles of StatTile. The one that needs attention
            takes a tone; the rest stay plain, so it stands out. */}
        <StatTiles ref={statsRef}>
          {stats.map((stat) => (
            <StatTile
              key={stat.label}
              label={stat.label}
              href={stat.href}
              tone={stat.tone}
              hint={stat.hint}
              delta={{
                label: stat.change,
                direction: stat.direction,
                tone: stat.good ? "success" : "danger",
              }}
              value={
                <CountFx
                  textVariant="display-strong-xs"
                  value={seen ? stat.value : 0}
                  format={stat.format}
                  duration={1200}
                />
              }
            />
          ))}
        </StatTiles>

        <Grid columns="2" gap="24" s={{ columns: 1 }}>
          <Column background="surface" border radius="l" padding="24" gap="16" minHeight="32rem">
            <Heading as="h2" textVariant="heading-strong-s">
              Revenue trend
            </Heading>
            <Column flex={1} center background="neutral-alpha-weak" radius="m" padding="48">
              <Icon name="linearGauge" size="l" onBackground="neutral-weak" />
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                Chart area — a LineChart from @once-ui-system/core/data
              </Text>
            </Column>
          </Column>
          <Column background="surface" border radius="l" padding="24" gap="16" minHeight="32rem">
            <Heading as="h2" textVariant="heading-strong-s">
              Signups by channel
            </Heading>
            <Column flex={1} center background="neutral-alpha-weak" radius="m" padding="48">
              <Icon name="radialGauge" size="l" onBackground="neutral-weak" />
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                Chart area
              </Text>
            </Column>
          </Column>
        </Grid>

        {/* Table is a surface itself: no panel around it. */}
        <Column gap="16">
          <Row fillWidth horizontal="between" vertical="center">
            <Heading as="h2" textVariant="heading-strong-s">
              Recent activity
            </Heading>
            <Button variant="tertiary" size="s" label="View all" />
          </Row>
          <Table
            fillWidth
            aria-label="Recent activity"
            columns={activity.columns}
            rows={activity.rows}
          />
        </Column>
      </Column>
    </Column>
  );
}
