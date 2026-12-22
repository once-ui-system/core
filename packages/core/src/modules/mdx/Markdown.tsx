"use client";

import {
  type ComponentProps,
  createElement,
  type ElementType,
  memo,
  type ReactNode,
  useMemo,
} from "react";
import { Column } from "../../components/Column.js";
import classNames from "../../utils/cx.js";
import { isVideoUrl, youTubeId } from "../../utils/mediaUrl.js";
import styles from "./Markdown.module.scss";
import {
  MdxBlockQuote,
  type MdxBlockQuoteProps,
  MdxHeading,
  type MdxHeadingProps,
  type MdxHeadingTag,
  MdxHr,
  type MdxHrProps,
  MdxListItem,
  type MdxListItemProps,
  MdxParagraph,
  type MdxParagraphProps,
} from "./MdxElements.js";
import { type MdxComponents, mdxComponents } from "./mdxComponents.js";
import {
  type MarkdownBlock,
  type MarkdownInline,
  type ParseMarkdownOptions,
  parseMarkdown,
} from "./parseMarkdown.js";
import { type ProseSize, ProseSizeContext, useProseSize } from "./proseSize.js";

export interface MarkdownProps extends Omit<ComponentProps<typeof Column>, "children"> {
  /** The Markdown source. */
  children?: string;
  /**
   * The text is still being written: a half-written end (an open code fence,
   * a table without its delimiter row, `[label](https://exa`, `**bold`) is
   * drawn as it will end up instead of as broken syntax, and `caret` shows.
   */
  streaming?: boolean;
  /**
   * The caret after the last character while `streaming`. Defaults to `true`.
   * A code block or table being written shows its own progress, so none follows it.
   */
  caret?: boolean;
  /** A single newline inside a paragraph is a line break, as many chat apps read it. */
  breaks?: ParseMarkdownOptions["breaks"];
  /**
   * Replaces what an element renders, keyed by tag (`p`, `a`, `pre`, `h2`…),
   * over the MDX map's Once UI elements. A tag can map back to plain HTML
   * (`{ h1: "h3" }`).
   */
  components?: Partial<MdxComponents>;
  /**
   * Which image URLs load. The browser fetches an image without a click, so
   * text a model wrote could send what it knows to another server in an image's
   * address. By default only a path on the app's own site, without a query,
   * loads; an image on another site becomes a link with its alt text. A video or
   * YouTube URL never plays.
   *
   * @example allowImage={(src) => src.startsWith("https://cdn.example.com/")}
   */
  allowImage?: (src: string) => boolean;
  /**
   * `"m"`, an article's body text, or `"s"`, a chat message's: body-s in the
   * surrounding text's colour, its own line height and close spacing. Left
   * out, it follows the place it sits in (`"s"` inside `ChatMessage`), else `"m"`.
   */
  size?: ProseSize;
}

// The text elements at a chat message's size (`size="s"`).
const chatHeading = (as: MdxHeadingTag) => (props: Omit<MdxHeadingProps, "as">) => (
  <MdxHeading as={as} size="s" {...props} />
);
// Flagged so a quote still sets the paragraphs inside it as its own lines.
const ChatParagraph = Object.assign(
  (props: MdxParagraphProps) => <MdxParagraph size="s" {...props} />,
  { mdxParagraph: true },
);
const chatElements: Partial<MdxComponents> = {
  h1: chatHeading("h1"),
  h2: chatHeading("h2"),
  h3: chatHeading("h3"),
  h4: chatHeading("h4"),
  h5: chatHeading("h5"),
  h6: chatHeading("h6"),
  p: ChatParagraph,
  li: (props: MdxListItemProps) => <MdxListItem size="s" {...props} />,
  blockquote: (props: MdxBlockQuoteProps) => <MdxBlockQuote size="s" {...props} />,
  hr: (props: MdxHrProps) => <MdxHr size="s" {...props} />,
};

const Caret = () => <span className={styles.caret} aria-hidden="true" data-markdown-caret="" />;

type Render = {
  (tag: string, props: Record<string, unknown>, ...children: ReactNode[]): ReactNode;
  allowImage: (src: string) => boolean;
};

/**
 * A path on the app's own site and nothing else: no scheme, no other host
 * (`//host`, `/\host`), and no query, which could name a host to an image
 * proxy such as `/_next/image?url=`.
 */
function isOwnPath(src: string): boolean {
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.includes("?")) return false;
  try {
    return new URL(src, "https://own.invalid").origin === "https://own.invalid";
  } catch {
    return false;
  }
}

function renderInline(nodes: MarkdownInline[], render: Render, inLink = false): ReactNode[] {
  return nodes.map((node, index) => {
    const key = index;
    switch (node.type) {
      case "text":
        return node.value;
      case "break":
        return createElement("br", { key });
      case "code":
        return render("code", { key }, node.value);
      case "strong":
        return createElement("strong", { key }, ...renderInline(node.children, render, inLink));
      case "em":
        return createElement("em", { key }, ...renderInline(node.children, render, inLink));
      case "del":
        return createElement("del", { key }, ...renderInline(node.children, render, inLink));
      case "link":
        return node.href
          ? render(
              "a",
              { key, href: node.href, title: node.title },
              ...renderInline(node.children, render, true),
            )
          : createElement("span", { key }, ...renderInline(node.children, render));
      case "image":
        if (render.allowImage(node.src) && !isVideoUrl(node.src) && !youTubeId(node.src))
          return render("img", { key, src: node.src, alt: node.alt, title: node.title });
        // Its text is enough inside a link, which holds no other link, and for a
        // path here, which a router could prefetch without a click.
        return inLink || !/^https?:/i.test(node.src)
          ? node.alt
          : render("a", { key, href: node.src, title: node.title }, node.alt || node.src);
    }
    return null;
  });
}

function renderBlocks(
  blocks: MarkdownBlock[],
  render: Render,
  caret: boolean,
  tight = false,
): ReactNode[] {
  return blocks.map((block, index) => {
    const last = caret && index === blocks.length - 1;
    const end = last ? <Caret key="caret" /> : null;
    switch (block.type) {
      case "heading":
        return render(
          `h${block.level}`,
          { key: index },
          ...renderInline(block.children, render),
          end,
        );
      case "paragraph":
        return tight ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: a stream only appends, so a block keeps its position
          <span key={index}>
            {renderInline(block.children, render)}
            {end}
          </span>
        ) : (
          render("p", { key: index }, ...renderInline(block.children, render), end)
        );
      case "code":
        return [
          render(
            "pre",
            { key: index, "data-open": block.open || undefined },
            createElement(
              "code",
              { className: block.language ? `language-${block.language}` : undefined },
              block.value,
            ),
          ),
          // biome-ignore lint/suspicious/noArrayIndexKey: a stream only appends, so a block keeps its position
        ];
      case "blockquote":
        return render("blockquote", { key: index }, ...renderBlocks(block.children, render, last));
      case "list":
        return render(
          block.ordered ? "ol" : "ul",
          { key: index, start: block.ordered && block.start !== 1 ? block.start : undefined },
          ...block.items.map((item, itemIndex) =>
            render(
              "li",
              { key: itemIndex, className: block.tight ? styles.tight : undefined },
              ...renderBlocks(
                item,
                render,
                last && itemIndex === block.items.length - 1,
                block.tight,
              ),
            ),
          ),
        );
      case "table": {
        const cell = (tag: "th" | "td", content: MarkdownInline[], column: number) =>
          createElement(
            tag,
            {
              key: column,
              style: block.align[column] ? { textAlign: block.align[column] } : undefined,
            },
            ...renderInline(content, render),
          );
        return [
          render(
            "table",
            { key: index },
            createElement(
              "thead",
              { key: "head" },
              createElement(
                "tr",
                null,
                ...block.header.map((content, c) => cell("th", content, c)),
              ),
            ),
            createElement(
              "tbody",
              { key: "body" },
              ...block.rows.map((row, r) =>
                createElement("tr", { key: r }, ...row.map((content, c) => cell("td", content, c))),
              ),
            ),
          ),
          // biome-ignore lint/suspicious/noArrayIndexKey: a stream only appends, so a block keeps its position
        ];
      }
      case "hr":
        return [render("hr", { key: index }), end];
    }
    return null;
  });
}

/**
 * Markdown rendered with Once UI: headings, paragraphs, lists, quotes, code
 * blocks with copy, GFM tables, links and images, through the same element
 * map as MDX content. It never renders raw HTML and drops unsafe link targets,
 * and loads images only from the app's own site unless `allowImage` says
 * otherwise, so it is safe for text a model or a person wrote. No parser to install.
 *
 * ```tsx
 * <Markdown>{post.body}</Markdown>
 * ```
 */
export const Markdown = memo(function Markdown({
  children = "",
  streaming = false,
  caret = true,
  breaks,
  components,
  allowImage = isOwnPath,
  size,
  className,
  ...flex
}: MarkdownProps) {
  const inherited = useProseSize();
  const blocks = useMemo(
    () => parseMarkdown(children, { partial: streaming, breaks }),
    [children, streaming, breaks],
  );
  const prose = size ?? inherited;
  const map = useMemo(
    () => ({ ...mdxComponents, ...(prose === "s" ? chatElements : null), ...components }),
    [components, prose],
  );
  const render: Render = Object.assign(
    (tag: string, props: Record<string, unknown>, ...content: ReactNode[]) =>
      createElement((map[tag] ?? tag) as ElementType, props, ...content),
    { allowImage },
  );
  const showCaret = streaming && caret;

  return (
    <ProseSizeContext.Provider value={prose}>
      <Column
        fillWidth
        className={classNames(styles.markdown, className)}
        aria-busy={streaming || undefined}
        {...flex}
      >
        {renderBlocks(blocks, render, showCaret)}
        {showCaret && blocks.length === 0 ? <Caret /> : null}
      </Column>
    </ProseSizeContext.Provider>
  );
});

export interface StreamingMarkdownProps extends Omit<MarkdownProps, "streaming"> {
  /**
   * Whether more text is still coming. Defaults to `true`; pass
   * `useTextStream`'s `isStreaming` so the caret goes once the answer is done.
   */
  streaming?: boolean;
}

/**
 * Markdown that is still being written, such as an AI answer: a half-written
 * code fence, table, link or emphasis at the end never flashes as broken
 * syntax, and a caret follows the last character. Pair it with
 * `useTextStream` for an even reveal.
 *
 * ```tsx
 * const answer = useTextStream();
 * <StreamingMarkdown streaming={answer.isStreaming}>{answer.text}</StreamingMarkdown>
 * ```
 */
export function StreamingMarkdown({ streaming = true, ...props }: StreamingMarkdownProps) {
  return <Markdown streaming={streaming} {...props} />;
}
