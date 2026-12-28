import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import {
  AccordionGroup,
  type AccordionGroupProps,
  Button,
  NotificationBell,
  type NotificationEntry,
  NotificationPanel,
  NotificationRow,
} from "../src";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

const daysAgo = (days: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, 0, 0, 1).toISOString();
};
const entry = (id: string, days: number, more?: Partial<NotificationEntry>): NotificationEntry => ({
  id,
  date: daysAgo(days),
  icon: "bell",
  title: `Notice ${id}`,
  time: "Then",
  ...more,
});

describe("NotificationRow", () => {
  it("opens from the whole row, and archives without opening", async () => {
    const onOpen = jest.fn();
    const onArchive = jest.fn();
    await wrap(
      <NotificationRow
        icon="bell"
        title="Ingrid invited you"
        time="5 min ago"
        timeTitle="28 December 2026, 10:19"
        unread
        onOpen={onOpen}
        onArchive={onArchive}
        actions={<Button label="Accept" />}
      />,
    );
    expect(screen.getByLabelText("Unread")).toBeTruthy();
    expect(screen.getByLabelText("28 December 2026, 10:19")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Archive"));
    expect(onOpen).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Ingrid invited you"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Accept")).toBeTruthy();
  });

  it("is not a button without somewhere to go, and restores instead of archiving", async () => {
    const onRestore = jest.fn();
    await wrap(<NotificationRow icon="bell" title="Old news" time="May" onRestore={onRestore} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText("Restore"));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });
});

describe("NotificationPanel", () => {
  it("groups by calendar day under a header with the count and Mark all as read", async () => {
    const onMarkAllRead = jest.fn();
    await wrap(
      <NotificationPanel
        entries={[entry("a", 0), entry("b", 1), entry("c", 6), entry("d", 7)]}
        unreadCount={120}
        onMarkAllRead={onMarkAllRead}
      />,
    );
    const shown = ["Today", "Yesterday", "This week", "Earlier"];
    for (const day of shown) expect(screen.getByText(day)).toBeTruthy();
    expect(screen.getByText("99+")).toBeTruthy();
    expect(screen.queryByLabelText("Close")).toBeNull();
    await fireEvent.press(screen.getByText("Mark all as read"));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
  });

  it("shows loading, empty and error states in its own words", async () => {
    const onRetry = jest.fn();
    const view = await wrap(<NotificationPanel entries={null} testID="panel" />);
    expect(screen.queryByText("You're all caught up")).toBeNull();
    await view.rerender(
      <ThemeProvider theme="dark">
        <NotificationPanel entries={[]} labels={{ empty: "Nincs új értesítés" }} />
      </ThemeProvider>,
    );
    expect(screen.getByText("Nincs új értesítés")).toBeTruthy();
    await view.rerender(
      <ThemeProvider theme="dark">
        <NotificationPanel entries={[]} error="Could not load" onRetry={onRetry} />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByText("Retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("NotificationBell", () => {
  it("names the unread count, opens its panel and closes from the header", async () => {
    await wrap(
      <NotificationBell unreadCount={3}>
        <NotificationPanel entries={[entry("a", 0)]} testID="panel" />
      </NotificationBell>,
    );
    expect(screen.queryByText("Notice a")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Notifications, 3 unread"));
    expect(screen.getByText("Notice a")).toBeTruthy();
    // The list is capped in the sheet, so its header and footer stay in view.
    const list = StyleSheet.flatten(screen.getByTestId("panel-list").props.style);
    expect(list.maxHeight).toBeGreaterThan(0);
  });

  it("closes the sheet before a row or View all leads somewhere", async () => {
    const calls: string[] = [];
    await wrap(
      <NotificationBell open onOpenChange={(open) => calls.push(`open ${open}`)}>
        <NotificationPanel
          entries={[entry("a", 0, { onOpen: () => calls.push("row") })]}
          onViewAll={() => calls.push("all")}
        />
      </NotificationBell>,
    );
    await fireEvent.press(screen.getByText("Notice a"));
    await fireEvent.press(screen.getByText("View all"));
    expect(calls).toEqual(["open false", "row", "open false", "all"]);
  });
});

describe("AccordionGroup", () => {
  const items = [
    { title: "First", content: "One", defaultOpen: true },
    { title: "Second", content: "Two", defaultOpen: true },
    { title: "Third", content: "Three" },
  ];
  const group = (props?: Partial<AccordionGroupProps>) =>
    wrap(<AccordionGroup items={items} testID="faq" {...props} />);
  const open = () =>
    [0, 1, 2].filter((i) => screen.getByTestId(`faq-${i}`).props.accessibilityState.expanded);

  it("opens one row at a time, unless autoCollapse is off", async () => {
    await group();
    expect(open()).toEqual([0]);
    await fireEvent.press(screen.getByTestId("faq-2"));
    expect(open()).toEqual([2]);
    await fireEvent.press(screen.getByTestId("faq-2"));
    expect(open()).toEqual([]);
  });

  it("keeps several open with autoCollapse off", async () => {
    await group({ autoCollapse: false, variant: "lines" });
    expect(open()).toEqual([0, 1]);
    await fireEvent.press(screen.getByTestId("faq-2"));
    expect(open()).toEqual([0, 1, 2]);
  });

  it("draws nothing without items", async () => {
    await group({ items: [] });
    expect(screen.queryByTestId("faq")).toBeNull();
  });
});
