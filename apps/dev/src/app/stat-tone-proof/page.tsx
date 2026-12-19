"use client";

import { Column, Heading, StatTile, StatTiles } from "@once-ui-system/core";

/** StatTile `tone`: the one figure that needs attention stands out in its strip. */
export default function StatToneProof() {
  return (
    <Column fillWidth gap="32" padding="32" maxWidth="l">
      <Heading textVariant="heading-strong-m">Before: four plain tiles</Heading>
      <StatTiles>
        <StatTile label="Outstanding" value="€12,300" hint="4 installments" href="#" />
        <StatTile label="Overdue" value="€6,100" hint="2 past their due date" href="#" />
        <StatTile label="Paid this month" value="€4,800" delta={{ label: "−34%", direction: "down", tone: "danger" }} hint="vs November" />
        <StatTile label="Active contracts" value="4" hint="1 awaiting signature" />
      </StatTiles>
      <Heading textVariant="heading-strong-m">After: overdue flagged with tone="danger"</Heading>
      <StatTiles>
        <StatTile label="Outstanding" value="€12,300" hint="4 installments" href="#" />
        <StatTile label="Overdue" value="€6,100" hint="2 past their due date" href="#" tone="danger" icon="warning" />
        <StatTile label="Paid this month" value="€4,800" delta={{ label: "−34%", direction: "down", tone: "danger" }} hint="vs November" />
        <StatTile label="Active contracts" value="4" hint="1 awaiting signature" />
      </StatTiles>
      <StatTiles>
        <StatTile label="At risk" value="3" hint="due this week" tone="warning" />
        <StatTile label="Goal" value="112%" hint="of the December target" tone="success" />
        <StatTile label="Focus" value="€51,500" hint="paid so far this year" tone="brand" size="s" />
      </StatTiles>
    </Column>
  );
}
