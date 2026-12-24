import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { ToastProvider } from "../contexts/ToastProvider";
import { ChatMessage } from "../modules/chat/ChatMessage";
import { Markdown, parseMarkdown, StreamingMarkdown, safeHref } from "../modules/mdx/index";

const Providers = ({ children }: { children: ReactNode }) => (
  <LayoutProvider>
    <ToastProvider>{children}</ToastProvider>
  </LayoutProvider>
);

const partial = (source: string) => parseMarkdown(source, { partial: true });

describe("parseMarkdown", () => {
  it("reads the everyday blocks", () => {
    const blocks = parseMarkdown(
      [
        "# Title",
        "",
        "Some **bold**, _em_, ~~gone~~ and `code`.",
        "",
        "- one",
        "- two",
        "",
        "1. first",
        "2. second",
        "",
        "> quoted",
        "",
        "```ts",
        "const a = 1;",
        "```",
        "",
        "---",
        "",
        "| A | B |",
        "| :-- | --: |",
        "| 1 | 2 |",
        "",
      ].join("\n"),
    );
    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "paragraph",
      "list",
      "list",
      "blockquote",
      "code",
      "hr",
      "table",
    ]);
    expect(blocks[1]).toMatchObject({
      children: [
        { type: "text", value: "Some " },
        { type: "strong", children: [{ type: "text", value: "bold" }] },
        { type: "text", value: ", " },
        { type: "em" },
        { type: "text", value: ", " },
        { type: "del" },
        { type: "text", value: " and " },
        { type: "code", value: "code" },
        { type: "text", value: "." },
      ],
    });
    expect(blocks[5]).toEqual({ type: "code", language: "ts", value: "const a = 1;", open: false });
    expect(blocks[7]).toMatchObject({ type: "table", align: ["left", "right"] });
  });

  it("nests lists and keeps tight lists tight", () => {
    const [list] = parseMarkdown("- a\n  - b\n- c\n");
    expect(list).toMatchObject({ type: "list", tight: true });
    if (list.type !== "list") throw new Error();
    expect(list.items).toHaveLength(2);
    expect(list.items[0][1]).toMatchObject({ type: "list" });
    const [loose] = parseMarkdown("- a\n\n- b\n");
    expect(loose).toMatchObject({ type: "list", tight: false });
  });

  it("leaves raw HTML as text and drops unsafe link targets", () => {
    const [p] = parseMarkdown(
      '<img src=x onerror=alert(1)> [x](javascript:alert(1)) [y](https://a.b "T")',
    );
    expect(p).toMatchObject({
      children: [
        { type: "text", value: "<img src=x onerror=alert(1)> " },
        { type: "link", href: null },
        { type: "text", value: " " },
        { type: "link", href: "https://a.b", title: "T" },
      ],
    });
    expect(safeHref("java\nscript:alert(1)")).toBeNull();
    expect(safeHref(" JavaScript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,x")).toBeNull();
    expect(safeHref("/docs#a")).toBe("/docs#a");
    expect(safeHref("mailto:a@b.c")).toBe("mailto:a@b.c");
  });

  it("links bare URLs and leaves snake_case alone", () => {
    const [p] = parseMarkdown("See https://once-ui.com/docs. Use snake_case_name here.");
    expect(p).toMatchObject({
      children: [
        { type: "text", value: "See " },
        { type: "link", href: "https://once-ui.com/docs" },
        { type: "text", value: ". Use snake_case_name here." },
      ],
    });
  });

  it("keeps stray markers literal in finished text", () => {
    const [p] = parseMarkdown("2 * 3 = 6 and **not closed\n");
    expect(p).toMatchObject({ children: [{ type: "text", value: "2 * 3 = 6 and **not closed" }] });
  });
});

describe("parseMarkdown while streaming", () => {
  it("draws an open code fence as a code block", () => {
    expect(partial("Here:\n\n```ts\nconst a")).toEqual([
      { type: "paragraph", children: [{ type: "text", value: "Here:" }] },
      { type: "code", language: "ts", value: "const a", open: true },
    ]);
    // The language waits for its line to end, and a closing fence being typed is not code.
    expect(partial("```ty")).toEqual([{ type: "code", language: "", value: "", open: true }]);
    expect(partial("```ts\nx\n``")).toEqual([
      { type: "code", language: "ts", value: "x", open: true },
    ]);
  });

  it("holds a table back until its delimiter row is complete", () => {
    expect(partial("Intro\n\n| A | B |")).toEqual([
      { type: "paragraph", children: [{ type: "text", value: "Intro" }] },
    ]);
    expect(partial("| A | B |\n| --- | -")).toEqual([]);
    const table = partial("| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 |");
    expect(table).toHaveLength(1);
    expect(table[0]).toMatchObject({ type: "table", rows: [[[{ value: "1" }], [{ value: "2" }]]] });
  });

  it("shows a link's label until the link is whole", () => {
    expect(partial("Read [the docs](https://once-ui.c")).toEqual([
      {
        type: "paragraph",
        children: [{ type: "text", value: "Read the docs" }],
      },
    ]);
    expect(partial("Read [the do")).toEqual([
      { type: "paragraph", children: [{ type: "text", value: "Read the do" }] },
    ]);
    expect(partial("![alt](https://x")).toEqual([]);
  });

  it("closes open emphasis and code at the end", () => {
    expect(partial("It is **really")).toEqual([
      {
        type: "paragraph",
        children: [
          { type: "text", value: "It is " },
          { type: "strong", children: [{ type: "text", value: "really" }] },
        ],
      },
    ]);
    expect(partial("Run `pnpm i")).toMatchObject([
      { children: [{ type: "text" }, { type: "code", value: "pnpm i" }] },
    ]);
    expect(partial("Wait **")).toEqual([
      { type: "paragraph", children: [{ type: "text", value: "Wait " }] },
    ]);
  });

  it("waits on a lone marker at the end", () => {
    expect(partial("Done.\n\n#")).toHaveLength(1);
    expect(partial("Done.\n\n-")).toHaveLength(1);
    expect(partial("Done.\n\n1.")).toHaveLength(1);
    expect(partial("Done.\n\n`")).toHaveLength(1);
  });

  it("never throws on any prefix of a long answer", () => {
    const answer = [
      "## Plan",
      "",
      '1. Read [the guide](https://docs.once-ui.com/ai-coding "Guide").',
      "2. Run `pnpm i` and **check** the _output_.",
      "   - nested ~~old~~ item",
      "",
      "> A quote with `code` and a [link](/x).",
      "",
      "| Step | Time |",
      "| :--- | ---: |",
      "| Build | 2 min |",
      "",
      "```tsx",
      "<Button>Hi</Button>",
      "```",
      "",
      "Done ***now***. See https://once-ui.com.",
    ].join("\n");
    for (let end = 0; end <= answer.length; end++) {
      expect(() => partial(answer.slice(0, end))).not.toThrow();
    }
  });
});

describe("Markdown sizes", () => {
  it("draws a quote as an aside at chat size", () => {
    const { container } = render(<Markdown size="s">{"> Ship small."}</Markdown>);
    const quote = container.querySelector("blockquote") as HTMLElement;
    expect(quote.className).toMatch(/chatQuote/);
    // None of the article quote's rules above and below, and no centring.
    expect(quote.parentElement?.querySelector('[role="separator"], hr')).toBeNull();
    expect(quote.className).not.toMatch(/align-center/);
    expect(quote.querySelector("p")?.textContent).toBe("Ship small.");
  });

  const source = "## Plan\n\nA paragraph.\n\n- one\n- two\n";
  const classes = (el: Element | null) => el?.className ?? "";

  it("sets an article's body text by default", () => {
    const { container } = render(
      <Providers>
        <Markdown>{source}</Markdown>
      </Providers>,
    );
    const p = container.querySelector("p");
    expect(classes(p)).toContain("font-body font-default font-m");
    expect((p as HTMLElement).style.lineHeight).toBe("175%");
  });

  it("reads like the bubble's own text inside a ChatMessage, or with size s", () => {
    for (const ui of [
      <ChatMessage key="chat" from="other">
        <Markdown>{source}</Markdown>
      </ChatMessage>,
      <Markdown key="prop" size="s">
        {source}
      </Markdown>,
    ]) {
      const { container, unmount } = render(<Providers>{ui}</Providers>);
      const p = container.querySelector("p");
      expect(classes(p)).toContain("font-body font-default font-s");
      expect(classes(p)).toContain("neutral-on-background-strong");
      expect((p as HTMLElement).style.lineHeight).toBe("");
      expect(classes(container.querySelector("li"))).toContain("font-body font-default font-s");
      expect(classes(container.querySelector("h2"))).toContain("font-heading font-strong font-s");
      unmount();
    }
  });

  it("lets size m win inside a ChatMessage", () => {
    const { container } = render(
      <Providers>
        <ChatMessage from="other">
          <Markdown size="m">{source}</Markdown>
        </ChatMessage>
      </Providers>,
    );
    expect(classes(container.querySelector("p"))).toContain("font-body font-default font-m");
  });
});

describe("Markdown", () => {
  it("renders through Once UI elements without raw HTML", () => {
    const { container } = render(
      <Providers>
        <Markdown>{"## Hello\n\nA [link](https://a.b) and <b>tag</b>.\n\n- one\n- two\n"}</Markdown>
      </Providers>,
    );
    expect(container.querySelector("h2")?.textContent).toBe("Hello");
    expect(container.querySelector("a[href='https://a.b']")).not.toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.textContent).toContain("<b>tag</b>");
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("puts the caret after the last character while streaming", () => {
    const { container, rerender } = render(
      <Providers>
        <StreamingMarkdown>{"Hello **wor"}</StreamingMarkdown>
      </Providers>,
    );
    const caret = container.querySelector("[data-markdown-caret]");
    expect(caret).not.toBeNull();
    expect(caret?.parentElement?.textContent).toBe("Hello wor");
    expect(container.querySelector("strong")?.textContent).toBe("wor");
    expect(container.textContent).not.toContain("**");

    rerender(
      <Providers>
        <StreamingMarkdown streaming={false}>{"Hello **world**"}</StreamingMarkdown>
      </Providers>,
    );
    expect(container.querySelector("[data-markdown-caret]")).toBeNull();
  });

  it("takes element overrides", () => {
    const { container } = render(
      <Providers>
        <Markdown components={{ h1: "h3" }}>{"# Small"}</Markdown>
      </Providers>,
    );
    expect(container.querySelector("h3")?.textContent).toBe("Small");
  });
});
