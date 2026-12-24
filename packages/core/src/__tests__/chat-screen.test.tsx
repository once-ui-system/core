import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { FillScreen } from "../components/FillScreen";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { a2uiReply } from "../modules/catalog/a2uiAnswer";
import { ChatMessage, ChatMessageList, ChatScreen, useChatScreen } from "../modules/chat";
import { expectNoAxeViolations } from "../test/axe";

const wrapper = ({ children }: { children: ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("ChatMessage answer", () => {
  it("draws no bubble and puts the avatar in the name row", () => {
    const { container } = render(
      <ChatMessage variant="answer" name="Sol" avatarProps={{ value: "S" }}>
        A long answer
      </ChatMessage>,
      { wrapper },
    );
    const message = container.querySelector("[data-variant='answer']") as HTMLElement;
    expect(message).not.toBeNull();
    // One avatar, inside the column with the name, not a column of its own.
    const body = message.firstElementChild as HTMLElement;
    expect(body.textContent).toContain("Sol");
    expect(message.children).toHaveLength(1);
  });
});

describe("ChatMessage reactions", () => {
  it("offers an add button until there are reactions, then chips that toggle", async () => {
    const onReact = vi.fn();
    const { rerender } = render(<ChatMessage reactions={{ counts: {}, onReact }}>Hi</ChatMessage>, {
      wrapper,
    });
    expect(screen.getAllByRole("button", { name: "React" }).length).toBeGreaterThan(0);
    rerender(
      <ChatMessage reactions={{ counts: { "👍": 2 }, value: ["👍"], onReact }}>Hi</ChatMessage>,
    );
    const chip = screen.getByRole("button", { name: /👍/ });
    await userEvent.click(chip);
    expect(onReact).toHaveBeenCalledWith("👍", false);
  });
});

describe("ChatMessageList", () => {
  it("centres the messages in a reading column", () => {
    const { container } = render(
      <ChatMessageList contentMaxWidth="40rem">
        <ChatMessage>One</ChatMessage>
      </ChatMessageList>,
      { wrapper },
    );
    const list = container.querySelector("[role='log']") as HTMLElement;
    expect(list.style.getPropertyValue("--chat-content-max")).toBe("40rem");
  });

  it("holds the reader's place when older messages load above", async () => {
    // jsdom has no layout: each message is 100px tall and sits by its order.
    const top = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetTop");
    const height = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
    Object.defineProperty(HTMLElement.prototype, "offsetTop", {
      configurable: true,
      get(this: HTMLElement) {
        const parent = this.parentElement;
        return parent ? Array.from(parent.children).indexOf(this) * 100 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      get: () => 100,
    });
    try {
      const { container, rerender } = render(
        // A list from data, as an app renders it: an array with keys.
        <ChatMessageList>
          {["B"].map((t) => (
            <ChatMessage key={t}>{t}</ChatMessage>
          ))}
        </ChatMessageList>,
        { wrapper },
      );
      const list = container.querySelector("[role='log']") as HTMLElement;
      Object.defineProperty(list, "scrollHeight", { configurable: true, value: 1000 });
      Object.defineProperty(list, "clientHeight", { configurable: true, value: 200 });
      list.scrollTop = 10;
      act(() => {
        list.dispatchEvent(new Event("scroll"));
      });
      await act(async () => {
        rerender(
          <ChatMessageList>
            {["A", "B"].map((t) => (
              <ChatMessage key={t}>{t}</ChatMessage>
            ))}
          </ChatMessageList>,
        );
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      // B moved down one message; the list moved with it.
      expect(list.scrollTop).toBe(110);
    } finally {
      if (top) Object.defineProperty(HTMLElement.prototype, "offsetTop", top);
      if (height) Object.defineProperty(HTMLElement.prototype, "offsetHeight", height);
    }
  });
});

describe("ChatScreen", () => {
  it("lays out the messages, the composer and the empty state", async () => {
    const { container, rerender } = render(
      <ChatScreen composer={<textarea aria-label="Message" />} empty="Say hello" />,
      { wrapper },
    );
    expect(screen.getByText("Say hello")).toBeTruthy();
    expect(container.querySelector("[role='log']")).toBeNull();
    expect(container.querySelector("[data-fill-screen]")).not.toBeNull();
    rerender(
      <ChatScreen composer={<textarea aria-label="Message" />}>
        <ChatMessage>Hi</ChatMessage>
      </ChatScreen>,
    );
    expect(container.querySelector("[role='log']")).not.toBeNull();
    expect(screen.getByRole("textbox", { name: "Message" })).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("shows the side panel beside the chat and lets a header button close it", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
    window.dispatchEvent(new Event("resize"));
    function Toggle() {
      const { asideOpen, setAsideOpen } = useChatScreen();
      return (
        <button type="button" onClick={() => setAsideOpen(!asideOpen)}>
          Panel
        </button>
      );
    }
    render(
      <ChatScreen header={<Toggle />} aside={<p>Progress</p>} asideTitle="Progress">
        <ChatMessage>Hi</ChatMessage>
      </ChatScreen>,
      { wrapper },
    );
    expect(screen.getByText("Progress")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Panel" }));
    expect(screen.queryByText("Progress")).toBeNull();
  });
});

describe("a2uiReply", () => {
  it("turns an action into the person's next message", () => {
    expect(
      a2uiReply({ name: "book", userMessage: "Book it", context: { date: "Fri", seats: [1, 2] } }),
    ).toBe("Book it\ndate: Fri\nseats: 1, 2");
    expect(a2uiReply({ name: "cancel" })).toBe("cancel");
  });
});

describe("FillScreen", () => {
  it("marks the screen for the app shell and lets each pane scroll on its own", () => {
    const { container } = render(
      <FillScreen>
        <nav aria-label="Conversations">List</nav>
        <main>Thread</main>
      </FillScreen>,
      { wrapper },
    );
    const root = container.querySelector("[data-fill-screen]") as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.children).toHaveLength(2);
    expect(root.className).toMatch(/panes/);
  });

  it("leaves scrolling to the children with scroll none, as ChatScreen does", () => {
    const { container } = render(
      <>
        <FillScreen scroll="none">Pane</FillScreen>
        <ChatScreen composer={<span>Composer</span>}>{[]}</ChatScreen>
      </>,
      { wrapper },
    );
    const roots = container.querySelectorAll("[data-fill-screen]");
    expect(roots).toHaveLength(2);
    for (const root of roots) expect(root.className).not.toMatch(/panes/);
  });
});
