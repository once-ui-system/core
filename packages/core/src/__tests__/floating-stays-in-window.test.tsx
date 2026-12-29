import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard } from "../components/HoverCard";
import { LayoutProvider } from "../contexts/LayoutProvider";
import type { Placement } from "../types";

/**
 * jsdom lays nothing out, so the window, the trigger and the card get a size
 * here and the test reads where the card is put. How text wraps is checked in
 * a browser: apps/dev /tooltip-long-text-proof.
 */
const CARD = { width: 300, height: 100 };
const TRIGGER = 40;
let room = { width: 1440, height: 900 };
let at = { x: 0, y: 0 };

const rect = (x: number, y: number, width: number, height: number) =>
  ({ x, y, left: x, top: y, width, height, right: x + width, bottom: y + height }) as DOMRect;

const isCard = (element: Element) => element.parentElement === document.body && !!element.id;
const isTrigger = (element: Element) =>
  element.tagName !== "HTML" && element.tagName !== "BODY" && !!element.querySelector("button");

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (isCard(this)) {
      const { left, top } = (this as HTMLElement).style;
      return rect(
        Number.parseFloat(left) || 0,
        Number.parseFloat(top) || 0,
        CARD.width,
        CARD.height,
      );
    }
    if (isTrigger(this)) return rect(at.x, at.y, TRIGGER, TRIGGER);
    return rect(0, 0, room.width, room.height);
  });
  const size = (key: "width" | "height") =>
    function (this: Element) {
      if (isCard(this)) return CARD[key];
      return isTrigger(this) ? TRIGGER : room[key];
    };
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(size("width"));
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(size("height"));
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(size("width"));
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(size("height"));
});
afterEach(() => vi.restoreAllMocks());

const open = async (placement: Placement) => {
  render(
    <LayoutProvider>
      <HoverCard placement={placement} trigger={<button type="button">Info</button>}>
        <p>Shared lines, such as plans and seats, are split by usage.</p>
      </HoverCard>
    </LayoutProvider>,
  );
  fireEvent.mouseEnter(screen.getByRole("button").parentElement as HTMLElement);
  await act(() => new Promise((resolve) => setTimeout(resolve, 120)));
  const card = [...document.body.children].find(isCard) as HTMLElement;
  return { left: Number.parseFloat(card.style.left), top: Number.parseFloat(card.style.top) };
};

const EDGES = ["start", "middle", "end"] as const;
const spot = (edge: (typeof EDGES)[number], length: number) =>
  edge === "start" ? 0 : edge === "end" ? length - TRIGGER : (length - TRIGGER) / 2;

describe.each([
  ["desktop", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
])("a hover card on a %s", (_, window) => {
  it.each(
    (["top", "bottom", "left", "right"] as const).flatMap((placement) =>
      EDGES.flatMap((x) => EDGES.map((y) => [placement, x, y] as const)),
    ),
  )("asked for %s stays in the window with its trigger at %s, %s", async (placement, x, y) => {
    room = window;
    at = { x: spot(x, window.width), y: spot(y, window.height) };
    const { left, top } = await open(placement);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(left + CARD.width).toBeLessThanOrEqual(window.width);
    expect(top + CARD.height).toBeLessThanOrEqual(window.height);
  });
});

it("keeps the side it was asked for when there is room", async () => {
  room = { width: 1440, height: 900 };
  at = { x: 700, y: 400 };
  expect((await open("left")).left).toBe(400);
});
