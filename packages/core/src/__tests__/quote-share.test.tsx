import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LabelsProvider } from "../components/LabelsProvider";
import { QuoteShare, type QuoteShareProps } from "../components/QuoteShare";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { de } from "../locales/de";
import { expectNoAxeViolations } from "../test/axe";

const PASSAGE = "Attention is the rarest thing we give.";
const writeText = vi.fn(async () => {});

/** Selects an element's text the way a drag does: pointer down, selection, pointer up. */
const select = (id: string, wait = 200) =>
  act(async () => {
    fireEvent.pointerDown(document.body);
    const range = document.createRange();
    range.selectNodeContents(document.getElementById(id) as HTMLElement);
    const selection = window.getSelection() as Selection;
    selection.removeAllRanges();
    selection.addRange(range);
    fireEvent.pointerUp(document.body);
    await vi.advanceTimersByTimeAsync(wait);
  });

const Page = (props: Partial<QuoteShareProps>) => (
  <LayoutProvider>
    <article id="article">
      <p id="passage">{PASSAGE}</p>
      <p id="short">Short.</p>
      <pre id="code">{"const quiet = true;"}</pre>
    </article>
    <p id="outside">A comment below the article, not part of it.</p>
    <QuoteShare target="#article" url="https://example.com/essay" {...props} />
  </LayoutProvider>
);

const toolbar = () => screen.queryByRole("toolbar", { name: "Share quote" });

beforeEach(() => {
  vi.useFakeTimers();
  Range.prototype.getBoundingClientRect = () =>
    ({ top: 300, bottom: 320, left: 100, width: 200 }) as DOMRect;
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  window.getSelection()?.removeAllRanges();
  vi.useRealTimers();
  vi.clearAllMocks();
  Reflect.deleteProperty(navigator, "clipboard");
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
});

describe("QuoteShare", () => {
  it("keeps the look of the section the passage is in", async () => {
    render(
      <div data-theme="dark" data-brand="emerald">
        <Page />
      </div>,
    );
    await select("passage");
    expect(toolbar()).toHaveAttribute("data-theme", "dark");
    expect(toolbar()).toHaveAttribute("data-brand", "emerald");
  });

  it("opens over a passage selected in the article", async () => {
    render(<Page />);
    expect(toolbar()).toBeNull();
    await select("passage");
    expect(toolbar()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy quote" })).toBeInTheDocument();
    // axe waits on real timers.
    vi.useRealTimers();
    await expectNoAxeViolations(document.body);
  });

  it.each([
    ["text outside the article", "outside"],
    ["a selection that is too short", "short"],
    ["a code block", "code"],
  ])("leaves %s alone", async (_, id) => {
    render(<Page />);
    await select(id);
    expect(toolbar()).toBeNull();
  });

  it("leaves a selection past maxLength alone", async () => {
    render(<Page maxLength={20} />);
    await select("passage");
    expect(toolbar()).toBeNull();
  });

  it("waits for the pointer to come up", async () => {
    render(<Page />);
    await act(async () => {
      fireEvent.pointerDown(document.body);
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("passage") as HTMLElement);
      window.getSelection()?.addRange(range);
      document.dispatchEvent(new Event("selectionchange"));
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(toolbar()).toBeNull();
  });

  it("copies the quote with its author and link, says so, then closes", async () => {
    render(<Page author="Ada Lovelace" />);
    await select("passage");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy quote" }));
    });
    expect(writeText).toHaveBeenCalledWith(`“${PASSAGE}” — Ada Lovelace https://example.com/essay`);
    expect(screen.getByRole("status")).toHaveTextContent("Quote copied");
    await act(() => vi.advanceTimersByTimeAsync(1300));
    expect(toolbar()).toBeNull();
    expect(window.getSelection()?.isCollapsed).toBe(true);
  });

  it("says when the browser refuses the copy", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    render(<Page />);
    await select("passage");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy quote" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't copy the quote");
  });

  it("links to the page itself without a url", async () => {
    window.history.replaceState(null, "", "/essay?ref=mail#part-2");
    render(<Page url={undefined} />);
    await select("passage");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy quote" }));
    });
    expect(writeText).toHaveBeenCalledWith(`“${PASSAGE}” ${window.location.origin}/essay`);
    window.history.replaceState(null, "", "/");
  });

  it("offers the device's share menu where there is one", async () => {
    const share = vi.fn(async () => {});
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    render(<Page />);
    await select("passage");
    fireEvent.click(screen.getByRole("button", { name: "Share quote" }));
    expect(share).toHaveBeenCalledWith({
      text: `“${PASSAGE}”`,
      url: "https://example.com/essay",
    });
    expect(toolbar()).toBeNull();
  });

  it("runs the page's own actions and opens their links in a new tab", async () => {
    const openWindow = vi.spyOn(window, "open").mockReturnValue(null);
    const onSelect = vi.fn();
    render(
      <Page
        actions={[
          {
            label: "Share on Bluesky",
            icon: "send",
            onSelect,
            href: ({ text, url }) =>
              `https://bsky.app/intent/compose?text=${encodeURIComponent(`${text} ${url}`)}`,
          },
        ]}
      />,
    );
    await select("passage");
    fireEvent.click(screen.getByRole("button", { name: "Share on Bluesky" }));
    expect(onSelect).toHaveBeenCalledWith({
      quote: PASSAGE,
      text: `“${PASSAGE}”`,
      url: "https://example.com/essay",
    });
    expect(openWindow).toHaveBeenCalledWith(
      `https://bsky.app/intent/compose?text=${encodeURIComponent(`“${PASSAGE}” https://example.com/essay`)}`,
      "_blank",
      "noopener,noreferrer",
    );
    openWindow.mockRestore();
  });

  it("does not open a link that would run a script", async () => {
    const openWindow = vi.spyOn(window, "open").mockReturnValue(null);
    const before = window.location.href;
    render(
      <Page actions={[{ label: "Bad", icon: "send", href: () => "javascript:window.ran=true" }]} />,
    );
    await select("passage");
    fireEvent.click(screen.getByRole("button", { name: "Bad" }));
    expect(openWindow).not.toHaveBeenCalled();
    expect(window.location.href).toBe(before);
    expect("ran" in window).toBe(false);
    openWindow.mockRestore();
  });

  it("is reached with Tab, moved through with the arrows and closed with Escape", async () => {
    render(<Page actions={[{ label: "Save", icon: "check" }]} />);
    await select("passage");
    expect(screen.getByRole("status")).toHaveTextContent("Press Tab to share the selected text");
    fireEvent.keyDown(document.body, { key: "Tab" });
    const copy = screen.getByRole("button", { name: "Copy quote" });
    const save = screen.getByRole("button", { name: "Save" });
    expect(copy).toHaveFocus();
    expect(save).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(copy, { key: "ArrowRight" });
    expect(save).toHaveFocus();
    expect(save).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(save, { key: "ArrowRight" });
    expect(copy).toHaveFocus();
    fireEvent.keyDown(copy, { key: "End" });
    expect(save).toHaveFocus();
    fireEvent.keyDown(save, { key: "Escape" });
    expect(toolbar()).toBeNull();
  });

  it("closes when the page scrolls", async () => {
    render(<Page />);
    await select("passage");
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(toolbar()).toBeNull();
  });

  it("takes its words from a locale pack", async () => {
    render(
      <LabelsProvider labels={de}>
        <Page />
      </LabelsProvider>,
    );
    await select("passage");
    expect(screen.getByRole("toolbar", { name: "Zitat teilen" })).toBeInTheDocument();
  });

  it("renders nothing on the server", () => {
    expect(renderToString(<QuoteShare target="#article" />)).toBe("");
  });
});
