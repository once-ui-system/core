"use client";

import {
  Avatar,
  Column,
  Icon,
  Nav,
  NavGroup,
  NavItem,
  Option,
  Row,
  Text,
} from "@once-ui-system/core";
import { useState } from "react";

const people = [
  { id: "ada", name: "Ada Lovelace", src: "/images/avatars/01.png", unread: 3 },
  { id: "alan", name: "Alan Turing", src: "/images/avatars/02.png", unread: 0 },
  { id: "grace", name: "Grace Hopper", src: "/images/avatars/03.png", unread: 12 },
];

/** NavItem rows for people, each with an avatar in the `prefix` slot. */
export function NavItemAvatarExample() {
  const [current, setCurrent] = useState("ada");
  return (
    <Column maxWidth="20rem" gap="4" padding="8" radius="l" border>
      {people.map((person) => (
        <NavItem
          key={person.id}
          label={person.name}
          prefix={<Avatar size="xs" src={person.src} />}
          badge={person.unread}
          selected={person.id === current}
          onClick={() => setCurrent(person.id)}
        />
      ))}
    </Column>
  );
}

const startChats = [
  { id: "launch", name: "Launch plan" },
  { id: "pricing", name: "Pricing ideas" },
  { id: "report", name: "Weekly report" },
];

/** Chats with a "…" menu on every row, renamed in place. */
export function NavItemMenuExample() {
  const [chats, setChats] = useState(startChats);
  const [group, setGroup] = useState("Website");
  const [current, setCurrent] = useState("launch");
  const remove = (id: string) => setChats((all) => all.filter((chat) => chat.id !== id));
  const rename = (id: string, name: string) =>
    setChats((all) => all.map((chat) => (chat.id === id ? { ...chat, name } : chat)));
  return (
    <Column maxWidth="20rem" fillWidth padding="8" radius="l" border>
      <Nav aria-label="Chats" density="compact">
        <NavGroup label={group} icon="folder" defaultOpen onRename={setGroup}>
          {chats.map((chat) => (
            <NavItem
              key={chat.id}
              label={chat.name}
              selected={chat.id === current}
              onClick={() => setCurrent(chat.id)}
              onRename={(name) => rename(chat.id, name)}
              menu={
                <Option
                  value="delete"
                  label="Delete"
                  danger
                  prefix={<Icon name="trash" size="xs" />}
                  onClick={() => remove(chat.id)}
                />
              }
            />
          ))}
        </NavGroup>
      </Nav>
    </Column>
  );
}

const railTabs = [
  { id: "pages", icon: "pages", label: "Pages" },
  { id: "layouts", icon: "grid", label: "Layouts" },
  { id: "components", icon: "sparkle", label: "Components" },
  { id: "settings", icon: "settings", label: "Settings" },
] as const;

/** An editor's icon rail that opens over the panel beside it on hover. */
export function NavRailExample() {
  const [current, setCurrent] = useState("layouts");
  return (
    <Row fillWidth height={384} radius="l" border overflow="hidden">
      <Nav
        aria-label="Editor"
        collapsed
        expandOnHover
        expandedWidth={192}
        padding="8"
        radius="l"
        borderRight
      >
        {railTabs.map((tab) => (
          <NavItem
            key={tab.id}
            icon={tab.icon}
            label={tab.label}
            selected={tab.id === current}
            onClick={() => setCurrent(tab.id)}
          />
        ))}
      </Nav>
      <Column fill padding="24" gap="8" background="surface">
        <Text textVariant="heading-strong-s">{railTabs.find((tab) => tab.id === current)?.label}</Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          Hover the rail. It opens over this panel, which stays where it is.
        </Text>
      </Column>
    </Row>
  );
}
