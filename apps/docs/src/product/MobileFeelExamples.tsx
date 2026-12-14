"use client";

import {
  Button,
  Column,
  Heading,
  IconButton,
  LiquidGlass,
  Media,
  NotificationBell,
  type NotificationEntry,
  NotificationPanel,
  Row,
  Tag,
  Text,
} from "@once-ui-system/core";
import { useMemo, useState } from "react";

/** A glass navbar and glass buttons over a photo, so there is something to see through. */
export function LiquidGlassExample() {
  return (
    <Column fillWidth radius="l" overflow="hidden" position="relative" minHeight={24}>
      <Media
        src="/images/backgrounds/3.jpg"
        alt=""
        sizes="720px"
        objectFit="cover"
        position="absolute"
        top="0"
        left="0"
        fillWidth
        fillHeight
      />
      <Column
        fillWidth
        minHeight={24}
        padding="24"
        gap="24"
        position="relative"
        horizontal="center"
        vertical="between"
      >
        <LiquidGlass
          as="nav"
          radius="full"
          paddingX="16"
          paddingY="8"
          gap="16"
          vertical="center"
          aria-label="Example"
        >
          <Text variant="label-strong-m">Fjell</Text>
          <Text variant="label-default-s">Trips</Text>
          <Text variant="label-default-s">Gear</Text>
          <Text variant="label-default-s">Journal</Text>
        </LiquidGlass>
        <Row gap="12" wrap horizontal="center">
          <Button variant="glass" size="l" prefixIcon="sparkle">
            Plan a trip
          </Button>
          <Button variant="glass" size="l" rounded>
            Explore
          </Button>
        </Row>
      </Column>
    </Column>
  );
}

const hour = 3_600_000;

function seed(now: number): NotificationEntry[] {
  const ago = (hours: number) => new Date(now - hours * hour).toISOString();
  return [
    {
      id: "1",
      date: ago(1),
      icon: "payment",
      tone: "brand",
      title: "Professional plan renewed",
      time: "1h",
      unread: true,
    },
    {
      id: "2",
      date: ago(3),
      icon: "send",
      title: "Invited ana@halden.co",
      time: "3h",
      unread: true,
      actions: (
        <>
          <Button size="s" variant="secondary" label="Resend" />
          <Button size="s" variant="tertiary" label="Revoke" />
        </>
      ),
    },
    {
      id: "3",
      date: ago(28),
      icon: "rocket",
      tone: "success",
      title: "Site published: Fjell",
      description: "fjell.example.com",
      time: "1d",
      unread: true,
    },
    {
      id: "4",
      date: ago(120),
      icon: "people",
      title: "Ember joined your workspace",
      time: "5d",
      status: <Tag size="s" label="Accepted" />,
    },
  ];
}

/** A header bell over a NotificationPanel: opening a row reads it, Mark all as read reads them all. */
export function NotificationCenterExample() {
  const initial = useMemo(() => seed(Date.now()), []);
  const [entries, setEntries] = useState(initial);
  const unread = entries.filter((entry) => entry.unread).length;
  const read = (id?: string) =>
    setEntries((list) =>
      list.map((entry) =>
        id === undefined || entry.id === id ? { ...entry, unread: false } : entry,
      ),
    );

  return (
    <Row
      fillWidth
      horizontal="between"
      vertical="center"
      padding="12"
      border="neutral-alpha-weak"
      radius="l"
      background="surface"
    >
      <Heading as="h3" variant="heading-strong-s">
        Fjell
      </Heading>
      <Row gap="8" vertical="center">
        <IconButton
          icon="refresh"
          variant="tertiary"
          tooltip="Reset"
          onClick={() => setEntries(initial)}
        />
        <NotificationBell unreadCount={unread} ring={unread}>
          <NotificationPanel
            entries={entries.map((entry) => ({ ...entry, onOpen: () => read(entry.id) }))}
            unreadCount={unread}
            onMarkAllRead={() => read()}
            viewAllHref="#"
            maxHeight="28rem"
          />
        </NotificationBell>
      </Row>
    </Row>
  );
}
