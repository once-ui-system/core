import { Column, Grid, Heading, Line, Row, Tag, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";

// The demo products' hero artwork, built from core components: what an agent
// draws by hand for its own product. The plan only names it.

/** Fjell: the hut's morning along the stage's foot, hour by hour. */
function HutDay() {
  const hours = [
    { time: "05:10", title: "Bunk 4 confirmed", note: "Anna K., two nights", tag: "Booked" },
    { time: "05:40", title: "Wind on the pass", note: "Gusts 60 km/h from 11:00", tag: "Weather" },
    {
      time: "06:15",
      title: "Departures moved",
      note: "Three parties leave at 07:00",
      tag: "Trail",
    },
    { time: "06:50", title: "Next hut told", note: "Skarvet expects six by 15:00", tag: "Trail" },
  ];
  return (
    <Grid
      columns="4"
      m={{ columns: 2 }}
      s={{ columns: 1 }}
      gap="1"
      borderTop
      background="neutral-alpha-weak"
    >
      {hours.map((hour, index) => (
        <Column key={hour.time} gap="12" padding="24" background="surface">
          <Row horizontal="between" vertical="center">
            <Text textVariant="code-default-s" onBackground="neutral-weak">
              {hour.time}
            </Text>
            <Tag size="s" tone={index === 1 ? "warning" : "brand"}>
              {hour.tag}
            </Tag>
          </Row>
          <Text textVariant="heading-strong-s">{hour.title}</Text>
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {hour.note}
          </Text>
        </Column>
      ))}
    </Grid>
  );
}

/** Ember: this week's proof, waiting for the lead's yes. */
function ProofSheet() {
  return (
    <Column
      background="surface"
      border="neutral-alpha-medium"
      shadow="l"
      padding="40"
      gap="24"
      s={{ padding: "20" }}
    >
      <Row horizontal="between" gap="16" wrap>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          PROOF · ATLAS WEEKLY · NO. 47
        </Text>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          DRAFTED 15:58 FRI · 146 WORDS
        </Text>
      </Row>
      <Heading as="h2" textVariant="display-strong-xs">
        Checkout v2 is out. Onboarding emails slip a week.
      </Heading>
      <Grid columns="2" s={{ columns: 1 }} gap="32">
        <Text textVariant="body-default-m" onBackground="neutral-medium">
          Shipped. Checkout v2 went live on Wednesday. Payment is its own step now, and the Safari
          date picker finally behaves.
        </Text>
        <Text textVariant="body-default-m" onBackground="neutral-medium">
          Slipping. Onboarding emails move to next week so we can test them on real sign-ups.
          Nothing is blocked.
        </Text>
      </Grid>
      <Line />
      <Row horizontal="between" vertical="center" gap="16" wrap>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          SENDS TO #ATLAS + 12 INBOXES ON APPROVAL
        </Text>
        <Tag size="l" tone="brand" variant="solid">
          Approved · Maya K. 16:00
        </Tag>
      </Row>
    </Column>
  );
}

/** Halden & Co: October's report, closed and signed. */
function MonthReport() {
  const lines = [
    ["Income", "€18,420.00"],
    ["Costs", "€6,135.40"],
    ["VAT to pay by 20 Nov", "€2,071.80"],
    ["Receipts matched", "142 of 142"],
  ];
  return (
    <Column
      background="surface"
      border="neutral-alpha-medium"
      shadow="xl"
      padding="40"
      gap="24"
      s={{ padding: "20" }}
    >
      <Row horizontal="between" gap="16" wrap>
        <Text textVariant="code-default-xs" onBackground="brand-medium">
          MONTHLY CLOSE · OCTOBER 2026
        </Text>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          STUDIO NORD · NO. 10
        </Text>
      </Row>
      <Heading as="h2" textVariant="heading-strong-xl">
        October, closed on the 5th.
      </Heading>
      <Column>
        {lines.map(([label, value]) => (
          <Row key={label} horizontal="between" paddingY="12" borderBottom gap="16">
            <Text textVariant="body-default-m">{label}</Text>
            <Text textVariant="code-default-m">{value}</Text>
          </Row>
        ))}
      </Column>
      <Row horizontal="between" vertical="end" gap="24" paddingTop="16" wrap>
        <Column gap="4">
          <Text textVariant="heading-default-l" onBackground="neutral-strong">
            E. Halden
          </Text>
          <Text textVariant="code-default-xs" onBackground="neutral-weak">
            KEPT AND SIGNED · 5 NOV 2026
          </Text>
        </Column>
        <Tag size="l" tone="success">
          Closed
        </Tag>
      </Row>
    </Column>
  );
}

/** Ember 4: the edition closing, the clock on press time and the pages filling. */
function EditionClosing() {
  const pages = [
    { section: "Shipped", words: "Checkout v2 is live; payment is its own step.", done: true },
    {
      section: "Slipping",
      words: "Onboarding emails move a week, tested on real sign-ups.",
      done: true,
    },
    { section: "Decided", words: "Search moves to the new index in January.", done: true },
    { section: "Asked", words: "Who owns the Safari date picker now?", done: false },
  ];
  return (
    <Column fillWidth gap="24">
      <Row horizontal="between" vertical="center" gap="16">
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          EDITION 48 · CLOSING
        </Text>
        <Tag size="m" tone="brand" variant="solid">
          Press in 00:02:14
        </Tag>
      </Row>
      <Column gap="1" background="neutral-alpha-weak" radius="l" overflow="hidden" border>
        {pages.map((page) => (
          <Row key={page.section} gap="20" padding="20" background="surface" vertical="center">
            <Column width="6rem">
              <Text textVariant="code-default-xs" onBackground="brand-medium">
                {page.section.toUpperCase()}
              </Text>
            </Column>
            <Text textVariant="body-default-m" onBackground="neutral-strong">
              {page.words}
            </Text>
            <Row flex={1} horizontal="end">
              <Tag size="s" tone={page.done ? "success" : "warning"}>
                {page.done ? "Set" : "To the lead"}
              </Tag>
            </Row>
          </Row>
        ))}
      </Column>
    </Column>
  );
}

/** Halden & Co: the receipt tray, filling and matched, over the paper relief. */
function Tray() {
  const receipts = [
    { from: "Atlas Print", amount: "€412.00", state: "Matched" },
    { from: "Northlight Rent", amount: "€1,850.00", state: "Matched" },
    { from: "Copper & Pine", amount: "€86.40", state: "Matched" },
    { from: "Train, Oslo–Bergen", amount: "€74.90", state: "Needs you" },
  ];
  return (
    <Column
      maxWidth="28rem"
      background="surface"
      radius="xl"
      border
      shadow="xl"
      padding="24"
      gap="16"
    >
      <Row horizontal="between" vertical="center">
        <Text textVariant="heading-strong-m">The tray</Text>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          NOVEMBER · 142 / 143
        </Text>
      </Row>
      {receipts.map((receipt) => (
        <Row
          key={receipt.from}
          horizontal="between"
          vertical="center"
          paddingY="12"
          borderTop
          gap="12"
        >
          <Column gap="2">
            <Text textVariant="body-strong-s">{receipt.from}</Text>
            <Text textVariant="code-default-xs" onBackground="neutral-weak">
              {receipt.amount}
            </Text>
          </Column>
          <Tag size="s" tone={receipt.state === "Matched" ? "success" : "warning"}>
            {receipt.state}
          </Tag>
        </Row>
      ))}
    </Column>
  );
}

/** Halden & Co: the ledger the steps scroll past, closing line by line. */
function Ledger() {
  const rows = [
    ["Income", "€18,420.00", true],
    ["Costs", "€6,135.40", true],
    ["VAT set aside", "€2,071.80", true],
    ["Signature", "Waiting for you", false],
  ] as const;
  return (
    <Column fillWidth gap="20">
      <Text textVariant="code-default-xs" onBackground="brand-medium">
        LEDGER · NOVEMBER 2026
      </Text>
      <Heading as="p" textVariant="heading-strong-xl">
        Closing, line by line.
      </Heading>
      <Column>
        {rows.map(([label, value, done]) => (
          <Row
            key={label}
            horizontal="between"
            vertical="center"
            paddingY="16"
            borderBottom
            gap="16"
          >
            <Text textVariant="body-default-m">{label}</Text>
            <Row gap="12" vertical="center">
              <Text textVariant="code-default-m">{value}</Text>
              <Tag size="s" tone={done ? "success" : "brand"}>
                {done ? "Closed" : "Sign"}
              </Tag>
            </Row>
          </Row>
        ))}
      </Column>
    </Column>
  );
}

/** Fjell: tonight's bunks, filling as the requests come in. */
function BunkBoard() {
  const bunks = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4"];
  const taken = new Set(["A1", "A2", "A4", "B1", "B2", "B3", "C1", "C4"]);
  return (
    <Column fillWidth gap="16">
      <Row horizontal="between" vertical="center">
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          TONIGHT · SKARVET HUT
        </Text>
        <Tag size="s" tone="brand">
          8 of 12
        </Tag>
      </Row>
      <Grid columns="4" s={{ columns: "3" }} gap="8">
        {bunks.map((bunk) => (
          <Column
            key={bunk}
            padding="16"
            radius="m"
            border={taken.has(bunk) ? "brand-alpha-medium" : "neutral-alpha-weak"}
            background={taken.has(bunk) ? "brand-alpha-weak" : "neutral-alpha-weak"}
            gap="4"
          >
            <Text textVariant="code-default-s">{bunk}</Text>
            <Text textVariant="body-default-xs" onBackground="neutral-weak">
              {taken.has(bunk) ? "Booked" : "Free"}
            </Text>
          </Column>
        ))}
      </Grid>
    </Column>
  );
}

/** Fjell: the pass's wind through the day, the gusty hours marked. */
function WindBoard() {
  const hours = [18, 22, 26, 24, 30, 38, 52, 60, 58, 44, 32, 26];
  return (
    <Column fillWidth gap="20">
      <Row horizontal="between" vertical="center">
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          SKARVET PASS · WIND
        </Text>
        <Tag size="s" tone="warning">
          Gusts
        </Tag>
      </Row>
      <Column gap="4">
        <Heading as="div" textVariant="display-strong-xs">
          60 km/h
        </Heading>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          From 11:00 on the pass
        </Text>
      </Column>
      <Row fillWidth gap="4" vertical="end" height="8rem">
        {hours.map((speed, hour) => (
          <Column
            key={`${hour + 6}h`}
            flex={1}
            radius="xs"
            height={`${(speed / 60) * 8}rem`}
            background={speed >= 44 ? "accent-strong" : "brand-alpha-medium"}
          />
        ))}
      </Row>
      <Row horizontal="between">
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          06:00
        </Text>
        <Text textVariant="code-default-xs" onBackground="neutral-weak">
          17:00
        </Text>
      </Row>
      <Line background="neutral-alpha-weak" />
      <Row gap="8" vertical="center">
        <Tag size="s" tone="brand">
          Moved
        </Tag>
        <Text textVariant="body-default-s">Three parties leave at 07:00</Text>
      </Row>
    </Column>
  );
}

const pieces: Record<string, () => ReactNode> = {
  "wind-board": WindBoard,
  "hut-day": HutDay,
  "proof-sheet": ProofSheet,
  "month-report": MonthReport,
  "edition-closing": EditionClosing,
  tray: Tray,
  ledger: Ledger,
  "bunk-board": BunkBoard,
};

export function artwork(name: string): ReactNode {
  const Piece = pieces[name];
  return Piece ? <Piece /> : null;
}
