import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Option } from "../components/Option";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { DropdownPanel } from "../internal/DropdownPanel";

/**
 * A menu's hover is one highlight that slides to the row under the pointer
 * (internal/HoverIndicator), not a fill that fades in on each row.
 */
describe("menu hover indicator", () => {
  const setup = () => {
    const view = render(
      <LayoutProvider>
        <DropdownPanel>
          <Option value="a" label="Alpha" />
          <Option value="b" label="Bravo" danger />
          <Option value="c" label="Charlie" disabled />
        </DropdownPanel>
      </LayoutProvider>,
    );
    const list = view.container.querySelector("[data-hover-slide]") as HTMLElement;
    const indicator = list.querySelector(":scope > span[aria-hidden]") as HTMLElement;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-hover-option]"));
    return { list, indicator, rows };
  };

  it("marks enabled rows and skips disabled ones", () => {
    const { rows, indicator } = setup();
    expect(indicator).not.toBeNull();
    expect(rows).toHaveLength(2);
    expect(indicator.hasAttribute("data-visible")).toBe(false);
  });

  it("shows under the hovered row, turns red on a danger row and hides on leave", () => {
    const { list, rows, indicator } = setup();
    fireEvent.pointerMove(rows[0], { clientX: 10, clientY: 10 });
    expect(indicator.hasAttribute("data-visible")).toBe(true);
    expect(indicator.hasAttribute("data-danger")).toBe(false);
    fireEvent.pointerMove(rows[1], { clientX: 10, clientY: 40 });
    expect(indicator.hasAttribute("data-danger")).toBe(true);
    fireEvent.pointerLeave(list);
    expect(indicator.hasAttribute("data-visible")).toBe(false);
  });

  it("stays hidden for touch", () => {
    const { rows, indicator } = setup();
    fireEvent.pointerMove(rows[0], { pointerType: "touch" });
    expect(indicator.hasAttribute("data-visible")).toBe(false);
  });

  it("ignores a list that moves under a resting mouse", () => {
    const { rows, indicator } = setup();
    fireEvent.pointerOver(rows[0]);
    expect(indicator.hasAttribute("data-visible")).toBe(false);
    fireEvent.pointerMove(rows[0], { clientX: 10, clientY: 10 });
    fireEvent.keyDown(document.body, { key: "ArrowDown" });
    // The browser's own move after a scroll: same place, another row.
    fireEvent.pointerMove(rows[1], { clientX: 10, clientY: 10 });
    expect(indicator.hasAttribute("data-visible")).toBe(false);
  });
});
