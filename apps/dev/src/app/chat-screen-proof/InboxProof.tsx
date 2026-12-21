"use client";

import { Column, ConversationItem, FillScreen, Row, Text, useLayout } from "@once-ui-system/core";
import { useState } from "react";
import { ChatProof } from "./ChatProof";

const PEOPLE = Array.from({ length: 40 }, (_, i) => ({
  id: String(i),
  name: ["Anees", "Mira", "Jonas", "Saoirse", "Kenji", "Lena", "Tomás", "Ada"][i % 8] + ` ${i + 1}`,
  last: "We have started the refund and it should arrive within five working days.",
}));

// An inbox: the conversation list beside the thread, each scrolling on its own.
export function InboxProof() {
  const [open, setOpen] = useState("0");
  const { maxWidth } = useLayout();
  const phone = maxWidth("m");
  return (
    <FillScreen gap="4" padding="4">
      {!phone && (
        <Column maxWidth="384px" border radius="l" background="overlay" padding="4" gap="2">
          <Row paddingX="12" paddingY="8">
            <Text variant="label-strong-s">Inbox</Text>
          </Row>
          {PEOPLE.map((p) => (
            <ConversationItem
              key={p.id}
              name={p.name}
              preview={p.last}
              selected={p.id === open}
              onClick={() => setOpen(p.id)}
            />
          ))}
        </Column>
      )}
      <ChatProof />
    </FillScreen>
  );
}
