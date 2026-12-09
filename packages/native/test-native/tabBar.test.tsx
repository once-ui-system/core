import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { TabBar, TabBarItem, TabBarMore } from "../src/components/TabBar";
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
});
