"use client";

import { ChatMessage, Column, Heading } from "@once-ui-system/core";
import { Markdown } from "@once-ui-system/core/mdx";

// A team chat with a person's message and an AI reply in Markdown: inside a
// ChatMessage the reply reads like the bubble's own text (prose size "s").
const REPLY = `Lorant, I made the card with Cruxi's new look. Nothing changes on the site until an owner or admin approves it.

After approval it will look like this:

- **Colour:** brown (#8b5a2b), matte, clay-like.
- **Bag:** a chalk bag on the left side.

### Next
Approve it from **Settings › Mascot**.`;

export default function ChatMarkdownProof() {
  return (
    <Column maxWidth="s" padding="16" gap="16">
      <Heading textVariant="heading-strong-s">Markdown in chat messages</Heading>
      <ChatMessage from="self">Give her a chalk bag, and make her brown</ChatMessage>
      <ChatMessage from="other" name="Kruxi">
        <Markdown breaks>{REPLY}</Markdown>
      </ChatMessage>
    </Column>
  );
}
