"use client";

import {
  Button,
  ChatComposer,
  ChatMessage,
  ChatScreen,
  Column,
  Media,
  Row,
  Tag,
  Text,
  useChatScreen,
  WorkingIndicator,
} from "@once-ui-system/core";
import dynamic from "next/dynamic";
import { useState } from "react";

// Loaded on demand and in the browser only: a chat without rich answers ships
// none of the A2UI renderer, and the renderer reads browser state.
const A2uiAnswer = dynamic(
  () => import("@once-ui-system/core/catalog/a2ui").then((m) => m.A2uiAnswer),
  { ssr: false },
);

type Line = {
  id: string;
  from: "self" | "other";
  text: string;
  image?: string;
  ui?: boolean;
  reactions?: Record<string, number>;
  mine?: string[];
};

const SEED: Line[] = [
  { id: "1", from: "self", text: "Can you plan a week of revision for my physics test?" },
  {
    id: "2",
    from: "other",
    text: "Sure. Your test is on Friday, so here is a plan that builds up to it:\n\nMonday: forces and Newton's laws, ten practice questions.\nTuesday: energy and work, with one past paper section.\nWednesday: waves, and redo anything you got wrong on Monday.\nThursday: a full past paper under time, then rest.",
    reactions: { "👍": 1 },
    mine: ["👍"],
  },
  { id: "3", from: "self", text: "Thursday feels heavy. Can we move the paper to Wednesday?" },
  {
    id: "4",
    from: "other",
    text: "Yes. Here is the photo of the page you sent, with Wednesday swapped in.",
    image: "/images/cover-03.jpg",
  },
  { id: "5", from: "self", text: "Perfect, thanks!" },
  {
    id: "6",
    from: "other",
    text: "When would you like your reminders?",
    ui: true,
  },
];

const REMINDER_UI = [
  { id: "root", component: "Column", gap: "12", fillWidth: true, children: ["title", "row"] },
  { id: "title", component: "Text", text: "Pick a time for your reminders" },
  { id: "row", component: "Row", gap: "8", children: ["morning", "evening"] },
  {
    id: "morning",
    component: "Button",
    label: "Mornings",
    variant: "secondary",
    action: { event: { name: "Remind me in the mornings", context: { time: "07:30" } } },
  },
  {
    id: "evening",
    component: "Button",
    label: "Evenings",
    variant: "secondary",
    action: { event: { name: "Remind me in the evenings", context: { time: "19:00" } } },
  },
];

function PanelButton() {
  const { asideOpen, setAsideOpen, compact } = useChatScreen();
  return (
    <Button size="s" variant="secondary" onClick={() => setAsideOpen(!asideOpen)}>
      {compact ? "Your progress · 3" : asideOpen ? "Hide progress" : "Show progress"}
    </Button>
  );
}

export function ChatProof({ empty: startEmpty = false }: { empty?: boolean }) {
  const [lines, setLines] = useState<Line[]>(startEmpty ? [] : SEED);
  const [working, setWorking] = useState(false);

  const send = async (text: string) => {
    setLines((all) => [...all, { id: crypto.randomUUID(), from: "self", text }]);
    setWorking(true);
    await new Promise((r) => setTimeout(r, 600));
    setLines((all) => [
      ...all,
      { id: crypto.randomUUID(), from: "other", text: `Noted: ${text.split("\n")[0]}.` },
    ]);
    setWorking(false);
  };

  const react = (id: string, emoji: string, on: boolean) =>
    setLines((all) =>
      all.map((l) => {
        if (l.id !== id) return l;
        const counts = { ...l.reactions };
        counts[emoji] = Math.max(0, (counts[emoji] ?? 0) + (on ? 1 : -1));
        const mine = on ? [...(l.mine ?? []), emoji] : (l.mine ?? []).filter((e) => e !== emoji);
        return { ...l, reactions: counts, mine };
      }),
    );

  return (
    <ChatScreen
      header={
        <Row fillWidth vertical="center" gap="8">
          <Text textVariant="label-strong-m">Physics</Text>
          <Row flex={1} />
          <PanelButton />
        </Row>
      }
      asideTitle="Your progress"
      aside={
        <Column padding="16" gap="12">
          <Text textVariant="label-strong-m">Your progress</Text>
          {["Forces", "Energy", "Waves"].map((t) => (
            <Row key={t} horizontal="between">
              <Text>{t}</Text>
              <Tag label="Started" />
            </Row>
          ))}
        </Column>
      }
      empty={
        lines.length === 0 ? (
          <Column center gap="12">
            <Text textVariant="heading-strong-m">What are we learning today?</Text>
            <Row gap="8" wrap horizontal="center">
              {["Plan my week", "Explain forces"].map((s) => (
                <Tag key={s} label={s} onClick={() => send(s)} />
              ))}
            </Row>
          </Column>
        ) : undefined
      }
      footnote="Orbit can make mistakes."
      composer={
        <ChatComposer onSend={({ text }) => send(text)} loading={working} placeholder="Message" />
      }
    >
      {lines.map((l) =>
        l.from === "self" ? (
          <ChatMessage key={l.id} from="self">
            {l.text}
          </ChatMessage>
        ) : (
          <ChatMessage
            key={l.id}
            variant="answer"
            name="Orbit"
            avatarProps={{ value: "O" }}
            actionsPlacement="below"
            reactions={{
              counts: l.reactions ?? {},
              value: l.mine,
              onReact: (e, on) => react(l.id, e, on),
            }}
            attachments={
              l.image ? (
                <Media src={l.image} aspectRatio="3/2" radius="l" maxWidth="24rem" alt="" />
              ) : l.ui ? (
                <A2uiAnswer
                  surfaceId={`ui-${l.id}`}
                  components={REMINDER_UI}
                  data={{ time: "afternoon" }}
                  onReply={(text) => send(text)}
                />
              ) : undefined
            }
          >
            {l.text}
          </ChatMessage>
        ),
      )}
      {working && <WorkingIndicator size="s" />}
    </ChatScreen>
  );
}
