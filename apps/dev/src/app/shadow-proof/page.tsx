"use client";

import { Button, Column, Dialog, Grid, Row, Select, Text } from "@once-ui-system/core";
import { useState } from "react";

// Every shadow token on a card, a Select's dropdown and a Dialog, to judge
// the elevation ladder in light and dark.
const levels = ["xs", "s", "m", "l", "xl"] as const;
const options = ["Apple", "Banana", "Cherry", "Damson", "Fig"].map((label) => ({
  label,
  value: label.toLowerCase(),
}));

export default function ShadowProof() {
  const [open, setOpen] = useState(false);
  return (
    <Column fillWidth padding="40" gap="40" style={{ minHeight: "100svh" }}>
      <Grid columns="5" m={{ columns: "2" }} gap="24">
        {levels.map((level) => (
          <Column
            key={level}
            background="surface"
            radius="l"
            padding="24"
            shadow={level}
            minHeight={120}
            vertical="end"
          >
            <Text variant="label-default-s">shadow {level}</Text>
          </Column>
        ))}
      </Grid>
      <Row gap="24" vertical="start">
        <Column minWidth={240} maxWidth={240}>
          <Select id="shadow-select" label="Fruit" options={options} />
        </Column>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
      </Row>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Invite people"
        description="They get an email with a link to join this workspace."
        footer={
          <Row fillWidth horizontal="end" gap="8">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Send invites</Button>
          </Row>
        }
      >
        <Text onBackground="neutral-weak">Three people will be invited.</Text>
      </Dialog>
    </Column>
  );
}
