import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Scroller } from "../src/components/Scroller";
import { Text } from "../src/components/Text";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

describe("Scroller keyboard", () => {
  it("keeps fields above the keyboard and taps working with keyboard", async () => {
    await wrap(
      <Scroller direction="column" keyboard testID="form">
        <Text>Sign in</Text>
      </Scroller>,
    );
    const view = screen.getByTestId("form");
    expect(view.props.keyboardShouldPersistTaps).toBe("handled");
    expect(view.props.automaticallyAdjustKeyboardInsets).toBe(true);
    expect(["interactive", "on-drag"]).toContain(view.props.keyboardDismissMode);
  });

  it("passes ScrollView props through, and they win over keyboard's", async () => {
    const onScroll = jest.fn();
    await wrap(
      <Scroller
        direction="column"
        keyboard
        keyboardShouldPersistTaps="always"
        onScroll={onScroll}
        scrollEventThrottle={16}
        testID="list"
      >
        <Text>Row</Text>
      </Scroller>,
    );
    const view = screen.getByTestId("list");
    expect(view.props.keyboardShouldPersistTaps).toBe("always");
    expect(view.props.scrollEventThrottle).toBe(16);
  });
});
