import { useState } from "react";
import {
  Button,
  Column,
  Heading,
  NotificationBell,
  type NotificationEntry,
  NotificationPanel,
  Row,
  Tag,
} from "../src";

const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString();

const START: NotificationEntry[] = [
  {
    id: "invite",
    date: at(0),
    icon: "person",
    tone: "brand",
    title: "Ingrid Moen invited you to Fjell Climbing",
    time: "Just now",
    unread: true,
  },
  {
    id: "message",
    date: at(0.1),
    icon: "message",
    title: "New message from Halden & Co",
    description: "Could we move Friday's delivery to the morning, before the café opens?",
    time: "5 min ago",
    unread: true,
  },
  {
    id: "payment",
    date: at(24 * 3),
    icon: "danger",
    tone: "danger",
    title: "Payment failed for order 1042",
    time: "Friday",
  },
  {
    id: "review",
    date: at(24 * 20),
    icon: "check",
    tone: "success",
    title: "Your venue page is live",
    time: "8 Dec",
  },
];

/** A header's bell with its sheet, and the same list on the screen itself. */
export function Updates({ open: startsOpen }: { open: boolean }) {
  const [open, setOpen] = useState(startsOpen);
  const [entries, setEntries] = useState(START);
  const [joined, setJoined] = useState(false);
  const unread = entries.filter((entry) => entry.unread).length;
  const read = (id: string) =>
    setEntries((all) => all.map((e) => (e.id === id ? { ...e, unread: false } : e)));
  const list = entries.map((entry) => ({
    ...entry,
    onOpen: () => read(entry.id),
    onArchive: () => setEntries((all) => all.filter((e) => e.id !== entry.id)),
    ...(entry.id === "invite" &&
      (joined
        ? { status: <Tag tone="success" label="Accepted" size="s" /> }
        : {
            actions: (
              <>
                <Button
                  size="s"
                  label="Accept"
                  onPress={() => {
                    setJoined(true);
                    read("invite");
                  }}
                />
                <Button size="s" variant="secondary" label="Decline" />
              </>
            ),
          })),
  }));
  const panel = (
    <NotificationPanel
      entries={list}
      unreadCount={unread}
      onMarkAllRead={() => setEntries((all) => all.map((e) => ({ ...e, unread: false })))}
      onViewAll={() => {}}
    />
  );
  return (
    <Column fill background="page" padding="16" gap="16">
      <Row fillWidth horizontal="between" vertical="center">
        <Heading textVariant="heading-strong-l">Today</Heading>
        <NotificationBell unreadCount={unread} ring={unread} open={open} onOpenChange={setOpen}>
          {panel}
        </NotificationBell>
      </Row>
      <Column
        fillWidth
        background="surface"
        border="neutral-alpha-weak"
        radius="l"
        overflow="hidden"
      >
        {panel}
      </Column>
    </Column>
  );
}
