"use client";

import {
  Button,
  Column,
  Dropdown,
  Icon,
  Kbar,
  Option,
  Row,
  Select,
  Submenu,
  Text,
} from "@once-ui-system/core";

// One highlighted item per menu, shared by mouse and keyboard: hover an item,
// press an arrow key without moving the mouse, then move it again.
const labels = ["Income", "Cost", "Recurring cost", "Invoice", "Portfolio import"];
const options = labels.map((label) => (
  <Option
    key={label}
    value={label}
    label={label}
    prefix={<Icon name="refresh" size="xs" onBackground="neutral-weak" />}
  />
));

export default function MenuHighlightProof() {
  return (
    <Column fillWidth padding="40" gap="40" style={{ minHeight: "100svh" }}>
      <Row gap="24" vertical="start" wrap>
        <Dropdown trigger={<Button>New</Button>}>
          <Column padding="4">{options}</Column>
        </Dropdown>
        <Dropdown trigger={<Button variant="secondary">File</Button>}>
          <Column padding="4">
            <Option value="new" label="New file" />
            <Submenu label="Share">
              <Option value="email" label="Email" />
              <Option value="link" label="Copy link" />
            </Submenu>
            <Option value="rename" label="Rename" selected />
            <Option value="delete" label="Delete" danger />
          </Column>
        </Dropdown>
        <Column minWidth={240} maxWidth={240}>
          <Select
            id="menu-highlight-select"
            label="Year"
            options={Array.from({ length: 40 }, (_, i) => ({
              label: String(2026 - i),
              value: String(2026 - i),
            }))}
          />
        </Column>
        <Kbar
          items={labels.map((name) => ({
            id: name,
            name,
            section: "New",
            shortcut: [],
            keywords: name,
          }))}
        >
          <Button variant="secondary">Search</Button>
        </Kbar>
      </Row>
      <Dropdown openOn="contextmenu" trigger={<Text>Right-click here</Text>}>
        <Column padding="4">{options}</Column>
      </Dropdown>
    </Column>
  );
}
