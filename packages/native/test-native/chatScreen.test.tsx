import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Dimensions, Keyboard, StyleSheet, View } from "react-native";
import {
  Button,
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  ChatScreen,
  Markdown,
  Text,
  useChatScreen,
} from "../src";
import { ThemeProvider } from "../src/theme";

const insets = { top: 47, bottom: 34, left: 0, right: 0 };
const wrap = (node: ReactNode) =>
  render(
    <ThemeProvider theme="dark" insets={insets}>
      {node}
    </ThemeProvider>,
  );

function Toggle() {
  const { asideOpen, setAsideOpen } = useChatScreen();
  return <Button label="Details" onPress={() => setAsideOpen(!asideOpen)} />;
}

const composer = <ChatComposer onSend={() => {}} />;
const foot = () => StyleSheet.flatten(screen.getByTestId("chat-screen-foot").props.style);

describe("ChatScreen", () => {
  it("shows the header, messages, composer and footnote", async () => {
    await wrap(
      <ChatScreen header={<Text>Bergen</Text>} composer={composer} footnote="Answers can be wrong">
        <ChatMessage>Hello</ChatMessage>
      </ChatScreen>,
    );
    for (const text of ["Bergen", "Hello", "Answers can be wrong"]) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(screen.getByLabelText("Message")).toBeTruthy();
    expect(foot().paddingBottom).toBe(34);
  });

  it("shows `empty` in place of the messages", async () => {
    await wrap(
      <ChatScreen empty={<Text>Ask me anything</Text>} composer={composer}>
        <ChatMessage>Hello</ChatMessage>
      </ChatScreen>,
    );
    expect(screen.getByText("Ask me anything")).toBeTruthy();
    expect(screen.queryByText("Hello")).toBeNull();
  });

  it("opens the side panel as a sheet on a phone, from its header", async () => {
    const onAsideOpenChange = jest.fn();
    await wrap(
      <ChatScreen
        header={<Toggle />}
        aside={<Text>Two guests</Text>}
        asideTitle="Trip"
        asideCollapseBelow="l"
        onAsideOpenChange={onAsideOpenChange}
      />,
    );
    expect(screen.queryByText("Two guests")).toBeNull();
    await fireEvent.press(screen.getByText("Details"));
    expect(screen.getAllByLabelText("Close").length).toBeGreaterThan(0);
    expect(screen.getByText("Two guests")).toBeTruthy();
    expect(onAsideOpenChange).toHaveBeenCalledWith(true);
  });

  describe("with the keyboard", () => {
    const listeners: Record<string, (event: object) => void> = {};
    const window = Dimensions.get("window").height;
    /** Points of the window under the chat, such as a tab bar. */
    let below = 0;

    beforeEach(() => {
      below = 0;
      jest.spyOn(Keyboard, "addListener").mockImplementation(((name: string, fn: () => void) => {
        listeners[name] = fn;
        return { remove: () => {} };
      }) as never);
      jest
        .spyOn(View.prototype as never as { measureInWindow: () => void }, "measureInWindow")
        .mockImplementation(((done: (...frame: number[]) => void) =>
          done(0, 0, 390, window - below)) as never);
    });
    afterEach(() => {
      jest.restoreAllMocks();
    });

    const keyboard = (height: number) =>
      act(async () =>
        listeners.keyboardWillChangeFrame({
          duration: 0,
          endCoordinates: { screenX: 0, screenY: window - height, width: 390, height },
        }),
      );
    const inner = () => {
      // The row that the keyboard pads is the foot's grandparent.
      let node = screen.getByTestId("chat-screen-foot").parent;
      while (node && StyleSheet.flatten(node.props.style)?.flexDirection !== "row") {
        node = node.parent;
      }
      return StyleSheet.flatten(node?.props.style)?.paddingBottom;
    };

    it("rises by what the keyboard covers, and drops the home indicator's room", async () => {
      await wrap(<ChatScreen composer={composer} footnote="Answers can be wrong" />);
      await keyboard(336);
      expect(inner()).toBe(336);
      expect(foot().paddingBottom).toBe(8);
      expect(screen.queryByText("Answers can be wrong")).toBeNull();
      await act(async () => listeners.keyboardWillHide({ duration: 0 }));
      expect(inner()).toBe(0);
      expect(foot().paddingBottom).toBe(34);
    });

    it("counts only the part above a tab bar", async () => {
      below = 90;
      await wrap(<ChatScreen composer={composer} />);
      await keyboard(336);
      expect(inner()).toBe(246);
      await act(async () => listeners.keyboardWillHide({ duration: 0 }));
      // The tab bar already clears the home indicator.
      expect(foot().paddingBottom).toBe(16);
    });
  });
});

describe("ChatMessage for assistants and reactions", () => {
  it("draws an answer without a bubble, its name in the header", async () => {
    await wrap(
      <ChatMessage variant="answer" name="Fjell" avatarProps={{ value: "F" }} time="9:30">
        Three places nearby
      </ChatMessage>,
    );
    expect(screen.getByText("Fjell")).toBeTruthy();
    expect(screen.getByText("9:30")).toBeTruthy();
    expect(screen.getByText("Three places nearby")).toBeTruthy();
  });

  it("shows reactions as chips once there are any, and reports a press", async () => {
    const onReact = jest.fn();
    await wrap(
      <ChatMessage reactions={{ counts: { "👍": 2 }, value: ["👍"], onReact }}>Hello</ChatMessage>,
    );
    await fireEvent.press(screen.getByRole("button", { name: /👍/ }));
    expect(onReact).toHaveBeenCalledWith("👍", false);
  });

  it("keeps the add button with the actions until someone reacts", async () => {
    await wrap(<ChatMessage reactions={{ counts: {}, onReact: () => {} }}>Hello</ChatMessage>);
    expect(screen.queryByLabelText("React")).toBeNull();
    await fireEvent(screen.getByText("Hello"), "longPress");
    expect(screen.getAllByLabelText("React").length).toBeGreaterThan(0);
  });
});

describe("ChatMessageList", () => {
  it("holds the reader's place and centres a reading column", async () => {
    await wrap(
      <ChatMessageList testID="list" contentMaxWidth="48rem">
        <ChatMessage>Hello</ChatMessage>
      </ChatMessageList>,
    );
    const list = screen.getByTestId("list");
    expect(list.props.maintainVisibleContentPosition).toEqual({ minIndexForVisible: 0 });
  });
});

describe("Markdown in a chat", () => {
  const size = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style).fontSize;

  it("reads at the message's own size inside a ChatMessage, an article's outside", async () => {
    await wrap(
      <>
        <ChatMessage>
          <Markdown>In a message</Markdown>
        </ChatMessage>
        <ChatMessage>As plain text</ChatMessage>
        <Markdown>In an article</Markdown>
      </>,
    );
    expect(size("In a message")).toBe(size("As plain text"));
    expect(size("In an article")).toBeGreaterThan(size("In a message") as number);
  });
});
