"use client";

import {
  Button,
  Column,
  Heading,
  IconButton,
  LiquidGlass,
  Media,
  Row,
  SmartLink,
  Text,
} from "@once-ui-system/core";

// Liquid glass over live content: a floating pill navbar, a toolbar and glass
// buttons over a photo and over text. Chromium bends the backdrop at the rim;
// Safari and Firefox show the same glass without the bend.
export default function LiquidGlassProof() {
  return (
    <Column fillWidth background="page" style={{ minHeight: "100vh" }}>
      <Column fillWidth position="relative" style={{ height: "36rem" }}>
        <Media src="/images/cover-02.jpg" alt="" fill sizes="100vw" />
        <Row
          position="absolute"
          top="24"
          left="0"
          right="0"
          horizontal="center"
          style={{ zIndex: 1 }}
        >
          <LiquidGlass
            as="nav"
            aria-label="Main"
            radius="full"
            paddingX="12"
            paddingY="8"
            gap="4"
            vertical="center"
          >
            <Text variant="label-strong-m" paddingX="12">
              Fjell
            </Text>
            <Button variant="ghost" size="s" label="Trips" />
            <Button variant="ghost" size="s" label="Gear" />
            <Button variant="ghost" size="s" label="Journal" />
            <Button variant="glass" size="s" label="Book a trip" />
          </LiquidGlass>
        </Row>
        <Column position="absolute" bottom="40" left="40" gap="16" style={{ zIndex: 1 }}>
          <Heading variant="display-strong-s">Above the treeline</Heading>
          <Row gap="12">
            <Button variant="glass" size="l" label="Plan a route" arrowIcon />
            <Button variant="glass" size="l" prefixIcon="play" label="Watch" />
            <IconButton variant="secondary" size="l" icon="heart" tooltip="Save" />
          </Row>
        </Column>
      </Column>
      <Row
        fillWidth
        horizontal="center"
        vertical="center"
        gap="24"
        paddingY="64"
        style={{
          background:
            "repeating-linear-gradient(90deg, #ff5c39 0 12px, #fff 12px 24px, #1f6fff 24px 36px, #111 36px 48px)",
        }}
      >
        <LiquidGlass radius="full" paddingX="32" paddingY="16" data-testid="stripes">
          <Text variant="heading-strong-m">Refraction</Text>
        </LiquidGlass>
        <Button variant="glass" size="l" label="Glass button" />
      </Row>
      <Column fillWidth position="relative" padding="40" gap="16">
        <LiquidGlass
          position="sticky"
          top="16"
          radius="l"
          padding="12"
          gap="8"
          style={{ zIndex: 1, width: "fit-content" }}
        >
          <Button variant="glass" size="m" prefixIcon="edit" label="Edit" />
          <Button variant="glass" size="m" prefixIcon="share" label="Share" />
          <Button variant="glass" size="m" prefixIcon="trash" label="Delete" />
        </LiquidGlass>
        {Array.from({ length: 6 }, (_, i) => (
          <Text key={i} variant="body-default-l" onBackground="neutral-medium">
            Glass is only as good as what is behind it. These lines scroll under the toolbar, so
            its rim bends them as they pass, the way a lens bends a page. <SmartLink href="#">A link</SmartLink> sits in the text too.
          </Text>
        ))}
      </Column>
    </Column>
  );
}
