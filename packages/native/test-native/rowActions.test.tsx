import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { type ReactNode, useState } from "react";
import { Accordion, Button, Nav, NavGroup, NavItem, Option, Text } from "../src";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

function Chat({ onRename }: { onRename: (name: string) => void }) {
  const [name, setName] = useState("Launch plan");
  return (
    <Nav>
      <NavItem
        label={name}
        onRename={(next) => {
          setName(next);
          onRename(next);
        }}
      />
    </Nav>
  );
}

const startRename = async (name: string) => {
  await fireEvent.press(screen.getByLabelText(`More actions for ${name}`));
  await fireEvent.press(screen.getByText("Rename"));
  return screen.getByLabelText(`Rename ${name}`);
};

describe("row menus and renaming", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("opens a row's own actions from its … button, without pressing the row", async () => {
    const onPress = jest.fn();
    const onDelete = jest.fn();
    await wrap(
      <Nav>
        <NavItem
          label="Launch plan"
          onPress={onPress}
          menu={<Option value="delete" label="Delete" onPress={onDelete} />}
        />
      </Nav>,
    );
    expect(screen.queryByText("Delete")).toBeNull();
    await fireEvent.press(screen.getByLabelText("More actions for Launch plan"));
    expect(screen.queryByText("Rename")).toBeNull();
    await fireEvent.press(screen.getByText("Delete"));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.queryByText("Delete")).toBeNull();
  });

  it("opens the menu on a long press too, unless the row has its own", async () => {
    const own = jest.fn();
    const menu = <Option value="delete" label="Delete" />;
    await wrap(
      <Nav>
        <NavItem label="One" menu={menu} />
        <NavItem label="Two" menu={menu} onLongPress={own} />
      </Nav>,
    );
    await fireEvent(screen.getByText("Two"), "longPress");
    expect(own).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Delete")).toBeNull();
    await fireEvent(screen.getByText("One"), "longPress");
    expect(screen.getByText("Delete")).toBeTruthy();
  });

  it("saves a new name once, trimmed, on done and the blur after it", async () => {
    const onRename = jest.fn();
    await wrap(<Chat onRename={onRename} />);
    const field = await startRename("Launch plan");
    await fireEvent.changeText(field, "  Launch day ");
    await fireEvent(field, "submitEditing");
    await fireEvent(field, "blur");
    expect(onRename.mock.calls).toEqual([["Launch day"]]);
    expect(screen.getByText("Launch day")).toBeTruthy();
    expect(screen.queryByLabelText("Rename Launch plan")).toBeNull();
  });

  it("saves when the reader taps away, and keeps the name when it was emptied", async () => {
    const onRename = jest.fn();
    await wrap(<Chat onRename={onRename} />);
    let field = await startRename("Launch plan");
    await fireEvent.changeText(field, "   ");
    await fireEvent(field, "blur");
    expect(onRename).not.toHaveBeenCalled();
    field = await startRename("Launch plan");
    await fireEvent.changeText(field, "Notes");
    await fireEvent(field, "blur");
    expect(onRename).toHaveBeenCalledWith("Notes");
  });

  it("keeps the name on Escape from a hardware keyboard", async () => {
    const onRename = jest.fn();
    await wrap(<Chat onRename={onRename} />);
    const field = await startRename("Launch plan");
    await fireEvent.changeText(field, "Notes");
    await fireEvent(field, "keyPress", { nativeEvent: { key: "Escape" } });
    expect(onRename).not.toHaveBeenCalled();
    expect(screen.getByText("Launch plan")).toBeTruthy();
  });

  it("lets the host open a row ready to name", async () => {
    const onRenamingChange = jest.fn();
    await wrap(
      <NavItem label="New chat" renaming onRename={() => {}} onRenamingChange={onRenamingChange} />,
    );
    await fireEvent(screen.getByLabelText("Rename New chat"), "submitEditing");
    expect(onRenamingChange).toHaveBeenCalledWith(false);
  });

  it("shows no actions on a disabled row or a tab", async () => {
    const menu = <Option value="delete" label="Delete" />;
    await wrap(
      <>
        <NavItem label="Off" menu={menu} disabled />
        <Nav direction="row">
          <NavItem label="Tab" menu={menu} />
        </Nav>
      </>,
    );
    expect(screen.queryByLabelText(/More actions/)).toBeNull();
  });

  it("gives a group a menu that does not fold it, and renames it in its header", async () => {
    const onRename = jest.fn();
    const onOpenChange = jest.fn();
    await wrap(
      <Nav actionLabels={{ menu: (row) => `${row}: továbbiak`, rename: "Átnevezés" }}>
        <NavGroup label="Website" defaultOpen onRename={onRename} onOpenChange={onOpenChange}>
          <NavItem label="Launch" />
        </NavGroup>
      </Nav>,
    );
    await fireEvent.press(screen.getByLabelText("Website: továbbiak"));
    await fireEvent.press(screen.getByText("Átnevezés"));
    const field = screen.getByLabelText("Rename Website");
    await fireEvent.press(field);
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.changeText(field, "Shop");
    await fireEvent(field, "submitEditing");
    expect(onRename).toHaveBeenCalledWith("Shop");
    expect(screen.getByText("Launch")).toBeTruthy();
    await act(async () => {
      jest.runOnlyPendingTimers();
    });
  });

  it("keeps an Accordion's action apart from its toggle", async () => {
    const onOpenChange = jest.fn();
    const onAction = jest.fn();
    await wrap(
      <Accordion
        title="Orders"
        onOpenChange={onOpenChange}
        action={<Button label="Edit" size="s" onPress={onAction} />}
      >
        <Text>Three</Text>
      </Accordion>,
    );
    await fireEvent.press(screen.getByText("Edit"));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Orders"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
