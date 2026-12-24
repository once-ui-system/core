import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, Text } from "react-native";
import { Avatar, Button, HoverCard, type HoverCardProps } from "../src";
import { ThemeProvider } from "../src/theme";

const press = (x: number, y: number) => ({ nativeEvent: { pageX: x, pageY: y } });

function Card(props: Partial<HoverCardProps>) {
  return (
    <ThemeProvider theme="dark">
      <HoverCard testID="card" trigger={<Avatar value="I" testID="avatar" />} {...props}>
        <Text>Regular since 2024</Text>
      </HoverCard>
    </ThemeProvider>
  );
}

const card = () => screen.queryByText("Regular since 2024");

describe("HoverCard", () => {
  it("opens on a tap when the trigger has no press of its own, and closes outside", async () => {
    const onOpenChange = jest.fn();
    await render(<Card onOpenChange={onOpenChange} />);
    expect(card()).toBeNull();
    await fireEvent.press(screen.getByTestId("avatar"));
    expect(card()).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Close"));
    expect(card()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("leaves a pressable trigger's tap alone and opens on a long press", async () => {
    const onPress = jest.fn();
    const onLongPress = jest.fn();
    await render(
      <Card trigger={<Button label="Ingrid" onPress={onPress} onLongPress={onLongPress} />} />,
    );
    await fireEvent.press(screen.getByText("Ingrid"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(card()).toBeNull();
    await fireEvent(screen.getByText("Ingrid"), "longPress", press(40, 300));
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(card()).toBeTruthy();
  });

  it("opens above the finger with placement cursor", async () => {
    await render(<Card placement="cursor" />);
    await fireEvent(screen.getByTestId("avatar"), "longPress", press(200, 500));
    const panel = screen.getByTestId("card").parent;
    if (!panel) throw new Error("the card has no panel around it");
    await fireEvent(panel, "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 60 } },
    });
    const { left, top, opacity } = StyleSheet.flatten(panel.props.style);
    expect({ left, top, opacity }).toEqual({ left: 150, top: 416, opacity: 1 });
  });

  it("follows open when it is controlled", async () => {
    const onOpenChange = jest.fn();
    const view = await render(<Card open={false} onOpenChange={onOpenChange} />);
    await fireEvent.press(screen.getByTestId("avatar"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(card()).toBeNull();
    await view.rerender(<Card open onOpenChange={onOpenChange} />);
    expect(card()).toBeTruthy();
  });

  it("never opens when disabled", async () => {
    await render(<Card disabled open />);
    expect(card()).toBeNull();
    await fireEvent.press(screen.getByTestId("avatar"));
    expect(card()).toBeNull();
  });
});
