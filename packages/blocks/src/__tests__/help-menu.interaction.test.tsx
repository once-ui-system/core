import { LayoutProvider, ThemeProvider } from "@once-ui-system/core";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { HelpMenu } from "../index.js";

const wrap = (node: ReactNode) => (
  <LayoutProvider>
    <ThemeProvider>{node}</ThemeProvider>
  </LayoutProvider>
);

describe("HelpMenu", () => {
  it("is one named button whose menu holds the labelled rows", async () => {
    const onFeedback = vi.fn();
    const onChangelog = vi.fn();
    render(wrap(<HelpMenu onFeedback={onFeedback} onChangelog={onChangelog} docs="/docs" />));
    const trigger = screen.getByRole("button", { name: "Help" });
    fireEvent.click(trigger);
    fireEvent.click(await screen.findByText("Send feedback"));
    expect(onFeedback).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    fireEvent.click(await screen.findByText("What's new"));
    expect(onChangelog).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    expect((await screen.findByText("Docs")).closest("a")?.getAttribute("href")).toBe("/docs");
  });

  it("names the news in the button while there is some", () => {
    render(wrap(<HelpMenu onChangelog={() => {}} unread />));
    expect(screen.getByRole("button", { name: "Help (What's new)" })).toBeTruthy();
  });

  it("leaves out rows it has nothing for, and draws nothing with none", () => {
    const { container } = render(wrap(<HelpMenu />));
    expect(container.querySelector("button")).toBeNull();
  });

  it("sets its least width on the panel, not on the rows inside its border", async () => {
    render(wrap(<HelpMenu onFeedback={() => {}} />));
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    const rows = (await screen.findByText("Send feedback")).closest<HTMLElement>(".padding-4");
    expect(rows?.style.minWidth).toBe("");
    expect(rows?.parentElement?.closest<HTMLElement>('[style*="min-width: 14rem"]')).toBeTruthy();
  });
});
