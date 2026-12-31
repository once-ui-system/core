"use client";

import { Button, Column, Row, Text } from "@once-ui-system/core";
import {
  type SoundName,
  SoundProvider,
  SoundSettings,
  useSounds,
  useSoundViewing,
} from "@once-ui-system/core/sounds";
import { useEffect, useState } from "react";

// Two of these tabs side by side show the rules: `?view=anna` has Anna's chat
// open. `window.sounds.play(...)` returns what happened.
function Proof() {
  const sounds = useSounds();
  const [view, setView] = useState<string | null>(null);
  const [last, setLast] = useState("");
  useEffect(() => setView(new URLSearchParams(window.location.search).get("view")), []);
  useSoundViewing(view);
  useEffect(() => {
    Object.assign(window, { sounds });
  }, [sounds]);
  return (
    <Column fillWidth horizontal="center" padding="24">
      <Column fillWidth maxWidth="xs" gap="16">
        <SoundSettings />
        <Row gap="8" wrap>
          {(["message", "notification", "success", "error"] satisfies SoundName[]).map((name) => (
            <Button
              key={name}
              size="s"
              variant="secondary"
              label={name}
              onClick={async () => setLast(`${name}: ${await sounds.play(name)}`)}
            />
          ))}
        </Row>
        <Text textVariant="body-default-s">{last}</Text>
      </Column>
    </Column>
  );
}

export default function Page() {
  return (
    <SoundProvider>
      <Proof />
    </SoundProvider>
  );
}
