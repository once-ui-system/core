"use client";

import {
  Button,
  Column,
  EmptyState,
  Grid,
  Heading,
  mascotStateArt,
  StateArtProvider,
} from "@once-ui-system/core";

const kinds = [
  { kind: "empty", title: "No clients yet", description: "Invite your first client by email." },
  { kind: "error", title: "Couldn't load clients", description: "The server didn't answer." },
  { kind: "notFound", title: "Page not found", description: "It may have moved or been deleted." },
  { kind: "offline", title: "You're offline", description: "We'll reload when you're back." },
] as const;

const action = (kind: string) =>
  kind === "error" ? (
    <Button size="s" variant="secondary">
      Retry
    </Button>
  ) : kind === "empty" ? (
    <Button size="s">New client</Button>
  ) : kind === "notFound" ? (
    <Button size="s" variant="secondary">
      Go home
    </Button>
  ) : undefined;

const Row4 = () => (
  <Grid columns="4" gap="16" s={{ columns: "2" }}>
    {kinds.map((k) => (
      <Column key={k.kind} border="neutral-alpha-medium" radius="l" background="surface">
        <EmptyState
          kind={k.kind}
          title={k.title}
          description={k.description}
          action={action(k.kind)}
          titleAs="h3"
        />
      </Column>
    ))}
  </Grid>
);

export default function Page() {
  return (
    <Column maxWidth="xl" fillWidth padding="xl" gap="24" horizontal="center">
      <Column fillWidth gap="16">
        <Heading variant="heading-strong-l">Before: EmptyState kind, no app picture</Heading>
        <Row4 />
      </Column>
      <Column fillWidth gap="16">
        <Heading variant="heading-strong-l">After: inside AppShell, the app's mascot per kind</Heading>
        <StateArtProvider art={mascotStateArt({ seed: "sigilio" })}>
          <Row4 />
        </StateArtProvider>
      </Column>
    </Column>
  );
}
