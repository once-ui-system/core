import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SmartLink } from "../src/components/SmartLink";
import { Text } from "../src/components/Text";
import { ThemeSwitcher } from "../src/components/ThemeSwitcher";
import { ThemeProvider, useTheme, useThemeChoice } from "../src/theme";

function Shown() {
  const theme = useTheme();
  const { theme: choice } = useThemeChoice();
  return <Text testID="shown">{`${choice} ${theme.settings.theme}`}</Text>;
}

describe("ThemeSwitcher", () => {
  it("sets the provider's theme and tells the app", async () => {
    const onThemeChange = jest.fn();
    await render(
      <ThemeProvider theme="dark" onThemeChange={onThemeChange}>
        <ThemeSwitcher />
        <Shown />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Dark theme" }).props.accessibilityState.selected,
    ).toBe(true);
    await fireEvent.press(screen.getByRole("button", { name: "Light theme" }));
    expect(onThemeChange).toHaveBeenCalledWith("light");
    expect(screen.getByTestId("shown").props.children).toBe("light light");
    expect(
      screen.getByRole("button", { name: "Light theme" }).props.accessibilityState.selected,
    ).toBe(true);
  });

  it("only reports when controlled, and speaks as radios in a form", async () => {
    const onValueChange = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <ThemeSwitcher value="system" onValueChange={onValueChange} semantics="radio" />
        <Shown />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("radio", { name: "System theme" }).props.accessibilityState.checked,
    ).toBe(true);
    await fireEvent.press(screen.getByRole("radio", { name: "Light theme" }));
    expect(onValueChange).toHaveBeenCalledWith("light");
    expect(screen.getByTestId("shown").props.children).toBe("dark dark");
  });
});

describe("SmartLink", () => {
  it("is a link that runs onPress, and marks the current page", async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider theme="dark">
        <SmartLink onPress={onPress} suffixIcon="arrowRight">
          Pricing
        </SmartLink>
        <SmartLink href="https://example.com" selected>
          Docs
        </SmartLink>
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByText("Pricing"));
    expect(onPress).toHaveBeenCalled();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[1].props.accessibilityState.selected).toBe(true);
  });
});
