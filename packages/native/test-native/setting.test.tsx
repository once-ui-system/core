import { describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { type ReactNode, useState } from "react";
import { Select } from "../src/components/Select";
import { Setting } from "../src/components/Setting";
import { Slider } from "../src/components/Slider";
import { Switch } from "../src/components/Switch";
import { Text } from "../src/components/Text";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

function Toggle() {
  const [on, setOn] = useState(false);
  return (
    <Setting variant="pill" label="Push notifications" info="When your order is ready">
      <Switch checked={on} onCheckedChange={setOn} testID="push" />
    </Setting>
  );
}

describe("Setting", () => {
  it("names the control it holds after its label", async () => {
    await wrap(<Toggle />);
    expect(screen.getByRole("switch", { name: "Push notifications" })).toBeTruthy();
    await fireEvent.press(screen.getByTestId("push"));
    expect(screen.getByTestId("push").props.accessibilityState.checked).toBe(true);
  });

  it("lets a control's own name win, and names Select and Slider too", async () => {
    await wrap(
      <>
        <Setting label="Sound">
          <Switch aria-label="Mute" />
        </Setting>
        <Setting label="Language">
          <Select options={[{ value: "en", label: "English" }]} value="en" />
        </Setting>
        <Setting label="Volume">
          <Slider defaultValue={40} />
        </Setting>
      </>,
    );
    expect(screen.getByRole("switch", { name: "Mute" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Language" })).toBeTruthy();
    expect(screen.getByRole("adjustable", { name: "Volume" })).toBeTruthy();
  });

  it("shows a group's body only while open, and names each axis", async () => {
    const { rerender } = await wrap(
      <Setting label="Reminders" control={<Switch />} open={false}>
        <Text>Inside</Text>
      </Setting>,
    );
    expect(screen.queryByText("Inside")).toBeNull();
    expect(screen.getByRole("switch", { name: "Reminders" })).toBeTruthy();
    await rerender(
      <ThemeProvider theme="dark">
        <Setting label="Reminders" control={<Switch />} open>
          <Text>Inside</Text>
        </Setting>
        <Setting
          label="Tilt"
          axes={[
            { label: "X", control: <Slider /> },
            { label: "Y", control: <Slider /> },
          ]}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText("Inside")).toBeTruthy();
    expect(screen.getByRole("adjustable", { name: "Tilt X" })).toBeTruthy();
    expect(screen.getByRole("adjustable", { name: "Tilt Y" })).toBeTruthy();
  });
});
