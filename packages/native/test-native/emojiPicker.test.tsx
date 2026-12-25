import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button, EmojiPicker, type EmojiPickerProps } from "../src";
import { ThemeProvider } from "../src/theme";

function Picker(props: Partial<EmojiPickerProps>) {
  return (
    <ThemeProvider theme="dark">
      <EmojiPicker onSelect={() => {}} {...props} />
    </ThemeProvider>
  );
}

const trigger = <Button label="Choose" />;

describe("EmojiPicker", () => {
  it("shows a tab's emoji by name, and hands over the one pressed", async () => {
    const onSelect = jest.fn();
    await render(<Picker onSelect={onSelect} />);
    await fireEvent.press(screen.getByLabelText("grinning face"));
    expect(onSelect).toHaveBeenCalledWith("😀");
    expect(screen.queryByText("🐵")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Animals"));
    expect(screen.getByText("🐵")).toBeTruthy();
    expect(screen.queryByText("😀")).toBeNull();
  });

  it("searches every tab by name, short name and tag, and hides the tabs", async () => {
    await render(<Picker />);
    const search = screen.getByLabelText("Search emojis");
    await fireEvent.changeText(search, "Pizza");
    expect(screen.getByText("🍕")).toBeTruthy();
    expect(screen.queryByLabelText("Animals")).toBeNull();
    // A tag, not part of any emoji's name.
    await fireEvent.changeText(search, "haha");
    expect(screen.getByText("😃")).toBeTruthy();
    await fireEvent.changeText(search, "zzzz");
    expect(screen.getByText("No results found")).toBeTruthy();
  });

  it("opens in a sheet from its trigger and closes after a pick", async () => {
    const onSelect = jest.fn();
    const onOpenChange = jest.fn();
    await render(<Picker trigger={trigger} onSelect={onSelect} onOpenChange={onOpenChange} />);
    expect(screen.queryByLabelText("Search emojis")).toBeNull();
    await fireEvent.press(screen.getByText("Choose"));
    await fireEvent.press(screen.getByLabelText("grinning face"));
    expect(onSelect).toHaveBeenCalledWith("😀");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("stays open with closeAfterClick off, and takes other words", async () => {
    const onOpenChange = jest.fn();
    await render(
      <Picker
        trigger={trigger}
        defaultOpen
        closeAfterClick={false}
        onOpenChange={onOpenChange}
        labels={{ search: "Keresés" }}
      />,
    );
    expect(screen.getByLabelText("Keresés")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("grinning face"));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
