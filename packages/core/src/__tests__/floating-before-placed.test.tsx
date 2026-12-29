import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../components/Button.js";
import { Dropdown } from "../components/Dropdown.js";
import { HoverCard } from "../components/HoverCard.js";
import { Option } from "../components/Option.js";
import { LayoutProvider } from "../contexts/LayoutProvider.js";
import { floatingPosition } from "../internal/useFloating.js";

/**
 * A panel waiting to be placed is hidden but still laid out. Hanging from a
 * `top`, it reached below a page that fits its window, and the page's own
 * scrollbar flashed for a frame each time a dropdown opened.
 */
describe("a floating panel before it is placed", () => {
  it("grows upwards from the bottom edge, so it adds nothing to scroll to", () => {
    const style = floatingPosition({ x: 0, y: 0, strategy: "absolute", isPositioned: false });
    expect(style).toEqual({ position: "absolute", bottom: 0, left: 0, visibility: "hidden" });
  });

  it("sits at its coordinates once placed, with no bottom left behind", () => {
    const style = floatingPosition({ x: 12, y: 40, strategy: "absolute", isPositioned: true });
    expect(style).toEqual({ position: "absolute", top: 40, left: 12, visibility: "visible" });
  });

  it("is over before Dropdown's panel first shows, on every open", async () => {
    render(
      <LayoutProvider>
        <Dropdown trigger={<Button>Sort</Button>}>
          <Option value="a" label="Newest" />
        </Dropdown>
      </LayoutProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Sort" });
    // The inline style of each panel the moment it is added.
    const added: string[] = [];
    const observer = new MutationObserver((records) => {
      if (!records.some((record) => record.addedNodes.length)) return;
      const panel = document.querySelector<HTMLElement>('[data-role="dropdown-portal"]');
      if (panel) added.push(`${panel.style.visibility}, bottom "${panel.style.bottom}"`);
    });
    observer.observe(document.body, { childList: true });
    const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 60)));
    await userEvent.click(trigger);
    await settle();
    await userEvent.click(trigger);
    await settle();
    await userEvent.click(trigger);
    await settle();
    observer.disconnect();
    expect(added).toEqual(['visible, bottom ""', 'visible, bottom ""']);
  });

  it("lifts a waiting hover card by its height, as its slide starts below the edge", async () => {
    render(
      <LayoutProvider>
        <HoverCard trigger={<Button>More</Button>}>
          <span data-testid="card">Details</span>
        </HoverCard>
      </LayoutProvider>,
    );
    // The inline style of the card at each change, from the moment it is added.
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      const card = screen.queryByTestId("card")?.parentElement;
      if (!card) return;
      const now = `${card.style.visibility}, translate "${card.style.translate}"`;
      if (seen.at(-1) !== now) seen.push(now);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    await userEvent.hover(screen.getByRole("button", { name: "More" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 120)));
    observer.disconnect();
    expect(seen).toEqual(['hidden, translate "0 -100%"', 'visible, translate ""']);
  });
});
