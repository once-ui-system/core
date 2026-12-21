"use client";

import {
  Button,
  Column,
  Grid,
  Heading,
  Icon,
  Input,
  Row,
  StyleScope,
  Text,
} from "@once-ui-system/core";
import { GradientFx } from "@once-ui-system/fx";

const points = [
  "Every invoice, matched in seconds.",
  "Bank-grade security without the paperwork.",
  "Pricing that stays the same as you grow.",
];

const variants = [
  { label: "aurora", props: { preset: "aurora" as const } },
  { label: "aurora, no beams", props: { preset: "aurora" as const, beams: 0 } },
  { label: "aurora, crisp", props: { preset: "aurora" as const, blur: 0.4, seed: 5 } },
  { label: "theme colours, beams 1, fade 0.4", props: { beams: 1, fade: 0.4 } },
];

export default function AuroraProof() {
  return (
    <Column fillWidth background="page" style={{ minHeight: "100vh" }}>
      <StyleScope config={{ theme: "dark" }} fillWidth>
        <GradientFx preset="aurora" seed={3} style={{ minHeight: "100vh" }}>
          <Column fillWidth padding="40" gap="64" s={{ padding: "24" }}>
            <Row fillWidth horizontal="between" vertical="center">
              <Text textVariant="label-strong-l" onBackground="neutral-strong">
                Halden &amp; Co
              </Text>
              <Button size="s">Contact sales</Button>
            </Row>
            <Row
              fillWidth
              maxWidth="l"
              horizontal="center"
              gap="64"
              paddingTop="80"
              s={{ direction: "column", paddingTop: "24" }}
              style={{ margin: "0 auto" }}
            >
              <Column flex={3} gap="24">
                <Text textVariant="label-strong-m" onBackground="neutral-medium">
                  HALDEN LEDGER
                </Text>
                <Heading textVariant="display-strong-m" onBackground="neutral-strong">
                  The books layer for teams that move fast
                </Heading>
                <Column gap="12">
                  {points.map((p) => (
                    <Row key={p} gap="8" vertical="center">
                      <Icon name="check" size="s" onBackground="neutral-strong" />
                      <Text textVariant="body-default-l" onBackground="neutral-strong">
                        {p}
                      </Text>
                    </Row>
                  ))}
                </Column>
              </Column>
              <StyleScope config={{ theme: "light" }} flex={2}>
                <Column fillWidth background="surface" radius="l" padding="24" gap="16">
                  <Heading as="h2" textVariant="heading-strong-m">
                    Start free
                  </Heading>
                  <Input id="email" label="Email" />
                  <Button fillWidth>Get started</Button>
                  <Text textVariant="body-default-xs" onBackground="neutral-weak">
                    No card needed.
                  </Text>
                </Column>
              </StyleScope>
            </Row>
          </Column>
        </GradientFx>
      </StyleScope>
      <StyleScope config={{ theme: "dark" }} fillWidth>
        <Grid columns="2" m={{ columns: "1" }} gap="16" padding="16" fillWidth>
          {variants.map((v) => (
            <GradientFx key={v.label} radius="l" style={{ height: 320 }} {...v.props}>
              <Column fill padding="24" vertical="end">
                <Text textVariant="label-strong-m" onBackground="neutral-strong">
                  {v.label}
                </Text>
              </Column>
            </GradientFx>
          ))}
        </Grid>
      </StyleScope>
    </Column>
  );
}
