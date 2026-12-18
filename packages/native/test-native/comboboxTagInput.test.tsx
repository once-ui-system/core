import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Combobox } from "../src/components/Combobox";
import { TagInput } from "../src/components/TagInput";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);
const CITIES = [
  { value: "budapest", label: "Budapest" },
  { value: "bergen", label: "Bergen" },
  { value: "oslo", label: "Oslo" },
];

describe("Combobox", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("filters as you type and fills the field with a pick", async () => {
    const onValueChange = jest.fn();
    const onOptionSelect = jest.fn();
    await wrap(
      <Combobox
        label="City"
        options={CITIES}
        onValueChange={onValueChange}
        onOptionSelect={onOptionSelect}
      />,
    );
    const field = screen.getByLabelText("City");
    await fireEvent(field, "focus");
    expect(screen.getByText("Oslo")).toBeTruthy();
    await fireEvent.changeText(field, "be");
    expect(screen.getByText("Bergen")).toBeTruthy();
    expect(screen.queryByText("Oslo")).toBeNull();
    await fireEvent.press(screen.getByText("Bergen"));
    expect(onOptionSelect).toHaveBeenCalledWith(CITIES[1]);
    expect(onValueChange).toHaveBeenLastCalledWith("Bergen");
    expect(screen.queryByTestId("combobox-list")).toBeNull();
  });

  it("keeps free text, shows the empty state, and closes after blur", async () => {
    await wrap(<Combobox label="City" options={CITIES} emptyState="No city like that" />);
    const field = screen.getByLabelText("City");
    await fireEvent(field, "focus");
    await fireEvent.changeText(field, "Tromsø");
    expect(screen.getByText("No city like that")).toBeTruthy();
    expect(field.props.value).toBe("Tromsø");
    await fireEvent(field, "blur");
    await act(() => jest.advanceTimersByTime(200));
    expect(screen.queryByTestId("combobox-list")).toBeNull();
  });
});

describe("TagInput", () => {
  it("adds on return and comma, removes with the button and backspace", async () => {
    const onValueChange = jest.fn();
    await wrap(<TagInput label="Tags" defaultValue={["vegan"]} onValueChange={onValueChange} />);
    const field = screen.getByLabelText("Tags");
    await fireEvent.changeText(field, "spicy");
    await fireEvent(field, "submitEditing");
    expect(onValueChange).toHaveBeenLastCalledWith(["vegan", "spicy"]);
    await fireEvent.changeText(field, "nuts,");
    expect(onValueChange).toHaveBeenLastCalledWith(["vegan", "spicy", "nuts"]);
    await fireEvent.press(screen.getByLabelText("Remove tag vegan"));
    expect(onValueChange).toHaveBeenLastCalledWith(["spicy", "nuts"]);
    await fireEvent(field, "keyPress", { nativeEvent: { key: "Backspace" } });
    expect(onValueChange).toHaveBeenLastCalledWith(["spicy"]);
  });
});
