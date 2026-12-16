/**
 * A small Markdown parser for text that arrives a few characters at a time:
 * an AI answer, a chat reply, a summary being written.
 *
 * It reads CommonMark's everyday blocks and GFM's tables, strikethrough and
 * bare URLs, into a tree `Markdown` renders through the MDX element map. It
 * never reads raw HTML (tags stay text) and keeps only safe link targets.
 *
 * With `partial`, the text is taken as unfinished, and what is half written
 * at its end is drawn as it will most likely end up, never as broken syntax:
 *
 * - an open code fence is a code block with what has arrived so far;
 * - a table waits until its header and delimiter rows are complete, and a
 *   row shows once its line ends;
 * - `[label](https://exa` shows `label` as text until the link closes;
 * - `**bold`, `_em`, `~~gone` and `` `code `` read as closed;
 * - a lone marker at the very end (`*`, `#`, `-`, a backtick) waits.
 */

// ─── Tree ───────────────────────────────────────────────────────────────────

export type MarkdownInline =
  | { type: "text"; value: string }
  | { type: "strong" | "em" | "del"; children: MarkdownInline[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string | null; title?: string; children: MarkdownInline[] }
  | { type: "image"; src: string; alt: string; title?: string }
  | { type: "break" };

export type MarkdownAlign = "left" | "center" | "right" | null;

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
  | { type: "paragraph"; children: MarkdownInline[] }
  | { type: "code"; language: string; value: string; open: boolean }
  | { type: "blockquote"; children: MarkdownBlock[] }
  | {
      type: "list";
      ordered: boolean;
      start: number;
      /** No blank line between or inside items: paragraphs render without their margins. */
      tight: boolean;
      items: MarkdownBlock[][];
    }
  | {
      type: "table";
      align: MarkdownAlign[];
      header: MarkdownInline[][];
      rows: MarkdownInline[][][];
    }
  | { type: "hr" };

export type ParseMarkdownOptions = {
  /** The text is still being written: draw a half-written end as it will end up. */
  partial?: boolean;
  /** A single newline inside a paragraph is a line break, as many chat apps read it. */
  breaks?: boolean;
};

// ─── Links ──────────────────────────────────────────────────────────────────

const SAFE_PROTOCOL = /^(https?:|mailto:|tel:)/i;
const HAS_PROTOCOL = /^[a-z][a-z0-9+.-]*:/i;

/**
 * The href Markdown may link to: http(s), mailto, tel, and relative paths or
 * fragments. Anything else (`javascript:`, `data:`, `vbscript:`) is `null`,
 * and the label renders as plain text.
 */
export function safeHref(raw: string): string | null {
  // Browsers drop control characters and whitespace inside a scheme
  // (`java\nscript:`), so the check reads the URL as they do.
  // biome-ignore lint/suspicious/noControlCharactersInRegex: stripping them is the point
  const url = raw.trim().replace(/[\u0000-\u001F\u007F\s]+/g, "");
  if (!url) return null;
  if (SAFE_PROTOCOL.test(url)) return url;
  if (HAS_PROTOCOL.test(url)) return null;
  return url;
}

const safeImageSrc = (raw: string) => {
  const url = safeHref(raw);
  return url && !/^(mailto|tel):/i.test(url) ? url : null;
};

// ─── Inline ─────────────────────────────────────────────────────────────────

const PUNCTUATION = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
const WORD = /[\p{L}\p{N}]/u;
const BARE_URL = /^(https?:\/\/|www\.)[^\s<]*[^\s<?!.,:;*_~'")\]]/i;

type InlineOptions = { close: boolean; breaks: boolean };

function pushAll(out: MarkdownInline[], nodes: MarkdownInline[]) {
  for (const node of nodes) {
    if (node.type === "text") pushText(out, node.value);
    else out.push(node);
  }
}

function pushText(out: MarkdownInline[], value: string) {
  if (!value) return;
  const last = out[out.length - 1];
  if (last?.type === "text") last.value += value;
  else out.push({ type: "text", value });
}

/** Finds the `]` that closes the `[` at `open`, skipping code spans and escapes. */
function closingBracket(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      const run = /^`+/.exec(src.slice(i))?.[0] ?? "";
      const end = src.indexOf(run, i + run.length);
      if (end !== -1) i = end + run.length - 1;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]" && --depth === 0) return i;
  }
  return -1;
}

/** Reads `(url "title")` at `open`; `end` is -1 while the `)` has not arrived. */
function linkTarget(src: string, open: number): { url: string; title?: string; end: number } {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")" && --depth === 0) {
      const inner = src.slice(open + 1, i).trim();
      const titled = /^(\S+)\s+(?:"([^"]*)"|'([^']*)')$/.exec(inner);
      const url = (titled ? titled[1] : inner).replace(/^<(.*)>$/, "$1");
      return { url, title: titled ? (titled[2] ?? titled[3]) : undefined, end: i };
    }
  }
  return { url: "", end: -1 };
}

function canOpen(src: string, i: number, run: string) {
  const before = src[i - 1] ?? " ";
  const after = src[i + run.length] ?? "";
  if (!after || /\s/.test(after)) return false;
  // `snake_case_name` is a word, not emphasis.
  if (run[0] === "_" && WORD.test(before)) return false;
  return true;
}

function findCloser(src: string, from: number, run: string): number {
  for (let i = from; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      const tick = /^`+/.exec(src.slice(i))?.[0] ?? "";
      const end = src.indexOf(tick, i + tick.length);
      if (end !== -1) i = end + tick.length - 1;
      continue;
    }
    if (ch === "[") {
      const close = closingBracket(src, i);
      if (close !== -1) i = close;
      continue;
    }
    if (src.startsWith(run, i)) {
      // A longer run of the same character is another delimiter: `**` does not close `*`.
      const next = src[i + run.length];
      const prev = src[i - 1];
      if (run.length === 1 && (next === run || prev === run)) continue;
      if (/\s/.test(prev ?? " ")) continue;
      if (run[0] === "_" && WORD.test(next ?? "")) continue;
      return i;
    }
  }
  return -1;
}

const EMPHASIS: Record<string, "strong" | "em" | "del"> = {
  "**": "strong",
  __: "strong",
  "~~": "del",
  "*": "em",
  _: "em",
};

/** Parses one block's inline text. With `close`, what is still open at the end reads as closed. */
export function parseInline(src: string, options: InlineOptions): MarkdownInline[] {
  const out: MarkdownInline[] = [];
  let i = 0;
  let text = "";
  const flush = () => {
    pushText(out, text);
    text = "";
  };

  while (i < src.length) {
    const ch = src[i];
    const rest = src.slice(i);
    const atEnd = (n: number) => i + n >= src.length;

    // Escapes.
    if (ch === "\\" && PUNCTUATION.test(src[i + 1] ?? "")) {
      text += src[i + 1];
      i += 2;
      continue;
    }

    // Line breaks: two trailing spaces, a backslash, or any newline with `breaks`.
    if (ch === "\n") {
      const hard = options.breaks || / {2,}$/.test(text) || text.endsWith("\\");
      text = text.replace(/ +$/, "");
      if (hard) {
        if (text.endsWith("\\")) text = text.slice(0, -1);
        flush();
        out.push({ type: "break" });
      } else text += " ";
      i++;
      continue;
    }

    // Code spans.
    if (ch === "`") {
      const run = /^`+/.exec(rest)?.[0] ?? "";
      const end = src.indexOf(run, i + run.length);
      if (end !== -1) {
        flush();
        let value = src.slice(i + run.length, end).replace(/\n/g, " ");
        if (/^ .*[^ ].* $/.test(value)) value = value.slice(1, -1);
        out.push({ type: "code", value });
        i = end + run.length;
        continue;
      }
      if (options.close) {
        flush();
        const value = src.slice(i + run.length).replace(/\n/g, " ");
        if (value) out.push({ type: "code", value });
        break;
      }
      text += run;
      i += run.length;
      continue;
    }

    // Images and links.
    if (ch === "[" || (ch === "!" && src[i + 1] === "[")) {
      const image = ch === "!";
      const open = image ? i + 1 : i;
      const close = closingBracket(src, open);
      if (close === -1) {
        if (options.close) {
          // `[label` mid-stream: the label reads as text until the link is whole.
          flush();
          if (!image) pushAll(out, parseInline(src.slice(open + 1), options));
          break;
        }
        text += image ? "![" : "[";
        i = open + 1;
        continue;
      }
      if (src[close + 1] === "(") {
        const target = linkTarget(src, close + 1);
        const label = src.slice(open + 1, close);
        if (target.end === -1 && options.close) {
          flush();
          if (!image) pushAll(out, parseInline(label, options));
          break;
        }
        if (target.end !== -1) {
          flush();
          if (image) {
            const srcUrl = safeImageSrc(target.url);
            if (srcUrl) out.push({ type: "image", src: srcUrl, alt: label, title: target.title });
            else pushText(out, label);
          } else {
            out.push({
              type: "link",
              href: safeHref(target.url),
              title: target.title,
              children: parseInline(label, { ...options, close: false }),
            });
          }
          i = target.end + 1;
          continue;
        }
      }
      if (options.close && atEnd(close - i + 1) && !image) {
        // `[label]` with its `(` not yet arrived.
        flush();
        pushAll(out, parseInline(src.slice(open + 1, close), options));
        break;
      }
      text += image ? "![" : "[";
      i = open + 1;
      continue;
    }

    // Autolinks: <https://…> and bare URLs.
    if (ch === "<") {
      const auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(rest);
      if (auto) {
        flush();
        out.push({
          type: "link",
          href: safeHref(auto[1]),
          children: [{ type: "text", value: auto[1].replace(/^mailto:/i, "") }],
        });
        i += auto[0].length;
        continue;
      }
    }
    if ((ch === "h" || ch === "w" || ch === "H" || ch === "W") && !WORD.test(src[i - 1] ?? "")) {
      const bare = BARE_URL.exec(rest);
      if (bare) {
        let url = bare[0];
        // A trailing `)` belongs to the URL only when it opened one: (see https://a.b/c).
        while (
          url.endsWith(")") &&
          (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)
        ) {
          url = url.slice(0, -1);
        }
        flush();
        out.push({
          type: "link",
          href: safeHref(/^www\./i.test(url) ? `https://${url}` : url),
          children: [{ type: "text", value: url }],
        });
        i += url.length;
        continue;
      }
    }

    // Emphasis and strikethrough.
    if (ch === "*" || ch === "_" || ch === "~") {
      const runMatch = /^(\*+|_+|~+)/.exec(rest)?.[0] ?? "";
      const run =
        ch === "~"
          ? runMatch.length >= 2
            ? "~~"
            : "~"
          : runMatch.length >= 3
            ? runMatch.slice(0, 3)
            : runMatch;
      if (run === "~") {
        text += "~";
        i++;
        continue;
      }
      if (run.length === 3) {
        // `***both***`: strong around em.
        const closer = canOpen(src, i, run) ? src.indexOf(run, i + 3) : -1;
        if (closer !== -1 || (options.close && canOpen(src, i, run))) {
          flush();
          const inner = src.slice(i + 3, closer === -1 ? undefined : closer);
          out.push({
            type: "strong",
            children: [{ type: "em", children: parseInline(inner, options) }],
          });
          if (closer === -1) break;
          i = closer + 3;
          continue;
        }
        text += run;
        i += 3;
        continue;
      }
      if (canOpen(src, i, run)) {
        const closer = findCloser(src, i + run.length, run);
        if (closer !== -1) {
          flush();
          out.push({
            type: EMPHASIS[run],
            children: parseInline(src.slice(i + run.length, closer), { ...options, close: false }),
          } as MarkdownInline);
          i = closer + run.length;
          continue;
        }
        if (options.close) {
          flush();
          out.push({
            type: EMPHASIS[run],
            children: parseInline(src.slice(i + run.length), options),
          } as MarkdownInline);
          break;
        }
      } else if (options.close && atEnd(run.length)) {
        // A marker at the very end: wait for what follows it.
        break;
      }
      text += run;
      i += run.length;
      continue;
    }

    text += ch;
    i++;
  }

  flush();
  return out;
}

// ─── Blocks ─────────────────────────────────────────────────────────────────

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)?.*$/;
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const BULLET = /^( {0,3})([-*+])([ \t]+|$)(.*)$/;
const ORDERED = /^( {0,3})(\d{1,9})([.)])([ \t]+|$)(.*)$/;
const DELIMITER = /^ {0,3}\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const BLANK = /^\s*$/;

const isTableRow = (line: string) => line.includes("|");

function cells(line: string): string[] {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1);
  const out: string[] = [];
  let cell = "";
  let code = false;
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === "\\" && row[i + 1] === "|") {
      cell += "|";
      i++;
    } else if (ch === "`") {
      code = !code;
      cell += ch;
    } else if (ch === "|" && !code) {
      out.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  out.push(cell.trim());
  return out;
}

function alignments(line: string): MarkdownAlign[] {
  return cells(line).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    return left && right ? "center" : right ? "right" : left ? "left" : null;
  });
}

function listMarker(line: string) {
  const bullet = BULLET.exec(line);
  if (bullet) {
    return {
      ordered: false,
      start: 1,
      bullet: bullet[2],
      indent: bullet[1].length + 1 + Math.max(1, Math.min(bullet[3].length, 4)),
      content: bullet[4],
    };
  }
  const ordered = ORDERED.exec(line);
  if (ordered) {
    return {
      ordered: true,
      start: Number(ordered[2]),
      bullet: ordered[3],
      indent:
        ordered[1].length + ordered[2].length + 1 + Math.max(1, Math.min(ordered[4].length, 4)),
      content: ordered[5],
    };
  }
  return null;
}

/** Whether `line` starts a block that ends the paragraph above it. */
function interrupts(line: string, next: string | undefined) {
  if (FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line)) return true;
  const marker = listMarker(line);
  // Only a list starting at 1 interrupts a paragraph, so "in 1984. The…" stays text.
  if (marker?.content.trim() && (!marker.ordered || marker.start === 1)) return true;
  if (isTableRow(line) && next !== undefined && DELIMITER.test(next) && next.includes("-"))
    return true;
  return false;
}

function stripIndent(line: string, width: number) {
  let i = 0;
  let col = 0;
  while (i < line.length && col < width && (line[i] === " " || line[i] === "\t")) {
    col += line[i] === "\t" ? 4 - (col % 4) : 1;
    i++;
  }
  return line.slice(i);
}

const indentOf = (line: string) => (/^[ \t]*/.exec(line)?.[0] ?? "").replace(/\t/g, "    ").length;

type BlockContext = { partial: boolean; breaks: boolean; lastLineOpen: boolean };

/**
 * Parses `lines` into blocks. `lastLineOpen` says the final line has not ended
 * yet (no newline after it), which is where half-written syntax can sit.
 */
function parseBlocks(lines: string[], ctx: BlockContext): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const last = lines.length - 1;
  const inline = (src: string, open: boolean) =>
    parseInline(src, { close: ctx.partial && open, breaks: ctx.breaks });
  let i = 0;

  while (i <= last) {
    const line = lines[i];
    const isOpenLine = ctx.partial && ctx.lastLineOpen && i === last;

    if (BLANK.test(line)) {
      i++;
      continue;
    }

    // A half-written marker on the open line waits: "#", "-", "1.", "`", "``", "|", ">".
    if (
      isOpenLine &&
      /^ {0,3}(#{1,6}|[-*+_]{1,2}|\d{1,9}[.)]?|`{1,2}|~{1,2}|\||>)\s*$/.test(line)
    ) {
      i++;
      continue;
    }

    // Fenced code.
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1];
      const language = isOpenLine ? "" : (fence[2] ?? "");
      const body: string[] = [];
      let j = i + 1;
      let closed = false;
      const indent = indentOf(line);
      while (j <= last) {
        const closing = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`);
        if (
          closing.test(lines[j]) &&
          !(ctx.partial && ctx.lastLineOpen && j === last && lines[j].trim().length < marker.length)
        ) {
          closed = true;
          break;
        }
        body.push(stripIndent(lines[j], indent));
        j++;
      }
      // A closing fence still being typed (`` `` `` at the end) is not code.
      if (
        !closed &&
        ctx.partial &&
        ctx.lastLineOpen &&
        body.length &&
        /^ {0,3}[`~]{1,}\s*$/.test(body[body.length - 1])
      ) {
        const tail = body[body.length - 1].trim();
        if (tail[0] === marker[0]) body.pop();
      }
      blocks.push({ type: "code", language, value: body.join("\n"), open: !closed });
      i = closed ? j + 1 : j;
      continue;
    }

    // Headings.
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        children: inline(heading[2] ?? "", isOpenLine),
      });
      i++;
      continue;
    }

    // Thematic break. On the open line `--` could still become a table delimiter or text.
    if (RULE.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Block quotes.
    if (QUOTE.test(line)) {
      const body: string[] = [];
      let j = i;
      while (j <= last) {
        if (QUOTE.test(lines[j])) body.push(lines[j].replace(QUOTE, ""));
        else if (
          !BLANK.test(lines[j]) &&
          body.length &&
          !BLANK.test(body[body.length - 1]) &&
          !interrupts(lines[j], lines[j + 1])
        )
          body.push(lines[j]); // lazy continuation
        else break;
        j++;
      }
      blocks.push({
        type: "blockquote",
        children: parseBlocks(body, { ...ctx, lastLineOpen: ctx.lastLineOpen && j - 1 === last }),
      });
      i = j;
      continue;
    }

    // Lists.
    const marker = listMarker(line);
    if (marker) {
      const items: MarkdownBlock[][] = [];
      let tight = true;
      let j = i;
      let current = marker;
      while (current) {
        const body = [current.content];
        let k = j + 1;
        let sawBlank = false;
        while (k <= last) {
          const next = lines[k];
          if (BLANK.test(next)) {
            sawBlank = true;
            body.push("");
            k++;
            continue;
          }
          if (indentOf(next) >= current.indent) {
            if (sawBlank) tight = false;
            body.push(stripIndent(next, current.indent));
            sawBlank = false;
            k++;
            continue;
          }
          if (sawBlank) break;
          const nextMarker = listMarker(next);
          if (nextMarker || interrupts(next, lines[k + 1])) break;
          body.push(next.trim()); // lazy continuation of the item's paragraph
          k++;
        }
        let trailingBlank = false;
        while (body.length && BLANK.test(body[body.length - 1])) {
          body.pop();
          trailingBlank = true;
        }
        const itemOpen = ctx.lastLineOpen && k - 1 === last;
        items.push(parseBlocks(body, { ...ctx, lastLineOpen: itemOpen }));
        j = k;
        // Blank lines between items make the list loose.
        let n = j;
        while (n <= last && BLANK.test(lines[n])) n++;
        const following = n <= last ? listMarker(lines[n]) : null;
        if (
          following &&
          following.ordered === marker.ordered &&
          following.bullet === marker.bullet &&
          indentOf(lines[n]) < current.indent
        ) {
          if (n > j || trailingBlank) tight = false;
          j = n;
          current = following;
        } else break;
      }
      // An item whose marker has arrived but nothing after it yet stays out of view.
      while (items.length && items[items.length - 1].length === 0 && ctx.partial) items.pop();
      if (items.length) {
        blocks.push({ type: "list", ordered: marker.ordered, start: marker.start, tight, items });
      }
      i = j;
      continue;
    }

    // Tables: a header row and a delimiter row with as many cells.
    if (isTableRow(line)) {
      const delimiter = lines[i + 1];
      const delimiterDone = !(ctx.partial && ctx.lastLineOpen && i + 1 === last);
      if (
        delimiter !== undefined &&
        DELIMITER.test(delimiter) &&
        delimiter.includes("-") &&
        delimiterDone &&
        cells(delimiter).length === cells(line).length
      ) {
        const header = cells(line);
        const align = alignments(delimiter);
        const rows: MarkdownInline[][][] = [];
        let j = i + 2;
        while (j <= last && isTableRow(lines[j]) && !BLANK.test(lines[j])) {
          // The row being written shows once its line ends.
          if (ctx.partial && ctx.lastLineOpen && j === last) {
            j++;
            break;
          }
          const row = cells(lines[j]);
          rows.push(header.map((_, c) => inline(row[c] ?? "", false)));
          j++;
        }
        blocks.push({
          type: "table",
          align,
          header: header.map((cell) => inline(cell, false)),
          rows,
        });
        i = j;
        continue;
      }
      // A header row whose delimiter is still on its way: hold both back.
      if (
        ctx.partial &&
        ctx.lastLineOpen &&
        line.trim().startsWith("|") &&
        (i === last || (i + 1 === last && /^ {0,3}\|?[\s:|-]*$/.test(lines[i + 1])))
      ) {
        break;
      }
    }

    // Paragraphs.
    const body = [line];
    let j = i + 1;
    while (j <= last && !BLANK.test(lines[j]) && !interrupts(lines[j], lines[j + 1])) {
      // In a stream, a table's header row can't interrupt yet: its delimiter hasn't come.
      if (ctx.partial && ctx.lastLineOpen && j === last && lines[j].trim().startsWith("|")) break;
      body.push(lines[j]);
      j++;
    }
    const open = ctx.lastLineOpen && j - 1 === last;
    const children = inline(body.join("\n").trim(), open);
    if (children.length) blocks.push({ type: "paragraph", children });
    i = j;
  }

  return blocks;
}

/**
 * Parses Markdown into blocks. Raw HTML is read as text, and links keep only
 * safe targets (`safeHref`).
 *
 * ```ts
 * parseMarkdown("**Done**: three files", { partial: true });
 * ```
 */
export function parseMarkdown(source: string, options: ParseMarkdownOptions = {}): MarkdownBlock[] {
  const normalized = source.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const lastLineOpen = !normalized.endsWith("\n");
  if (!lastLineOpen) lines.pop();
  return parseBlocks(lines, {
    partial: options.partial ?? false,
    breaks: options.breaks ?? false,
    lastLineOpen,
  });
}
