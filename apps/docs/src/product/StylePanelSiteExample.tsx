"use client";

import { StylePanelSite, type StylePanelValue } from "@once-ui-system/blocks";
import {
  Button,
  Column,
  Heading,
  Row,
  SegmentedControl,
  StyleScope,
  Text,
} from "@once-ui-system/core";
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

const BODIES = [
  { value: "sans", label: "Sans", family: "system-ui, sans-serif" },
  { value: "serif", label: "Serif", family: "Georgia, serif" },
];

interface StylePanelSiteExampleProps {
  /** Ends the Brand and Accent swatches with a colour of the owner's own. */
  customColors?: boolean;
  /** Adds a "One by one" body-font picker under the pairings. */
  fontPickers?: boolean;
}

/**
 * StylePanelSite, controlled, beside a small sample site that wears its value
 * through a StyleScope. The docs page itself keeps its own style: the panel
 * writes only to its state.
 */
export function StylePanelSiteExample({
  customColors,
  fontPickers,
}: StylePanelSiteExampleProps = {}) {
  const [value, setValue] = useState<StylePanelValue>(START);
  const [pair, setPair] = useState("modern");
  const [body, setBody] = useState("sans");
  const [width, setWidth] = useState("l");
  const heading = PAIRS.find((p) => p.value === pair)?.heading;
  const bodyFont = fontPickers ? BODIES.find((b) => b.value === body)?.family : undefined;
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
          customColors={customColors}
          fonts={{
            pairs: PAIRS,
            value: pair,
            onValueChange: setPair,
            more: fontPickers && (
              <SegmentedControl
                aria-label="Body font"
                fillWidth
                value={body}
                onValueChange={setBody}
                buttons={BODIES.map((b) => ({ value: b.value, label: b.label }))}
              />
            ),
          }}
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
      <StyleScope
        direction="column"
        fillWidth
        padding="32"
        gap="16"
        radius="l"
        border="neutral-alpha-medium"
        background="page"
        config={{
          theme: value.theme === "light" ? "light" : "dark",
          brand: value.brand,
          accent: value.accent,
          neutral: value.neutral,
          border: value.border,
          solid: value.solid,
          solidStyle: value.solidStyle,
          surface: value.surface,
          brandSeed: value.brand === "custom" ? value.brandSeed : undefined,
          accentSeed: value.accent === "custom" ? value.accentSeed : undefined,
        }}
        fonts={{ heading, body: bodyFont }}
        data-scaling={value.scaling}
      >
        <Text textVariant="label-default-s" onBackground="brand-weak">
          Sample site
        </Text>
        <Heading textVariant="display-strong-xs">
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
      </StyleScope>
    </Row>
  );
}
