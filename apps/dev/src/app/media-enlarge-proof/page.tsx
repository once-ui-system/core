"use client";

import { Column, Media, Text } from "@once-ui-system/core";

// A chat-like scroll pane that clips its content, as in Mochio on iPhone.
export default function MediaEnlargeProof() {
  return (
    <Column fill padding="16" gap="16" style={{ height: "100svh" }}>
      <Text variant="label-default-s">Chat pane (overflow hidden, scrolls)</Text>
      <Column
        flex={1}
        overflowY="auto"
        overflowX="hidden"
        border="neutral-alpha-medium"
        radius="l"
        padding="12"
        gap="12"
        style={{ transform: "translateZ(0)" }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <Text key={i} onBackground="neutral-weak">
            Message {i + 1}: here is the picture you asked for.
          </Text>
        ))}
        <Column maxWidth="14rem">
          <Media
            src="/images/cover-01.jpg"
            unoptimized
            alt="River valley"
            aspectRatio="4 / 3"
            radius="m"
            enlarge
          />
        </Column>
        {Array.from({ length: 6 }, (_, i) => (
          <Text key={i} onBackground="neutral-weak">
            Reply {i + 1}
          </Text>
        ))}
      </Column>
    </Column>
  );
}
