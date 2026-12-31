import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { type ReactNode, useState } from "react";
import { Dialog } from "../src/components/Dialog";
import { Drawer } from "../src/components/Drawer";
import { settleOpen } from "../src/components/sheetMotion";
import { Text } from "../src/components/Text";
import { ThemeProvider } from "../src/theme";

type Handler = (event: unknown) => unknown;
type Target = { props: Record<string, unknown> };

/**
 * A one-finger drag, sideways or `down`, as the responder system reports it (PanResponder
 * reads `touchHistory`). The handlers are called directly: the test renderer
 * skips a view whose `onStartShouldSetResponder` says no, which an open
 * panel does, since it only claims a drag once it moves.
 */
async function drag(view: Target, from: number, to: number[], step = 50, down = false) {
  let time = 0;
  let previous = from;
  const event = (x: number) => {
    time += step;
    const touch = {
      touchActive: true,
      startPageX: down ? 200 : from,
      startPageY: down ? from : 300,
      startTimeStamp: 0,
      currentPageX: down ? 200 : x,
      currentPageY: down ? x : 300,
      currentTimeStamp: time,
      previousPageX: down ? 200 : previous,
      previousPageY: down ? previous : 300,
      previousTimeStamp: time - step,
    };
    previous = x;
    return {
      nativeEvent: { locationX: x, pageX: x, touches: [{}], changedTouches: [{}] },
      touchHistory: {
        numberActiveTouches: 1,
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: time,
        touchBank: [touch],
      },
    };
  };
  const call = (name: string, e: unknown) => act(() => void (view.props[name] as Handler)(e));
  await call("onStartShouldSetResponderCapture", event(from));
  await call("onResponderGrant", event(from));
  for (const x of to) await call("onResponderMove", event(x));
  await call("onResponderRelease", event(to[to.length - 1] ?? from));
}

function Screen({ onChange }: { onChange: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      side="left"
      swipeFromEdge
      open={open}
      onOpenChange={(next) => {
        onChange(next);
        setOpen(next);
      }}
      testID="menu"
      title="Menu"
    >
      <Text>Places</Text>
    </Drawer>
  );
}

describe("Drawer swipes", () => {
  it("settles by a flick's direction, else by how far in it is", () => {
    expect(settleOpen(0.2, 0.8)).toBe(true);
    expect(settleOpen(0.9, -0.8)).toBe(false);
    expect(settleOpen(0.6, 0)).toBe(true);
    expect(settleOpen(0.4, 0.1)).toBe(false);
  });

  it("opens with a swipe from the edge, and closes with a drag back", async () => {
    const onChange = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <Screen onChange={onChange} />
      </ThemeProvider>,
    );
    // A short, slow pull settles shut and asks for nothing.
    await drag(screen.getByTestId("menu-edge"), 2, [40, 60, 80], 100);
    expect(onChange).not.toHaveBeenCalled();
    // Most of the way in opens it.
    await drag(screen.getByTestId("menu-edge"), 2, [120, 240, 360]);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByTestId("menu-edge")).toBeNull();
    expect(screen.getByText("Places")).toBeTruthy();
    // Dragged back towards the edge, the open panel closes.
    await drag(screen.getByTestId("menu"), 400, [300, 150, 20]);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("keeps onClose working on its own, without swipes", async () => {
    const onClose = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <Drawer open onClose={onClose} title="Filters" testID="filters">
          <Text>Body</Text>
        </Drawer>
      </ThemeProvider>,
    );
    expect(screen.queryByTestId("filters-edge")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Bottom sheets", () => {
  const show = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);
  const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 400 } } };

  it("closes a dialog pulled down by its top, not one nudged", async () => {
    const onClose = jest.fn();
    await show(
      <Dialog open onClose={onClose} title="Sort by" testID="sort">
        <Text>Newest</Text>
      </Dialog>,
    );
    await fireEvent(screen.getByTestId("sort"), "layout", layout);
    await drag(screen.getByTestId("sort-grab"), 500, [520, 540, 560], 200, true);
    expect(onClose).not.toHaveBeenCalled();
    await drag(screen.getByTestId("sort-grab"), 500, [600, 700, 800], 200, true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("leaves a dialog that must be answered, and a centred one, in place", async () => {
    await show(
      <>
        <Dialog open onClose={() => {}} showClose={false} closeOnClickaway={false} testID="ask" />
        <Dialog open onClose={() => {}} variant="center" testID="card" />
      </>,
    );
    expect(screen.getByTestId("ask-grab").props.onResponderMove).toBeUndefined();
    expect(screen.getByTestId("card-grab").props.onResponderMove).toBeUndefined();
  });

  it("pulls a bottom drawer down, unless swipeToClose is off", async () => {
    const onClose = jest.fn();
    const view = await show(
      <Drawer open side="bottom" onClose={onClose} title="Filters" testID="f" />,
    );
    await drag(screen.getByTestId("f-grab"), 100, [900, 1700, 2500], 50, true);
    expect(onClose).toHaveBeenCalledTimes(1);
    await view.rerender(
      <ThemeProvider theme="dark">
        <Drawer open side="bottom" swipeToClose={false} onClose={onClose} title="F" testID="f" />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId("f-grab")).toBeNull();
  });
});
