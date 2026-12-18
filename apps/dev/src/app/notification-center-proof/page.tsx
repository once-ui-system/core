"use client";

import {
  Avatar,
  Button,
  Column,
  Dropdown,
  Heading,
  IconButton,
  NotificationBell,
  type NotificationEntry,
  NotificationPanel,
  Option,
  Row,
  Tag,
  Text,
} from "@once-ui-system/core";
import { useState } from "react";

const now = Date.now();
const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

const seed: NotificationEntry[] = [
  {
    id: "1",
    date: ago(4),
    icon: "payment",
    tone: "brand",
    title: "Professional plan renewed",
    time: "4h",
    unread: true,
  },
  {
    id: "2",
    date: ago(26),
    icon: "refresh",
    title: "Your monthly limits were reset",
    time: "1d",
    unread: true,
  },
  {
    id: "3",
    date: ago(28),
    icon: "send",
    title: "Invited ana@halden.co",
    time: "1d",
    unread: true,
    actions: (
      <>
        <Button size="s" variant="secondary" label="Resend" onClick={() => {}} />
        <Button size="s" variant="tertiary" label="Revoke" onClick={() => {}} />
      </>
    ),
  },
  {
    id: "4",
    date: ago(30),
    icon: "rocket",
    tone: "success",
    title: "Site published: Fjell",
    description: "https://fjell.aveiro.site",
    time: "1d",
    unread: true,
  },
  {
    id: "5",
    date: ago(200),
    icon: "people",
    title: "Ember joined your workspace",
    time: "Dec 4",
    status: <Tag size="s" label="Accepted" />,
  },
];

/** A dashboard header with a bell, feedback and account menus: on a phone each opens as a sheet. */
export default function NotificationCenterProof() {
  const [entries, setEntries] = useState(seed);
  const unread = entries.filter((e) => e.unread).length;
  const read = (id?: string) =>
    setEntries((list) =>
      list.map((e) => (id === undefined || e.id === id ? { ...e, unread: false } : e)),
    );

  return (
    <Column fillWidth minHeight="100dvh" background="page">
      <Row fillWidth horizontal="between" vertical="center" padding="12" borderBottom>
        <Heading as="h1" variant="heading-strong-s">
          Fjell
        </Heading>
        <Row gap="8" vertical="center">
          <Dropdown
            trigger={<IconButton icon="megaphone" variant="secondary" tooltip="What's new" />}
          >
            <Column padding="4" gap="2">
              <Option value="changelog" label="Changelog" />
              <Option value="roadmap" label="Roadmap" />
            </Column>
          </Dropdown>
          <NotificationBell unreadCount={unread}>
            <NotificationPanel
              entries={entries.map((e) => ({ ...e, onOpen: () => read(e.id) }))}
              unreadCount={unread}
              onMarkAllRead={() => read()}
              viewAllHref="#"
              maxHeight="28rem"
            />
          </NotificationBell>
          <Dropdown placement="bottom-end" trigger={<Avatar size="m" value="LT" />}>
            <Column padding="4" gap="2" minWidth={12}>
              <Option value="profile" label="Profile" />
              <Option value="settings" label="Settings" />
              <Option value="sign-out" label="Sign out" />
            </Column>
          </Dropdown>
        </Row>
      </Row>
      <Column fillWidth padding="24" gap="12">
        <Text onBackground="neutral-weak">
          Open the bell on a phone: it rises as a sheet you swipe down.
        </Text>
      </Column>
    </Column>
  );
}
