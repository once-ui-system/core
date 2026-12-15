import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { IconButton } from "../src/components/IconButton";
import { WorkspaceSwitcher } from "../src/components/WorkspaceSwitcher";
import { ThemeProvider } from "../src/theme";

const ITEMS = [
  { value: "a", label: "Morning Coffee", group: "venues" },
  { value: "b", label: "Fjell Vans", group: "venues", keywords: ["vans"] },
  { value: "c", label: "Halden & Co", group: "clients" },
];
const GROUPS = [
  { id: "venues", label: "Venues" },
  { id: "clients", label: "Clients" },
];

describe("WorkspaceSwitcher", () => {
  it("opens a sheet with the current item pinned and groups counted, and picks", async () => {
    const onValueChange = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <WorkspaceSwitcher
          items={ITEMS}
          groups={GROUPS}
          defaultValue="a"
          onValueChange={onValueChange}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByTestId("workspace-switcher-trigger"));
    expect(screen.getByText("Current · 1")).toBeTruthy();
    expect(screen.getByText("Venues · 1")).toBeTruthy();
    expect(screen.getByText("Clients · 1")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("workspace-c"));
    expect(onValueChange).toHaveBeenCalledWith("c");
  });

  it("searches names and keywords once the list is long, and creates", async () => {
    const onCreate = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <WorkspaceSwitcher items={ITEMS} searchAbove={2} defaultOpen onCreate={onCreate} />
      </ThemeProvider>,
    );
    await fireEvent.changeText(screen.getByLabelText("Search"), "vans");
    expect(screen.getByText("Fjell Vans")).toBeTruthy();
    expect(screen.queryByText("Halden & Co")).toBeNull();
    await fireEvent.changeText(screen.getByLabelText("Search"), "zzz");
    expect(screen.getByText("No matches")).toBeTruthy();
    await fireEvent.press(screen.getByText("New workspace"));
    expect(onCreate).toHaveBeenCalled();
  });

  it("opens from a custom trigger", async () => {
    await render(
      <ThemeProvider theme="dark">
        <WorkspaceSwitcher
          items={ITEMS}
          defaultValue="a"
          trigger={<IconButton icon="chevronDown" aria-label="Switch" />}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByLabelText("Switch"));
    expect(screen.getByText("Current · 1")).toBeTruthy();
  });
});
