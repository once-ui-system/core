import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { FlatList, StyleSheet, Text } from "react-native";
import { Fade, InfiniteScroll, type InfiniteScrollProps } from "../src";
import { ThemeProvider } from "../src/theme";

type Load = () => Promise<boolean>;

function deferred() {
  let resolve: (more: boolean) => void = () => {};
  let reject: (error: Error) => void = () => {};
  const promise = new Promise<boolean>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

function List({
  loadMore,
  start = ["a", "b"],
  ...props
}: { loadMore: Load; start?: string[] } & Partial<InfiniteScrollProps<string>>) {
  const [items] = useState(start);
  return (
    <ThemeProvider theme="dark">
      <InfiniteScroll
        testID="list"
        items={items}
        renderItem={(item, index) => <Text>{`${index}:${item}`}</Text>}
        loadMore={loadMore}
        {...props}
      />
    </ThemeProvider>
  );
}

const reachEnd = () => fireEvent(screen.getByTestId("list"), "endReached");

afterEach(() => {
  jest.restoreAllMocks();
});

describe("InfiniteScroll", () => {
  it("renders the items with their index and loads nothing by itself", async () => {
    const loadMore = jest.fn<Load>().mockResolvedValue(true);
    await render(<List loadMore={loadMore} />);
    expect(screen.getByText("0:a")).toBeTruthy();
    expect(screen.getByText("1:b")).toBeTruthy();
    expect(screen.queryByLabelText("Loading more")).toBeNull();
    expect(loadMore).not.toHaveBeenCalled();
  });

  it("loads once at the end, however often the end is reported", async () => {
    const page = deferred();
    const loadMore = jest.fn<Load>().mockReturnValue(page.promise);
    await render(<List loadMore={loadMore} />);
    await reachEnd();
    await reachEnd();
    expect(loadMore).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Loading more")).toBeTruthy();
    await act(async () => page.resolve(true));
    expect(screen.queryByLabelText("Loading more")).toBeNull();
    await reachEnd();
    expect(loadMore).toHaveBeenCalledTimes(2);
  });

  it("stops once loadMore says there is nothing left", async () => {
    const loadMore = jest.fn<Load>().mockResolvedValue(false);
    await render(<List loadMore={loadMore} />);
    await reachEnd();
    await reachEnd();
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it("offers a retry when a page fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const loadMore = jest
      .fn<Load>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(false);
    await render(<List loadMore={loadMore} labels={{ retry: "Újra" }} />);
    await reachEnd();
    expect(screen.getByText("Couldn't load more")).toBeTruthy();
    await reachEnd();
    expect(loadMore).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText("Újra"));
    expect(loadMore).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("Couldn't load more")).toBeNull();
  });

  it("waits while a fetch of the app's own is in flight", async () => {
    const loadMore = jest.fn<Load>().mockResolvedValue(true);
    await render(<List loadMore={loadMore} loading />);
    expect(screen.getByLabelText("Loading more")).toBeTruthy();
    await reachEnd();
    expect(loadMore).not.toHaveBeenCalled();
  });

  it("asks for the first page of an empty list, then shows the empty state", async () => {
    const page = deferred();
    const loadMore = jest.fn<Load>().mockReturnValue(page.promise);
    await render(
      <List loadMore={loadMore} start={[]} ListEmptyComponent={<Text>No bookings</Text>} />,
    );
    expect(loadMore).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("No bookings")).toBeNull();
    await act(async () => page.resolve(false));
    expect(screen.getByText("No bookings")).toBeTruthy();
  });

  it("starts over after a refresh and ignores the page it interrupted", async () => {
    const first = deferred();
    const loadMore = jest.fn<Load>().mockReturnValueOnce(first.promise).mockResolvedValue(true);
    const onRefresh = jest.fn();
    await render(<List loadMore={loadMore} onRefresh={onRefresh} />);
    await reachEnd();
    const control = screen.getByTestId("list").props.refreshControl;
    await act(async () => control.props.onRefresh());
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await act(async () => first.resolve(false));
    await reachEnd();
    expect(loadMore).toHaveBeenCalledTimes(2);
  });

  it("turns the threshold in points into FlatList's share of the view", async () => {
    await render(<List loadMore={async () => true} threshold={300} />);
    await fireEvent(screen.getByTestId("list"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
    });
    expect(screen.getByTestId("list").props.onEndReachedThreshold).toBe(0.5);
  });

  it("hands its ref the FlatList", async () => {
    const ref: { current: FlatList<string> | null } = { current: null };
    await render(
      <ThemeProvider theme="dark">
        <InfiniteScroll
          ref={ref}
          items={["a"]}
          renderItem={(item) => <Text>{item}</Text>}
          loadMore={async () => true}
        />
      </ThemeProvider>,
    );
    expect(ref.current).toBeInstanceOf(FlatList);
  });
});

/** Every element of the rendered tree of one host type. */
function hosts(node: unknown, type: string, found: Record<string, unknown>[] = []) {
  if (Array.isArray(node)) for (const child of node) hosts(child, type, found);
  else if (node && typeof node === "object") {
    const el = node as { type: string; props: Record<string, unknown>; children?: unknown };
    if (el.type === type) found.push(el.props);
    hosts(el.children, type, found);
  }
  return found;
}

describe("Fade", () => {
  const show = (ui: React.ReactElement) => render(<ThemeProvider theme="dark">{ui}</ThemeProvider>);

  it("keeps its children on top of a gradient that takes no touches", async () => {
    await show(
      <Fade testID="fade" height={96}>
        Past bookings
      </Fade>,
    );
    expect(screen.getByText("Past bookings")).toBeTruthy();
    const fade = screen.getByTestId("fade");
    expect(StyleSheet.flatten(fade.props.style).pointerEvents ?? fade.props.pointerEvents).toBe(
      "box-none",
    );
    expect(hosts(screen.toJSON(), "RNSVGLinearGradient")).toHaveLength(1);
  });

  it("points the gradient where it fades to", async () => {
    await show(<Fade to="left" height={40} />);
    const [gradient] = hosts(screen.toJSON(), "RNSVGLinearGradient");
    expect([gradient.x1, gradient.x2]).toEqual(["1", "0"]);
  });

  it("adds the dot screen only when asked", async () => {
    await show(<Fade height={40} />);
    expect(hosts(screen.toJSON(), "RNSVGPattern")).toHaveLength(0);
    await show(<Fade height={40} pattern={{ display: true }} />);
    expect(hosts(screen.toJSON(), "RNSVGPattern")).toHaveLength(1);
  });

  it("renders nothing when hidden", async () => {
    await show(<Fade testID="fade" hide />);
    expect(screen.queryByTestId("fade")).toBeNull();
  });
});
