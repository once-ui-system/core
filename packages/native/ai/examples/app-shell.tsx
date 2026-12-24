/**
 * Gold example: app-shell
 * Target: the providers at the root, a screen header, a screen that scrolls
 * and a bottom tab bar that stays put over the home indicator.
 *
 * In an Expo Router app the providers live in app/_layout.tsx (rules 1),
 * with insets={useSafeAreaInsets()} on ThemeProvider, and the tab bar is the
 * `tabBar` of its Tabs layout; here a state switches the screens so the file
 * stands alone.
 */

import {
  Column,
  Heading,
  IconButton,
  type IconName,
  Row,
  Scroller,
  TabBar,
  TabBarItem,
  Text,
  ThemeProvider,
  ToastProvider,
} from "@once-ui-system/native";
import { type ReactNode, useState } from "react";

type TabId = "home" | "rewards" | "orders" | "account";

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "rewards", label: "Rewards", icon: "gift" },
  { id: "orders", label: "Orders", icon: "document" },
  { id: "account", label: "Account", icon: "person" },
];

function Header({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <Row paddingX="20" paddingTop="12" paddingBottom="8" vertical="center" horizontal="between">
      <Heading textVariant="heading-strong-xl">{title}</Heading>
      {action}
    </Row>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <Column background="surface" border radius="l" padding="16" gap="4">
      <Text textVariant="label-strong-m">{text}</Text>
      <Text textVariant="body-default-s" onBackground="neutral-weak">
        The screen's own content goes here.
      </Text>
    </Column>
  );
}

function Shell() {
  const [tab, setTab] = useState<TabId>("home");
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];
  return (
    <Column fill background="page" safeArea={["top"]}>
      <Header
        title={current.label}
        action={<IconButton icon="bell" variant="tertiary" aria-label="Notifications" />}
      />
      <Scroller direction="column" flex={1} paddingX="20" paddingY="16" gap="16">
        <Placeholder text={`${current.label} screen`} />
      </Scroller>
      <TabBar aria-label="Main">
        {TABS.map(({ id, label, icon }) => (
          <TabBarItem
            key={id}
            icon={icon}
            label={label}
            selected={id === tab}
            onPress={() => setTab(id)}
          />
        ))}
      </TabBar>
    </Column>
  );
}

export default function App() {
  return (
    <ThemeProvider brand="orange" neutral="sand" solid="color">
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </ThemeProvider>
  );
}
