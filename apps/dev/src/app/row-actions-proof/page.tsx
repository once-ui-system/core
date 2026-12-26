"use client";

import {
  Avatar,
  Column,
  FileTree,
  type FileTreeItem,
  Icon,
  Nav,
  NavGroup,
  NavItem,
  NavSection,
  Option,
  Row,
  Sortable,
  SortableItem,
  StyleScope,
} from "@once-ui-system/core";
import { useState } from "react";

const START = [
  { id: "launch", name: "Launch plan" },
  { id: "long", name: "A very long chat name that will not fit in the sidebar" },
  { id: "report", name: "Weekly report" },
];

const FILES: FileTreeItem[] = [
  {
    id: "src",
    name: "src",
    type: "folder",
    children: [
      { id: "button", name: "Button.tsx", type: "file", icon: "code" },
      { id: "dialog", name: "a-really-long-file-name-for-a-dialog.tsx", type: "file" },
    ],
  },
  { id: "pkg", name: "package.json", type: "file", icon: "document" },
];

const rename = (items: FileTreeItem[], id: string, name: string): FileTreeItem[] =>
  items.map((item) =>
    item.id === id
      ? { ...item, name }
      : item.type === "folder"
        ? { ...item, children: rename(item.children, id, name) }
        : item,
  );

function Menu() {
  return (
    <>
      <Option
        value="pin"
        label="Pin"
        prefix={<Icon name="bookmark" size="xs" onBackground="neutral-weak" />}
      />
      <Option value="delete" label="Delete" danger prefix={<Icon name="trash" size="xs" />} />
    </>
  );
}

function Chats({ density, tone }: { density: "compact" | "normal" | "spacious"; tone?: "brand" }) {
  const [chats, setChats] = useState(START);
  const [group, setGroup] = useState("Website");
  const [current, setCurrent] = useState("report");
  return (
    <Nav density={density} variant="subtle" tone={tone} aria-label={`Chats ${density}`}>
      <NavSection label="Chats">
        <Sortable
          items={chats.map((chat) => chat.id)}
          onReorder={(ids) => setChats(ids.map((id) => chats.find((c) => c.id === id) ?? chats[0]))}
        >
          {chats.map((chat, index) => (
            <SortableItem key={chat.id} id={chat.id}>
              <NavItem
                label={chat.name}
                icon={index ? undefined : "sparkle"}
                badge={index === 1 ? 4 : undefined}
                selected={chat.id === current}
                onClick={() => setCurrent(chat.id)}
                menu={<Menu />}
                onRename={(name) =>
                  setChats(chats.map((c) => (c.id === chat.id ? { ...c, name } : c)))
                }
              />
            </SortableItem>
          ))}
        </Sortable>
      </NavSection>
      <NavGroup
        label={group}
        icon="folder"
        badge={2}
        defaultOpen
        menu={<Menu />}
        onRename={setGroup}
      >
        <NavItem label="Hero copy" menu={<Menu />} />
        <NavItem label="Plain row" badge={3} />
      </NavGroup>
      <NavItem label="Ada Lovelace" prefix={<Avatar size="xs" value="AL" />} onRename={() => {}} />
    </Nav>
  );
}

function Rail() {
  const [name, setName] = useState("Projects");
  return (
    <Nav collapsed expandOnHover expandedWidth={192} density="compact" aria-label="Rail">
      <NavItem label={name} icon="grid" menu={<Menu />} onRename={setName} />
      <NavItem label="Settings" icon="settings" />
    </Nav>
  );
}

function Theme({ theme }: { theme: "dark" | "light" }) {
  const [files, setFiles] = useState(FILES);
  return (
    <StyleScope config={{ theme }} fillWidth>
      <Row fillWidth background="page" padding="16" gap="16" wrap data-proof={theme}>
        <Column width={240} data-proof-col="compact">
          <Chats density="compact" />
        </Column>
        <Column width={240} data-proof-col="normal">
          <Chats density="normal" tone="brand" />
        </Column>
        <Column width={240} data-proof-col="spacious">
          <Chats density="spacious" />
        </Column>
        <Row width={240} height={160} data-proof-col="rail">
          <Rail />
        </Row>
        <Column width={240} data-proof-col="tree">
          <FileTree
            items={files}
            defaultExpandedIds={["src"]}
            defaultSelectedId="button"
            renderMenu={() => <Menu />}
            onRename={(item, name) => setFiles(rename(files, item.id, name))}
          />
        </Column>
      </Row>
    </StyleScope>
  );
}

export default function RowActionsProof() {
  return (
    <Column fillWidth>
      <Theme theme="dark" />
      <Theme theme="light" />
    </Column>
  );
}
