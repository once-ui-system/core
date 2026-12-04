"use client";

import { Column, Heading, Icon, Row, StyleScope, Text } from "@once-ui-system/core";

const boxes = ["tint", "outline", "solid", "gradient"] as const;
const tones = ["neutral", "brand", "accent", "success", "danger"] as const;
const sizes = ["xs", "s", "m", "l", "xl"] as const;

const media = [
  { name: "Intro drone shot.mp4", kind: "Video", icon: "video", tone: "info", time: "0:08" },
  { name: "Product close-up.mp4", kind: "Video", icon: "video", tone: "info", time: "0:12" },
  { name: "Logo reveal.mov", kind: "Video", icon: "video", tone: "info", time: "0:05" },
  { name: "Upbeat theme.wav", kind: "Audio", icon: "music", tone: "accent", time: "0:42" },
  { name: "Title card.png", kind: "Image", icon: "image", tone: "success", time: "" },
] as const;

function Label({ children }: { children: string }) {
  return (
    <Text variant="label-default-s" onBackground="neutral-weak">
      {children}
    </Text>
  );
}

function Board({ theme }: { theme: "dark" | "light" }) {
  return (
    <StyleScope config={{ theme }}>
      <Column gap="32" padding="32" background="page" fillWidth data-board={theme}>
        <Heading variant="heading-strong-m">Icon box · {theme}</Heading>

        <Column gap="12">
          <Label>A · Style × tone (size m, square)</Label>
          {boxes.map((box) => (
            <Row key={box} gap="12" vertical="center">
              <Row width="6rem">
                <Text variant="code-default-s">{box}</Text>
              </Row>
              {tones.map((tone) => (
                <Icon key={tone} name="sparkle" box={box} tone={tone} />
              ))}
            </Row>
          ))}
        </Column>

        <Column gap="12">
          <Label>B · Size (24 · 32 · 40 · 48 · 64) and shape</Label>
          {(["square", "circle"] as const).map((shape) => (
            <Row key={shape} gap="12" vertical="center">
              <Row width="6rem">
                <Text variant="code-default-s">{shape}</Text>
              </Row>
              {sizes.map((size) => (
                <Icon key={size} name="rocket" box="tint" tone="brand" size={size} shape={shape} />
              ))}
            </Row>
          ))}
        </Column>

        <Column gap="12">
          <Label>C · In use: the editor's media list</Label>
          <Row gap="24" s={{ direction: "column" }}>
            {(["tint", "outline"] as const).map((box) => (
              <Column
                key={box}
                width="20rem"
                gap="4"
                padding="8"
                radius="l"
                border
                background="surface"
              >
                {media.map((m) => (
                  <Row key={m.name} gap="12" padding="8" vertical="center">
                    <Icon name={m.icon} box={box} tone={m.tone} size="s" />
                    <Column flex={1} minWidth={0}>
                      <Text variant="label-default-s" truncate>
                        {m.name}
                      </Text>
                      <Text variant="body-default-xs" onBackground="neutral-weak">
                        {m.kind}
                      </Text>
                    </Column>
                    <Text variant="code-default-xs" onBackground="neutral-weak">
                      {m.time}
                    </Text>
                  </Row>
                ))}
              </Column>
            ))}
          </Row>
        </Column>
      </Column>
    </StyleScope>
  );
}

export default function Page() {
  return (
    <Row fillWidth s={{ direction: "column" }}>
      <Board theme="dark" />
      <Board theme="light" />
    </Row>
  );
}
