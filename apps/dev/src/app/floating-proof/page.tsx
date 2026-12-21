"use client";

import {
  Button,
  Column,
  Dropdown,
  IconButton,
  Option,
  Row,
  Select,
  Submenu,
} from "@once-ui-system/core";

// Panels at the edges, where flip, shift and size do their work: compare
// core's positioning against Floating UI's screenshot for screenshot.
const fruits = [
  "Apple",
  "Banana",
  "Cherry",
  "Damson",
  "Elderberry",
  "Fig",
  "Grape",
  "Honeydew",
  "Kiwi",
  "Lime",
  "Mango",
  "Nectarine",
  "Orange",
  "Papaya",
].map((label) => ({ label, value: label.toLowerCase() }));

export default function FloatingProof() {
  return (
    <Column fillWidth padding="16" gap="16" style={{ minHeight: "100svh" }} vertical="between">
      <Row fillWidth horizontal="between" vertical="start" gap="16">
        <Column minWidth={240} maxWidth={240}>
          <Select id="top-select" label="Fruit" options={fruits} defaultValue="mango" />
        </Column>
        <Dropdown
          trigger={
            <Button variant="secondary" data-testid="file">
              File
            </Button>
          }
          placement="bottom-end"
        >
          <Column padding="4" gap="2">
            <Option value="new" label="New file" />
            <Submenu label="Share">
              <Option value="email" label="Email" />
              <Option value="link" label="Copy link" />
              <Submenu label="Export">
                <Option value="pdf" label="PDF" />
                <Option value="png" label="PNG" />
              </Submenu>
            </Submenu>
            <Option value="rename" label="Rename" />
          </Column>
        </Dropdown>
      </Row>
      <Row fillWidth horizontal="between" vertical="end" gap="16">
        <Column minWidth={240} maxWidth={240}>
          <Select id="bottom-select" label="Fruit at the foot" options={fruits} />
        </Column>
        <IconButton
          icon="search"
          variant="secondary"
          tooltip="Search everything"
          aria-label="Search"
        />
      </Row>
    </Column>
  );
}
