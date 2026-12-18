"use client";

import {
  Button,
  ChatMessage,
  ChatMessageList,
  Column,
  Feedback,
  Heading,
  Row,
  SegmentedControl,
  Text,
  useTextStream,
} from "@once-ui-system/core";
import { Markdown, StreamingMarkdown } from "@once-ui-system/core/mdx";
import { useState } from "react";

const ANSWER = `## Shipping the reply helper

Here is what changes for **every app's chat**, in three steps:

1. Read the stream with \`useTextStream\`: [fetch, SSE or NDJSON](https://docs.once-ui.com/hooks).
2. Render it with \`StreamingMarkdown\`, which never shows _half-written_ syntax.
3. Keep **stop** and **retry** on the same hook.

| App | Today | After |
| :--- | :--- | :--- |
| Stack | react-markdown | core |
| Aveiro | own MDX splitter | core |
| Tavilio | plain text | core |

\`\`\`tsx
const answer = useTextStream();
answer.start((signal) => fetch("/api/chat", { method: "POST", signal }));

<StreamingMarkdown streaming={answer.isStreaming}>
  {answer.text}
</StreamingMarkdown>
\`\`\`

> Reduced motion shows text as it arrives, with no reveal.

That's it. ~~No new dependencies~~ Zero new dependencies.`;

/** A model's stream as it really arrives: uneven chunks at uneven gaps. */
function burstyStream(text: string, signal: AbortSignal) {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let at = 0;
      while (at < text.length && !signal.aborted) {
        await new Promise((resolve) => setTimeout(resolve, 40 + random() * 260));
        const size = 4 + Math.floor(random() * 48);
        controller.enqueue(encoder.encode(text.slice(at, at + size)));
        at += size;
      }
      controller.close();
    },
  });
}

/** Cut points inside the answer where naive rendering breaks. */
const SNAPSHOTS = [
  { label: "Mid link", cut: ANSWER.indexOf("](https://docs") + 22 },
  { label: "Mid bold", cut: ANSWER.indexOf("**stop**") + 5 },
  { label: "Table without its delimiter", cut: ANSWER.indexOf("| :---") + 9 },
  { label: "Mid inline code", cut: ANSWER.indexOf("`StreamingMarkdown`") + 10 },
];

export default function TextStreamProof() {
  const [pace, setPace] = useState("smooth");
  const raw = useTextStream({ pace: "instant" });
  const smooth = useTextStream({ pace: pace === "smooth" ? "smooth" : "instant" });

  const run = () => {
    // Both read the same bursty source, so the left shows what arrives and the right what reads.
    raw.start((signal) => burstyStream(ANSWER, signal));
    smooth.start((signal) => burstyStream(ANSWER, signal));
  };
  const stop = () => {
    raw.stop();
    smooth.stop();
  };
  const retry = () => {
    raw.retry();
    smooth.retry();
  };

  return (
    <Column maxWidth="xl" gap="32" padding="32" horizontal="center">
      <Column fillWidth gap="8">
        <Heading as="h1" textVariant="heading-strong-l">
          Text streaming
        </Heading>
        <Text onBackground="neutral-weak">
          useTextStream and StreamingMarkdown, from @once-ui-system/core with no new dependencies.
        </Text>
      </Column>

      <Row fillWidth gap="12" vertical="center" wrap>
        <Button
          onClick={run}
          prefixIcon="play"
          loading={smooth.status === "streaming" && !smooth.text}
        >
          Stream an answer
        </Button>
        <Button variant="secondary" onClick={stop} disabled={smooth.status !== "streaming"}>
          Stop
        </Button>
        <Button variant="secondary" onClick={retry} disabled={smooth.status === "idle"}>
          Retry
        </Button>
        <SegmentedControl
          aria-label="Reveal"
          compact
          fillWidth={false}
          value={pace}
          onValueChange={setPace}
          buttons={[
            { value: "smooth", label: "Smooth" },
            { value: "instant", label: "Instant" },
          ]}
        />
        <Text textVariant="label-default-s" onBackground="neutral-weak" data-testid="status">
          {smooth.status}
        </Text>
      </Row>

      {smooth.error && (
        <Feedback tone="danger" title="The stream failed" description={smooth.error.message}>
          <Button size="s" onClick={retry}>
            Retry
          </Button>
        </Feedback>
      )}

      <Row fillWidth gap="24" s={{ direction: "column" }} vertical="start">
        <Column flex={1} gap="12" minWidth={0}>
          <Text textVariant="label-strong-s" onBackground="neutral-weak">
            Raw chunks, rendered as they arrive
          </Text>
          <ChatMessageList fillWidth height={480} border radius="l" padding="16">
            <ChatMessage from="self">Can you sum up the streaming helper?</ChatMessage>
            {raw.received && (
              <ChatMessage variant="plain" name="Assistant">
                <Markdown>{raw.received}</Markdown>
              </ChatMessage>
            )}
          </ChatMessageList>
        </Column>
        <Column flex={1} gap="12" minWidth={0}>
          <Text textVariant="label-strong-s" onBackground="neutral-weak">
            useTextStream + StreamingMarkdown
          </Text>
          <ChatMessageList fillWidth height={480} border radius="l" padding="16">
            <ChatMessage from="self">Can you sum up the streaming helper?</ChatMessage>
            {smooth.status !== "idle" && (
              <ChatMessage variant="plain" name="Assistant">
                <StreamingMarkdown streaming={smooth.isStreaming} data-testid="smooth-answer">
                  {smooth.text}
                </StreamingMarkdown>
              </ChatMessage>
            )}
          </ChatMessageList>
        </Column>
      </Row>

      <Column fillWidth gap="16">
        <Heading as="h2" textVariant="heading-strong-m">
          Frozen mid-stream
        </Heading>
        {SNAPSHOTS.map(({ label, cut }) => (
          <Column key={label} fillWidth gap="8" data-testid="snapshot">
            <Text textVariant="label-strong-s">{label}</Text>
            <Row fillWidth gap="16" s={{ direction: "column" }} vertical="start">
              <Column
                flex={1}
                minWidth={0}
                padding="16"
                radius="l"
                border="danger-alpha-weak"
                background="danger-alpha-weak"
              >
                <Markdown>{ANSWER.slice(0, cut)}</Markdown>
              </Column>
              <Column flex={1} minWidth={0} padding="16" radius="l" border background="surface">
                <StreamingMarkdown>{ANSWER.slice(0, cut)}</StreamingMarkdown>
              </Column>
            </Row>
          </Column>
        ))}
      </Column>
    </Column>
  );
}
