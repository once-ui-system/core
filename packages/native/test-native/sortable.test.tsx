import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Text } from "react-native";
import { arrayMove, Sortable, SortableHandle, SortableItem } from "../src/components/Sortable";
import { ThemeProvider } from "../src/theme";

type Handler = (e: unknown) => unknown;

function List({ handle, onReorder }: { handle?: boolean; onReorder: jest.Mock }) {
  const [rows, setRows] = useState(["starters", "mains", "desserts"]);
  return (
    <ThemeProvider theme="dark">
      <Sortable
        items={rows}
        handle={handle}
        label="Menu sections"
        testID="list"
        onReorder={(next, move) => {
          onReorder(next, move);
          setRows(next);
        }}
      >
        {rows.map((id) => (
          <SortableItem key={id} id={id} label={id} testID={`row-${id}`}>
            <Text>{id}</Text>
            {handle ? <SortableHandle /> : null}
          </SortableItem>
        ))}
      </Sortable>
    </ThemeProvider>
  );
}

const ROW = 40;

async function layout() {
  for (const [i, id] of ["starters", "mains", "desserts"].entries()) {
    await fireEvent(screen.getByTestId(`row-${id}`), "layout", {
      nativeEvent: { layout: { x: 0, y: i * (ROW + 8), width: 300, height: ROW } },
    });
  }
}

function gesture(dy: number) {
  return {
    nativeEvent: {
      pageX: 0,
      pageY: dy,
      locationX: 0,
      locationY: dy,
      touches: [{}],
      changedTouches: [{}],
    },
    touchHistory: {
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: 50,
      touchBank: [
        {
          touchActive: true,
          startPageX: 0,
          startPageY: 0,
          startTimeStamp: 0,
          currentPageX: 0,
          currentPageY: dy,
          currentTimeStamp: 50,
          previousPageX: 0,
          previousPageY: 0,
          previousTimeStamp: 0,
        },
      ],
    },
  };
}

async function dragList(dy: number) {
  const list = screen.getByTestId("list");
  const call = (name: string, e: unknown) => act(() => void (list.props[name] as Handler)(e));
  await call("onResponderGrant", gesture(0));
  await call("onResponderMove", gesture(dy));
  await call("onResponderRelease", gesture(dy));
}

describe("Sortable", () => {
  it("moves an entry with arrayMove", () => {
    expect(arrayMove(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(arrayMove(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
  });

  it("drags a held row two places down", async () => {
    const onReorder = jest.fn();
    await render(<List onReorder={onReorder} />);
    await layout();
    await fireEvent(screen.getByTestId("row-starters-press"), "longPress");
    await dragList(2 * (ROW + 8) + 4);
    expect(onReorder).toHaveBeenCalledWith(["mains", "desserts", "starters"], {
      id: "starters",
      from: 0,
      to: 2,
    });
  });

  it("lifts from the handle at once and drops one place up", async () => {
    const onReorder = jest.fn();
    await render(<List handle onReorder={onReorder} />);
    await layout();
    const grips = screen.getAllByLabelText(/^Reorder /);
    await fireEvent(grips[2], "pressIn");
    await dragList(-(ROW + 8));
    expect(onReorder).toHaveBeenCalledWith(["starters", "desserts", "mains"], {
      id: "desserts",
      from: 2,
      to: 1,
    });
  });

  it("moves rows with screen reader actions", async () => {
    const onReorder = jest.fn();
    await render(<List onReorder={onReorder} />);
    await fireEvent(screen.getByTestId("row-mains"), "accessibilityAction", {
      nativeEvent: { actionName: "moveBack" },
    });
    expect(onReorder).toHaveBeenLastCalledWith(["mains", "starters", "desserts"], {
      id: "mains",
      from: 1,
      to: 0,
    });
    const first = screen.getByTestId("row-mains");
    expect(first.props.accessibilityActions.map((a: { name: string }) => a.name)).toEqual([
      "moveForward",
    ]);
  });
});
