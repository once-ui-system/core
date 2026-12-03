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
          <Row
            key={label}
            horizontal="between"
            paddingY="12"
            borderBottom="neutral-alpha-weak"
            gap="16"
          >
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

const pieces: Record<string, () => ReactNode> = {
  "hut-day": HutDay,
  "proof-sheet": ProofSheet,
  "month-report": MonthReport,
};

export function artwork(name: string): ReactNode {
  const Piece = pieces[name];
  return Piece ? <Piece /> : null;
}
