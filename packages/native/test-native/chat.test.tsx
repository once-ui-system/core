import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { ChatComposer } from "../src/components/ChatComposer";
import { ChatMessage } from "../src/components/ChatMessage";
import { ChatMessageList, stackMessages } from "../src/components/ChatMessageList";
import { ConversationItem } from "../src/components/ConversationItem";
import { formatRelativeChatTime } from "../src/components/chatTime";
import { TypingIndicator } from "../src/components/TypingIndicator";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

describe("ChatMessage", () => {
  it("shows the body, name, status and a retry on a failed send", async () => {
    const onRetry = jest.fn();
    await wrap(
      <ChatMessage name="Ana" time="9:41" status="failed" onRetry={onRetry}>
        Table for two?
      </ChatMessage>,
    );
    expect(screen.getByText("Table for two?")).toBeTruthy();
    expect(screen.getByText("Ana")).toBeTruthy();
    expect(screen.getByText("Not sent")).toBeTruthy();
    await fireEvent.press(screen.getByText("Retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("reveals side actions on a long press", async () => {
    await wrap(
      <ChatMessage actions={<ChatMessage>Reply</ChatMessage>} from="self">
        Hello
      </ChatMessage>,
    );
    expect(screen.queryByTestId("chat-message-actions")).toBeNull();
    await fireEvent(screen.getByText("Hello"), "longPress");
    expect(screen.getByTestId("chat-message-actions")).toBeTruthy();
  });
});

describe("ChatMessageList", () => {
  it("stacks a quick run from one author and shows the time once", () => {
    const t = new Date(2026, 11, 14, 9, 0);
    const later = new Date(2026, 11, 14, 9, 2);
    const items = stackMessages(
      [
        <ChatMessage key="a" from="other" time={t}>
          One
        </ChatMessage>,
        <ChatMessage key="b" from="other" time={later}>
          Two
        </ChatMessage>,
        <ChatMessage key="c" from="self" time={later}>
          Three
        </ChatMessage>,
      ],
      5,
      12,
    ) as { props: { stack?: string } }[];
    expect(items.map((item) => item.props.stack)).toEqual(["start", "end", undefined]);
  });

  it("renders its messages", async () => {
    await wrap(
      <ChatMessageList stack>
        <ChatMessage>First</ChatMessage>
        <ChatMessage from="self" status="read">
          Second
        </ChatMessage>
      </ChatMessageList>,
    );
    expect(screen.getByText("First")).toBeTruthy();
    expect(screen.getByText("Read")).toBeTruthy();
  });
});

describe("ChatComposer", () => {
  it("sends the trimmed draft and clears it", async () => {
    const onSend = jest.fn(async () => {});
    await wrap(<ChatComposer onSend={onSend} />);
    const field = screen.getByLabelText("Message");
    await fireEvent.changeText(field, "  hi there  ");
    await act(async () => {
      fireEvent.press(screen.getByLabelText("Send"));
    });
    expect(onSend).toHaveBeenCalledWith({ text: "hi there", attachments: [] });
    expect(field.props.value).toBe("");
  });

  it("keeps the draft when the send fails, and won't send an empty one", async () => {
    const onSend = jest.fn(async () => {
      throw new Error("offline");
    });
    await wrap(<ChatComposer onSend={onSend} />);
    await act(async () => {
      fireEvent.press(screen.getByLabelText("Send"));
    });
    expect(onSend).not.toHaveBeenCalled();
    const field = screen.getByLabelText("Message");
    await fireEvent.changeText(field, "draft");
    await act(async () => {
      fireEvent.press(screen.getByLabelText("Send"));
    });
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(field.props.value).toBe("draft");
  });

  it("shows attachments with remove buttons and calls onAttach", async () => {
    const onAttach = jest.fn();
    const onRemove = jest.fn();
    await wrap(
      <ChatComposer
        onSend={() => {}}
        onAttach={onAttach}
        attachments={[{ id: "1", name: "menu.pdf", type: "application/pdf" }]}
        onRemoveAttachment={onRemove}
      />,
    );
    expect(screen.getByText("menu.pdf")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Remove menu.pdf"));
    expect(onRemove).toHaveBeenCalledWith("1");
    await fireEvent.press(screen.getByLabelText("Attach files"));
    expect(onAttach).toHaveBeenCalled();
  });
});

describe("ConversationItem and TypingIndicator", () => {
  it("reads as one row with its unread count", async () => {
    const onClick = jest.fn();
    await wrap(
      <ConversationItem
        name="Ana"
        preview="See you at 7"
        time="9:41"
        unread={3}
        onClick={onClick}
      />,
    );
    expect(screen.getByText("3")).toBeTruthy();
    const row = screen.getByLabelText("Ana, See you at 7, 9:41, 3 unread messages");
    await fireEvent.press(row);
    expect(onClick).toHaveBeenCalled();
  });

  it("labels the typing dots", async () => {
    await wrap(<TypingIndicator label="Ana is typing" />);
    expect(screen.getByLabelText("Ana is typing")).toBeTruthy();
  });

  it("words relative times narrowly", () => {
    const now = new Date(2026, 11, 14, 12, 0).getTime();
    expect(formatRelativeChatTime(new Date(now - 10_000), now)).toMatch(/now/);
    expect(formatRelativeChatTime(new Date(now - 5 * 60_000), now)).toMatch(/^5\s?m/);
    expect(formatRelativeChatTime(new Date(now - 3 * 3_600_000), now)).toMatch(/^3\s?h/);
  });
});
