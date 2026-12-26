import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Screen } from "../ai/starters/app/src/components/Screen";
import { TabBar } from "../ai/starters/app/src/components/TabBar";
import { Text, ToastProvider } from "../src";
import { ThemeProvider } from "../src/theme";

// The starter an agent copies into a new Expo app (ai/starters/app). Expo Router
// is that app's dependency, not this package's.
const mockNavigate = jest.fn((_href: string) => {});
const mockBack = jest.fn();
jest.mock(
  "expo-router",
  () => ({
    router: { navigate: (href: string) => mockNavigate(href), back: () => mockBack() },
    usePathname: () => "/settings/profile",
  }),
  { virtual: true },
);

beforeEach(() => {
  mockNavigate.mockClear();
  mockBack.mockClear();
});

describe("the starter app's shell", () => {
  it("has a tab per nav entry, marks the open one and moves between them", async () => {
    await render(
      <ThemeProvider theme="dark">
        <ToastProvider>
          <TabBar />
        </ToastProvider>
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("Main")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Settings", selected: true })).toBeTruthy();
    await fireEvent.press(screen.getByTestId("tab-home"));
    expect(mockNavigate).toHaveBeenCalledWith("/home");
  });

  it("draws a screen's title, content and back button", async () => {
    await render(
      <ThemeProvider theme="dark">
        <Screen title="Profile" description="Your name and email." back>
          <Text>Jane</Text>
        </Screen>
      </ThemeProvider>,
    );
    expect(screen.getByText("Profile")).toBeTruthy();
    expect(screen.getByText("Your name and email.")).toBeTruthy();
    expect(screen.getByText("Jane")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Back"));
    expect(mockBack).toHaveBeenCalled();
  });
});
