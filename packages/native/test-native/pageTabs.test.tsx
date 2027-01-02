import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Linking, StyleSheet } from "react-native";
import { PageTabs, type PageTabsProps, StyleScope, Text } from "../src";
import { ThemeProvider } from "../src/theme";

const TABS = [
  { href: "/project", label: "Overview" },
  { href: "/project/files", label: "Files", badge: 12 },
  { href: "/project/secret", label: "Secret", disabled: true },
];
const row = (props: Partial<PageTabsProps> = {}) => (
  <ThemeProvider theme="dark">
    <PageTabs aria-label="Project" tabs={TABS} value="/project" testID="tabs" {...props} />
  </ThemeProvider>
);
const selected = (name: string) =>
  screen.getByTestId(`tabs-${name}`).props.accessibilityState.selected;

describe("PageTabs", () => {
  it("selects the tapped tab at once, and the route when it moves", async () => {
    const go = jest.fn<(href: string) => void>();
    const props = { onSelect: (tab: { href: string }) => go(tab.href) };
    await render(row(props));
    expect(selected("/project")).toBe(true);
    await fireEvent.press(screen.getByTestId("tabs-/project/files"));
    expect(go).toHaveBeenCalledWith("/project/files");
    expect(selected("/project/files")).toBe(true);
    expect(screen.getByTestId("tabs").props["aria-busy"]).toBe(true);
    await screen.rerender(row({ ...props, value: "/project/files" }));
    expect(selected("/project/files")).toBe(true);
    expect(screen.getByTestId("tabs").props["aria-busy"]).toBe(false);
  });

  it("gives the selection back when the navigation ends without moving", async () => {
    const props = { onSelect: () => {} };
    await render(row(props));
    await fireEvent.press(screen.getByTestId("tabs-/project/files"));
    await screen.rerender(row({ ...props, pending: true }));
    expect(selected("/project/files")).toBe(true);
    await screen.rerender(row(props));
    expect(selected("/project")).toBe(true);
  });

  it("opens the address without onSelect, and leaves a disabled tab alone", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined as never);
    await render(row());
    await fireEvent.press(screen.getByTestId("tabs-/project/secret"));
    expect(open).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("tabs-/project/files"));
    expect(open).toHaveBeenCalledWith("/project/files");
    expect(screen.getByText("12")).toBeTruthy();
    open.mockRestore();
  });
});

describe("Text's letter spacing, capitals and line length", () => {
  const style = (name: string) => StyleSheet.flatten(screen.getByText(name).props.style);

  it("writes them as styles, sized by the text", async () => {
    await render(
      <ThemeProvider theme="dark">
        <Text letterSpacing="wide">Step</Text>
        <Text letterSpacing="0.1em" uppercase maxWidth="65ch">
          Length
        </Text>
        <StyleScope config={{ typography: { body: { m: { size: 20 } } } }}>
          <Text letterSpacing="widest">Scoped</Text>
        </StyleScope>
      </ThemeProvider>,
    );
    expect(style("Step").letterSpacing).toBeCloseTo(0.4);
    expect(style("Length")).toMatchObject({ letterSpacing: 1.6, textTransform: "uppercase" });
    expect(style("Length").maxWidth).toBeCloseTo(644.8);
    expect(style("Scoped")).toMatchObject({ fontSize: 20, letterSpacing: 2 });
  });
});
