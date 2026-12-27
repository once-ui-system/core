import { useState } from "react";
import { ScrollView } from "react-native";
import {
  Avatar,
  Button,
  Card,
  Column,
  Drawer,
  Heading,
  Icon,
  IconButton,
  Nav,
  NavGroup,
  NavItem,
  NavSection,
  Option,
  Row,
  Tag,
  Text,
  useTheme,
  WorkspaceSwitcher,
} from "../src";
import { VENUES } from "./Workspaces";

const TABS = [
  { icon: "home", label: "Today" },
  { icon: "calendar", label: "Bookings", badge: 3 },
  { icon: "gift", label: "Loyalty" },
  { icon: "person", label: "Account" },
] as const;

const BOOKINGS = [
  { time: "12:30", name: "Anna Kovács", party: 2, status: "Confirmed" },
  { time: "13:00", name: "Bence Szabó", party: 4, status: "Pending" },
  { time: "19:30", name: "Dóra Nagy", party: 6, status: "Pending" },
];

const LISTS = [
  { id: "vip", name: "Regulars", count: 12 },
  { id: "window", name: "Window tables on Friday evening", count: 0 },
];

/** Saved lists people name themselves: a "…" menu on every row, renamed in place. */
function Lists() {
  const [group, setGroup] = useState("Guest lists");
  const [lists, setLists] = useState(LISTS);
  return (
    <NavGroup icon="folder" label={group} defaultOpen onRename={setGroup}>
      {lists.map((list) => (
        <NavItem
          key={list.id}
          label={list.name}
          badge={list.count}
          onRename={(name) =>
            setLists((all) => all.map((l) => (l.id === list.id ? { ...l, name } : l)))
          }
          menu={
            <Option
              value="delete"
              label="Delete"
              danger
              prefix={<Icon name="trash" size="xs" onBackground="danger-weak" />}
              onPress={() => setLists((all) => all.filter((l) => l.id !== list.id))}
            />
          }
        />
      ))}
    </NavGroup>
  );
}

/** An app shell: a header, a drawer menu and a bottom tab bar, from Nav and Drawer. */
export function Shell({ drawer = false }: { drawer?: boolean }) {
  const theme = useTheme();
  const [tab, setTab] = useState(0);
  const [menu, setMenu] = useState(drawer);
  return (
    <Column flex={1} background="page">
      <Row
        safeArea={["top"]}
        paddingX="12"
        paddingY="8"
        vertical="center"
        gap="8"
        borderBottom="neutral-alpha-weak"
      >
        <IconButton
          icon="menu"
          variant="tertiary"
          aria-label="Menu"
          onPress={() => setMenu(true)}
        />
        <Heading textVariant="heading-strong-s" style={{ flex: 1 }}>
          {TABS[tab].label}
        </Heading>
        <Avatar value="MC" size="s" />
      </Row>

      <ScrollView style={{ flex: 1, backgroundColor: theme.color("page-background") }}>
        <Column padding="16" gap="12">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            Tuesday, 3 reservations
          </Text>
          {BOOKINGS.map((b) => (
            <Card key={b.time} padding="16" gap="12" direction="row" vertical="center">
              <Column width="48">
                <Text textVariant="label-strong-m">{b.time}</Text>
              </Column>
              <Column flex={1} gap="2">
                <Text textVariant="body-strong-s">{b.name}</Text>
                <Text textVariant="body-default-xs" onBackground="neutral-weak">
                  Party of {b.party}
                </Text>
              </Column>
              <Tag
                size="s"
                tone={b.status === "Confirmed" ? "success" : "warning"}
                label={b.status}
                style={{ alignSelf: "center" }}
              />
            </Card>
          ))}
          <Button label="New booking" prefixIcon="plus" fillWidth />
        </Column>
      </ScrollView>

      <Nav direction="row">
        {TABS.map((t, i) => (
          <NavItem
            key={t.label}
            icon={t.icon}
            label={t.label}
            badge={"badge" in t ? t.badge : undefined}
            selected={tab === i}
            onPress={() => setTab(i)}
          />
        ))}
      </Nav>

      <Drawer open={menu} onClose={() => setMenu(false)} side="left" size="s" title="Menu">
        <Column paddingBottom="12">
          <WorkspaceSwitcher size="s" items={VENUES} defaultValue="morning-coffee" />
        </Column>
        <Nav density="compact" variant="subtle">
          <NavSection label="Venue">
            <NavItem icon="home" label="Today" selected onPress={() => setMenu(false)} />
            <NavItem icon="calendar" label="Bookings" badge={3} />
            <NavItem icon="inbox" label="Messages" indicator />
          </NavSection>
          <NavSection label="Settings">
            <Lists />
            <NavGroup icon="settings" label="Venue settings" defaultOpen>
              <NavItem label="Opening hours" />
              <NavItem label="Tables" />
              <NavItem label="Team" />
            </NavGroup>
            <NavItem icon="logout" label="Sign out" />
          </NavSection>
        </Nav>
      </Drawer>
    </Column>
  );
}
