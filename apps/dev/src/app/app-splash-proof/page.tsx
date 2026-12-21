"use client";

import { type AppSplashKind, AppSplash, appExampleManifest } from "@once-ui-system/blocks";
import { Column, Heading, Text } from "@once-ui-system/core";
import { useState } from "react";

// app.json's `entry.splash` on the start page: the mascot, the logo or a
// spinner, then the app. `?kind=logo` and `?kind=spinner` try the others.
export default function AppSplashProof() {
  const [opened, setOpened] = useState(false);
  const kind =
    typeof window === "undefined"
      ? "mascot"
      : ((new URLSearchParams(window.location.search).get("kind") ?? "mascot") as AppSplashKind);
  const app = { ...appExampleManifest.app, logo: "/demo/fjell-mark.svg" };

  if (opened)
    return (
      <Column fillWidth center paddingY="80" gap="8">
        <Heading textVariant="display-strong-xs">Fjell</Heading>
        <Text onBackground="neutral-weak">The app opened after the splash.</Text>
      </Column>
    );
  return (
    <AppSplash
      app={app}
      entry={{ ...appExampleManifest.entry, splash: kind }}
      onComplete={() => setOpened(true)}
    />
  );
}
