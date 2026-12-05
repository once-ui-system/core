"use client";

import { StylePanelSite, type StylePanelValue } from "@once-ui-system/blocks";
import { Button, Column, Heading, Row, SegmentedControl, Text } from "@once-ui-system/core";
import { useState } from "react";

const PAIRS = [
  {
    value: "modern",
    label: "Modern",
    heading: "system-ui, sans-serif",
    description: "Geist · Geist",
  },
  { value: "classic", label: "Classic", heading: "Georgia, serif", description: "Georgia · Inter" },
  {
    value: "poster",
    label: "Poster",
    heading: "Impact, sans-serif",
    description: "Impact · Inter",
  },
];

const LOOKS: { value: string; label: string; style: StylePanelValue }[] = [
  {
    value: "fjell",
    label: "Fjell",
    style: {
      theme: "dark",
      brand: "emerald",
      accent: "cyan",
      border: "rounded",
      solidStyle: "flat",
    },
  },
  {
    value: "ember",
    label: "Ember",
    style: {
      theme: "light",
      brand: "orange",
      accent: "yellow",
      border: "playful",
      solidStyle: "cartoon",
    },
  },
];

const START: StylePanelValue = {
  theme: "dark",
  brand: "emerald",
  accent: "cyan",
  neutral: "gray",
  border: "rounded",
  solid: "color",
  solidStyle: "flat",
  surface: "filled",
  scaling: "100",
};

/**
 * StylePanelSite, controlled, beside a small sample site that wears its value.
 * The docs page itself keeps its own style: the panel writes only to its state.
 */
export function StylePanelSiteExample() {
  const [value, setValue] = useState<StylePanelValue>(START);
  const [pair, setPair] = useState("modern");
  const [width, setWidth] = useState("l");
  const heading = PAIRS.find((p) => p.value === pair)?.heading;
  const edited = JSON.stringify(value) !== JSON.stringify(START);

  return (
    <Row fillWidth gap="24" vertical="start" s={{ direction: "column" }}>
      <Column maxWidth="22rem">
        <StylePanelSite
          value={value}
          onValueChange={setValue}
          look={
            <Row gap="8" fillWidth>
              {LOOKS.map((look) => (
                <Button
                  key={look.value}
                  size="s"
                  variant="secondary"
                  fillWidth
                  label={look.label}
                  onClick={() => setValue({ ...value, ...look.style })}
                />
              ))}
            </Row>
          }
          lookAction={
            edited && (
              <Button size="s" variant="tertiary" label="Reset" onClick={() => setValue(START)} />
            )
          }
          fonts={{ pairs: PAIRS, value: pair, onValueChange: setPair }}
          fineTune={
            <SegmentedControl
              aria-label="Page width"
              fillWidth
              value={width}
              onValueChange={setWidth}
              buttons={["m", "l", "xl"].map((w) => ({ value: w, label: w.toUpperCase() }))}
            />
          }
        />
      </Column>
      <Column
        fillWidth
        padding="32"
        gap="16"
        radius="l"
        border="neutral-alpha-medium"
        background="page"
        theme={value.theme === "light" ? "light" : "dark"}
        data-brand={value.brand}
        data-accent={value.accent}
        data-neutral={value.neutral}
        themeBorder={value.border}
        themeSolid={value.solid}
        data-solid-style={value.solidStyle}
        themeSurface={value.surface}
        data-scaling={value.scaling}
      >
        <Text textVariant="label-default-s" onBackground="brand-weak">
          Sample site
        </Text>
        <Heading textVariant="display-strong-xs" style={{ fontFamily: heading }}>
          Book a table tonight
        </Heading>
        <Text onBackground="neutral-weak">
          Everything here wears the panel's value: colours, corners, the buttons' finish and the
          heading's font pairing.
        </Text>
        <Row gap="8" wrap>
          <Button label="Book" />
          <Button variant="secondary" label="See the menu" />
        </Row>
      </Column>
    </Row>
  );
}
