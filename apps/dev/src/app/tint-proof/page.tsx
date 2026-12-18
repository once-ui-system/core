"use client";

import { StylePanel } from "@once-ui-system/blocks";
import {
  Column,
  Heading,
  Row,
  SegmentedControl,
  Slider,
  ToggleButton,
  useStyle,
} from "@once-ui-system/core";
import { useState } from "react";

/** The StylePanel's Tint row (bound to ThemeProvider) beside the controls it colours. */
export default function TintProof() {
  const { tint } = useStyle();
  const [view, setView] = useState("grid");
  const [level, setLevel] = useState(40);
  return (
    <Row fillWidth gap="32" padding="32" s={{ direction: "column" }}>
      <Column maxWidth={480} fillWidth>
        <StylePanel
          visibility={{
            page: { section: false },
            solidStyle: { section: false },
            advanced: { section: false },
          }}
        />
      </Column>
      <Column fillWidth gap="20" data-testid="tinted">
        <Heading variant="heading-strong-m">Tint: {tint ?? "unset"}</Heading>
        <SegmentedControl
          buttons={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" },
            { value: "map", label: "Map" },
          ]}
          value={view}
          onValueChange={setView}
        />
        <Row gap="8">
          <ToggleButton label="All" selected />
          <ToggleButton label="Open" />
          <ToggleButton label="Done" />
        </Row>
        <Slider
          variant="row"
          label="Volume"
          value={level}
          onValueChange={(v: number) => setLevel(v)}
        />
      </Column>
    </Row>
  );
}
