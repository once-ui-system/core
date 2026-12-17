import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it, vi } from "vitest";
import { NotificationBell } from "../components/NotificationBell";
import { type NotificationEntry, NotificationPanel } from "../components/NotificationPanel";
import { NotificationRow } from "../components/NotificationRow";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

const entries: NotificationEntry[] = [
  {
    id: "1",
    date: now.toISOString(),
    icon: "payment",
    title: "Plan renewed",
    time: "4h",
    unread: true,
  },
  { id: "2", date: daysAgo(1), icon: "send", title: "Invited ana@example.com", time: "1d" },
  { id: "3", date: daysAgo(30), icon: "rocket", title: "Site published", time: "Nov 12" },
];

describe("NotificationRow", () => {
  it("opens from the whole row, and archives without opening", async () => {
    const onOpen = vi.fn();
    const onArchive = vi.fn();
    render(
      <NotificationRow
        icon="bell"
        title="Booking request"
        time="5 min"
        unread
        onOpen={onOpen}
        onArchive={onArchive}
      />,
      { wrapper: wrap },
    );
    expect(screen.getByRole("img", { name: "Unread" })).toBeInTheDocument();
    await userEvent.click(screen.getByText("Booking request"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("NotificationPanel", () => {
  it("groups by day under a header with the count and Mark all as read", async () => {
    const onMarkAllRead = vi.fn();
    render(
      <NotificationPanel
        entries={entries}
        unreadCount={1}
        onMarkAllRead={onMarkAllRead}
        viewAllHref="/notifications"
      />,
      { wrapper: wrap },
    );
    expect(screen.getByText("Notifications")).toBeInTheDocument();
    for (const day of ["Today", "Yesterday", "Earlier"]) {
      expect(screen.getByText(day)).toBeInTheDocument();
    }
    expect(screen.queryByText("This week")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(onMarkAllRead).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/notifications",
    );
  });

  it("shows loading, empty and error states", async () => {
    const onRetry = vi.fn();
    const { rerender, container } = render(<NotificationPanel entries={null} />, {
      wrapper: wrap,
    });
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    rerender(<NotificationPanel entries={[]} />);
    expect(screen.getByText("You're all caught up")).toBeInTheDocument();
    rerender(<NotificationPanel entries={null} error="Could not load" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("takes its own words", () => {
    render(
      <NotificationPanel
        entries={[]}
        labels={{ title: "Értesítések", empty: "Nincs új értesítés" }}
      />,
      { wrapper: wrap },
    );
    expect(screen.getByText("Értesítések")).toBeInTheDocument();
    expect(screen.getByText("Nincs új értesítés")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <NotificationPanel entries={entries} unreadCount={1} onMarkAllRead={() => {}} />,
      { wrapper: wrap },
    );
    await expectNoAxeViolations(container);
  });
});

describe("NotificationBell", () => {
  it("names the unread count and opens its panel", async () => {
    render(
      <NotificationBell unreadCount={4}>
        <NotificationPanel entries={entries} unreadCount={4} />
      </NotificationBell>,
      { wrapper: wrap },
    );
    const bell = screen.getByRole("button", { name: "Notifications, 4 unread" });
    await userEvent.click(bell);
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(screen.getByText("Plan renewed")).toBeInTheDocument();
  });

  it("opens a panel, not a listbox with no options", async () => {
    render(
      <NotificationBell unreadCount={1}>
        <NotificationPanel entries={entries} unreadCount={1} onMarkAllRead={() => {}} />
      </NotificationBell>,
      { wrapper: wrap },
    );
    const bell = screen.getByRole("button", { name: "Notifications, 1 unread" });
    expect(bell).toHaveAttribute("aria-haspopup", "dialog");
    await userEvent.click(bell);
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(screen.getByText("Plan renewed")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).toBeNull();
    await expectNoAxeViolations(document.body);
  });
});
