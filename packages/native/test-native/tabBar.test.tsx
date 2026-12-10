import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Button } from "../src/components/Button";
import { TabBar, TabBarItem, TabBarMore } from "../src/components/TabBar";
import { ToastProvider, useToast } from "../src/components/Toast";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

describe("TabBar", () => {
  it("marks the selected tab and presses the others", async () => {
    const onPress = jest.fn();
    await wrap(
      <TabBar aria-label="Main">
        <TabBarItem icon="home" label="Today" selected />
        <TabBarItem icon="chat" label="Messages" badge={12} onPress={onPress} />
      </TabBar>,
    );
    expect(screen.getByRole("tab", { name: "Today" }).props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(screen.getByText("9+", { includeHiddenElements: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole("tab", { name: "Messages, 12 unread" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("opens More as a sheet of places and closes it on a tap", async () => {
    const onSettings = jest.fn();
    await wrap(
      <TabBar aria-label="Main">
        <TabBarItem icon="home" label="Today" />
        <TabBarMore
          places={[
            { icon: "settings", label: "Settings", onPress: onSettings, selected: true },
            { icon: "person", label: "Team" },
          ]}
        />
      </TabBar>,
    );
    const more = screen.getByRole("tab", { name: "More" });
    expect(more.props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(more);
    await fireEvent.press(await screen.findByText("Settings"));
    expect(onSettings).toHaveBeenCalledTimes(1);
  });

  it("lifts toasts above itself under a ToastProvider", async () => {
    function Screen() {
      const { addToast } = useToast();
      return (
        <Button
          label="Save"
          onPress={() => addToast({ tone: "success", message: "Saved", testID: "saved" })}
        />
      );
    }
    await wrap(
      <ToastProvider>
        <Screen />
        <TabBar aria-label="Main">
          <TabBarItem icon="home" label="Today" selected />
        </TabBar>
      </ToastProvider>,
    );
    await fireEvent(screen.getByLabelText("Main"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 90 } },
    });
    await fireEvent.press(screen.getByText("Save"));
    let node = (await screen.findByTestId("saved")) as unknown as {
      parent: { props: { style?: unknown } } | null;
    };
    let bottom: unknown;
    while (node.parent && bottom === undefined) {
      node = node.parent as typeof node;
      const style = Object.assign(
        {},
        ...[(node as unknown as { props: { style?: unknown } }).props.style]
          .flat(Infinity)
          .filter(Boolean),
      );
      if (style.position === "absolute") bottom = style.bottom;
    }
    expect(bottom).toBeGreaterThan(90);
  });
});
