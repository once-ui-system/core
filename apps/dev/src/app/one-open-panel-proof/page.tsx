"use client";

import { Button, Column, DateInput, Dropdown, Grid, Option, Select } from "@once-ui-system/core";

// Opening one of these closes the one before it. A panel stays open under the
// ones inside it: the calendar's month and year lists, Sort inside Filters.
export default function OneOpenPanelProof() {
  const today = new Date(2026, 11, 29);
  const options = [
    { value: "todo", label: "To do" },
    { value: "done", label: "Done" },
  ];
  return (
    <Column fillWidth padding="24" gap="16" maxWidth="m">
      <Grid columns="2" gap="8">
        <DateInput id="start" label="Start" fillWidth defaultValue={today} />
        <DateInput id="due" label="Due" fillWidth defaultValue={today} />
        <DateInput id="stay" range startLabel="Arrival" endLabel="Departure" />
        <Select id="status" label="Status" options={options} />
      </Grid>
      <Dropdown
        trigger={<Button variant="secondary">Filters</Button>}
        handleArrowNavigation={false}
      >
        <Column padding="12">
          <Dropdown trigger={<Button variant="secondary">Sort</Button>}>
            <Option value="name" label="By name" />
          </Dropdown>
        </Column>
      </Dropdown>
    </Column>
  );
}
