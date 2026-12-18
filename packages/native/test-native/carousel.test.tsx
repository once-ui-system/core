import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { Carousel } from "../src/components/Carousel";
import { ThemeProvider } from "../src/theme";

const ITEMS = [
  { slide: <Text>One</Text> },
  { slide: <Text>Two</Text> },
  { slide: <Text>Three</Text> },
];

async function mount(props: Partial<Parameters<typeof Carousel>[0]> = {}) {
  const onIndexChange = jest.fn();
  await render(
    <ThemeProvider theme="dark">
      <Carousel items={ITEMS} onIndexChange={onIndexChange} testID="c" {...props} />
    </ThemeProvider>,
  );
  // The slides render once the width is known.
  const frame = screen.getByTestId("c").children[0] as unknown as { props: object };
  await act(async () => {
    fireEvent(frame as never, "layout", { nativeEvent: { layout: { width: 300, height: 200 } } });
  });
  return onIndexChange;
}

describe("Carousel", () => {
  it("draws a bar per slide and pages from a bar", async () => {
    const onIndexChange = await mount();
    expect(screen.getByText("One")).toBeTruthy();
    expect(screen.getByTestId("carousel-bar-2")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("carousel-bar-2"));
    expect(onIndexChange).toHaveBeenCalledWith(2);
    expect(screen.getByTestId("carousel-bar-2").props.accessibilityState.selected).toBe(true);
  });

  it("follows a swipe and wraps with the buttons", async () => {
    const onIndexChange = await mount({ controls: true, indicator: false });
    const pager = screen.getByTestId("carousel-pager");
    await fireEvent(pager, "momentumScrollEnd", {
      nativeEvent: { contentOffset: { x: 300, y: 0 } },
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await fireEvent.press(screen.getByLabelText("Previous slide"));
    await fireEvent.press(screen.getByLabelText("Previous slide"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });
});
