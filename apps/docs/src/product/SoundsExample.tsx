"use client";

import { Button, Column, Row, Text } from "@once-ui-system/core";
import {
  type SoundName,
  SoundProvider,
  type SoundResult,
  SoundSettings,
  useSounds,
  useSoundViewing,
} from "@once-ui-system/core/sounds";
import { useState } from "react";

const events: { label: string; sound: SoundName; about?: string }[] = [
  { label: "Message in the open chat", sound: "message", about: "anna" },
  { label: "Message in another chat", sound: "message", about: "mark" },
  { label: "New order", sound: "notification" },
  { label: "Payment saved", sound: "success" },
  { label: "Payment failed", sound: "error" },
];

const answers: Record<SoundResult, string> = {
  played: "Played",
  off: "Silent: sounds are off",
  viewing: "Silent: that chat is open",
  merged: "Silent: joined with the sound just before",
  repeat: "Silent: heard already",
  blocked: "Silent: the browser wants a click first",
  failed: "The sound did not load",
};

function Demo() {
  const { play } = useSounds();
  const [result, setResult] = useState<SoundResult | null>(null);
  useSoundViewing("anna");
  return (
    <Column fillWidth maxWidth="xs" gap="16">
      <SoundSettings />
      <Row fillWidth gap="8" wrap>
        {events.map(({ label, sound, about }) => (
          <Button
            key={label}
            size="s"
            variant="secondary"
            label={label}
            onClick={async () => setResult(await play(sound, { about }))}
          />
        ))}
      </Row>
      <Text textVariant="body-default-s" onBackground="neutral-weak" aria-live="polite">
        {result ? answers[result] : "Turn sounds on, then try an event"}
      </Text>
    </Column>
  );
}

export function SoundsExample() {
  return (
    <SoundProvider storageKey="docs-sounds">
      <Row
        fillWidth
        horizontal="center"
        padding="24"
        radius="l"
        border
        marginTop="16"
        marginBottom="24"
      >
        <Demo />
      </Row>
    </SoundProvider>
  );
}
