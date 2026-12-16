"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion.js";

/** What `useTextStream` can read. */
export type TextStreamSource =
  | Response
  | ReadableStream<Uint8Array | string>
  | AsyncIterable<string | Uint8Array>
  | string;

/** A source, or a function that makes one, so `retry()` can start it again. */
export type TextStreamInput =
  | TextStreamSource
  | ((signal: AbortSignal) => TextStreamSource | Promise<TextStreamSource>);

export type TextStreamFormat = "text" | "sse" | "ndjson";

export type TextStreamStatus = "idle" | "streaming" | "done" | "stopped" | "error";

/** One server-sent event, as `delta` receives it in `"sse"` format. */
export type TextStreamEvent = { event?: string; data: string; id?: string };

export interface UseTextStreamOptions {
  /**
   * How a byte stream is read: `"text"` as it comes, `"sse"` as server-sent
   * events, `"ndjson"` as one JSON value per line. Leave it out and a
   * `Response` is read by its content type (`text/event-stream`,
   * `application/x-ndjson`), anything else as text.
   */
  format?: TextStreamFormat;
  /**
   * Picks the text out of one SSE event or NDJSON value; `null` or
   * `undefined` adds nothing (a tool event, a heartbeat). By default a JSON
   * payload gives its `delta.text`, `delta`, `text` or `content` string, an
   * SSE `data: [DONE]` ends the stream, and any other data is the text itself.
   */
  delta?: (event: unknown) => string | null | undefined;
  /** Every parsed event or value, text or not, for tool calls and metadata. */
  onEvent?: (event: unknown) => void;
  /**
   * How the text is revealed. `"smooth"` (the default) at an even pace that
   * speeds up as text piles up, so bursty chunks read like steady writing;
   * `"instant"` as it arrives; a number for a fixed minimum of characters per
   * second. Reduced motion is always `"instant"`.
   */
  pace?: "smooth" | "instant" | number;
  /**
   * Reveal by `"word"` (the default) so half a word never shows, or by
   * `"char"`.
   */
  by?: "word" | "char";
  /** Called once the whole text is in and shown. */
  onDone?: (text: string) => void;
  /** Called when reading fails. A `stop()` is not an error. */
  onError?: (error: Error) => void;
}

export interface TextStream {
  /** The text revealed so far: render this. */
  text: string;
  /** Everything received so far, ahead of `text` while it is revealing. */
  received: string;
  status: TextStreamStatus;
  /** Text is still arriving or still being revealed: keep the caret. */
  isStreaming: boolean;
  error: Error | null;
  /** Reads a source, replacing any stream in progress. */
  start: (input: TextStreamInput) => void;
  /** Stops reading. What has arrived stays and shows at once. */
  stop: () => void;
  /** Starts the last source again from empty. Works when `start` got a function. */
  retry: () => void;
  /** Adds text by hand, for an app that reads its own stream. Sets `status` to `"streaming"`. */
  append: (delta: string) => void;
  /** Marks a hand-fed stream complete, after the last `append`. */
  finish: () => void;
  /** Clears everything back to `"idle"`. */
  reset: () => void;
}

const DONE = Symbol("done");

function defaultDelta(event: unknown): string | null | typeof DONE {
  if (typeof event === "string") return event;
  if (event && typeof event === "object") {
    const sse = event as Partial<TextStreamEvent>;
    if (
      typeof sse.data === "string" &&
      Object.keys(event).every((key) => key === "data" || key === "event" || key === "id")
    ) {
      if (sse.data.trim() === "[DONE]") return DONE;
      try {
        return defaultDelta(JSON.parse(sse.data));
      } catch {
        return sse.data;
      }
    }
    const record = event as Record<string, unknown>;
    const delta = record.delta as unknown;
    if (
      delta &&
      typeof delta === "object" &&
      typeof (delta as { text?: unknown }).text === "string"
    ) {
      return (delta as { text: string }).text;
    }
    for (const key of ["delta", "text", "content"]) {
      if (typeof record[key] === "string") return record[key] as string;
    }
  }
  return null;
}

async function* chunksOf(
  source: Exclude<TextStreamSource, string>,
  signal: AbortSignal,
): AsyncGenerator<string, void, undefined> {
  const decoder = new TextDecoder();
  const decode = (chunk: string | Uint8Array) =>
    typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });

  if (typeof Response !== "undefined" && source instanceof Response) {
    if (!source.ok) throw new Error(`The stream answered ${source.status}`);
    if (!source.body) throw new Error("The response has no body");
    yield* chunksOf(source.body, signal);
    return;
  }
  if (typeof (source as ReadableStream).getReader === "function") {
    const reader = (source as ReadableStream<Uint8Array | string>).getReader();
    const cancel = () => reader.cancel().catch(() => {});
    signal.addEventListener("abort", cancel, { once: true });
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done || signal.aborted) break;
        yield decode(value);
      }
    } finally {
      signal.removeEventListener("abort", cancel);
      reader.releaseLock?.();
    }
  } else {
    for await (const chunk of source as AsyncIterable<string | Uint8Array>) {
      if (signal.aborted) break;
      yield decode(chunk);
    }
  }
  const tail = decoder.decode();
  if (tail) yield tail;
}

function formatOf(source: TextStreamSource, format?: TextStreamFormat): TextStreamFormat {
  if (format) return format;
  if (typeof Response !== "undefined" && source instanceof Response) {
    const type = source.headers.get("content-type") ?? "";
    if (type.includes("text/event-stream")) return "sse";
    if (type.includes("ndjson") || type.includes("jsonl")) return "ndjson";
  }
  return "text";
}

/** Splits a text stream into SSE events or NDJSON values. */
function* framesOf(buffer: { value: string }, format: TextStreamFormat, flush: boolean) {
  if (format === "ndjson") {
    const lines = buffer.value.split(/\r?\n/);
    buffer.value = flush ? "" : (lines.pop() ?? "");
    for (const line of lines) if (line.trim()) yield JSON.parse(line) as unknown;
    return;
  }
  const blocks = buffer.value.split(/\r?\n\r?\n/);
  buffer.value = flush ? "" : (blocks.pop() ?? "");
  for (const block of blocks) {
    const event: TextStreamEvent = { data: "" };
    const data: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (!line || line.startsWith(":")) continue;
      const colon = line.indexOf(":");
      const field = colon === -1 ? line : line.slice(0, colon);
      const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
      if (field === "data") data.push(value);
      else if (field === "event") event.event = value;
      else if (field === "id") event.id = value;
    }
    if (!data.length) continue;
    event.data = data.join("\n");
    yield event;
  }
}

const frame = (callback: (time: number) => void) =>
  typeof requestAnimationFrame === "function"
    ? requestAnimationFrame(callback)
    : (setTimeout(() => callback(Date.now()), 16) as unknown as number);
const cancelFrame = (id: number) =>
  typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id);

/** The next reveal point at or after `target`: the end of a word, or `target` itself. */
function boundary(text: string, target: number, by: "word" | "char", complete: boolean) {
  let end = Math.min(target, text.length);
  // Never split a surrogate pair.
  if (end < text.length && /[\uDC00-\uDFFF]/.test(text[end])) end++;
  if (by === "char" || end >= text.length) return end;
  const space = text.slice(end).search(/\s/);
  // The last word shows whole once nothing more is coming; a long run with
  // no space (a URL, a code line) reveals by character.
  if (space === -1) return complete && text.length - end <= 16 ? text.length : end;
  return space <= 16 ? end + space : end;
}

/**
 * Reads streamed text (a `fetch` response, SSE, NDJSON, a `ReadableStream` or
 * any async iterable) and reveals it at an even pace, so an AI answer reads
 * like steady writing instead of arriving in bursts.
 *
 * ```tsx
 * const answer = useTextStream();
 * const ask = (prompt: string) =>
 *   answer.start((signal) => fetch("/api/chat", { method: "POST", body: prompt, signal }));
 *
 * <StreamingMarkdown streaming={answer.isStreaming}>{answer.text}</StreamingMarkdown>
 * <Button onClick={answer.stop}>Stop</Button>
 * ```
 *
 * An app that parses its own stream feeds it with `append(delta)` and
 * `finish()`, and still gets the even reveal.
 */
export function useTextStream(options: UseTextStreamOptions = {}): TextStream {
  const { prefersReducedMotion } = useReducedMotion();
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const instant = prefersReducedMotion || options.pace === "instant";
  const instantRef = useRef(instant);
  instantRef.current = instant;

  const [text, setText] = useState("");
  const [received, setReceived] = useState("");
  const [status, setStatus] = useState<TextStreamStatus>("idle");
  const [error, setError] = useState<Error | null>(null);

  const receivedRef = useRef("");
  const shownRef = useRef(0);
  const carryRef = useRef(0);
  const statusRef = useRef<TextStreamStatus>("idle");
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<TextStreamInput | null>(null);
  const doneCalledRef = useRef(false);

  const setStatusBoth = useCallback((next: TextStreamStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const maybeDone = useCallback(() => {
    if (
      statusRef.current === "done" &&
      shownRef.current >= receivedRef.current.length &&
      !doneCalledRef.current
    ) {
      doneCalledRef.current = true;
      optionsRef.current.onDone?.(receivedRef.current);
    }
  }, []);

  const tick = useCallback(
    (time: number) => {
      frameRef.current = null;
      const full = receivedRef.current;
      const shown = shownRef.current;
      if (shown >= full.length) {
        lastTimeRef.current = null;
        maybeDone();
        return;
      }
      const last = lastTimeRef.current ?? time - 16;
      const seconds = Math.min(Math.max(time - last, 0), 100) / 1000;
      lastTimeRef.current = time;
      const backlog = full.length - shown;
      const pace = optionsRef.current.pace;
      const minimum = typeof pace === "number" ? pace : 45;
      // Drains what has piled up in about a quarter of a second, and faster
      // once nothing more is coming, so the reveal never lags the stream.
      const drain = statusRef.current === "streaming" ? 4 : 10;
      const rate = Math.max(minimum, backlog * drain);
      carryRef.current += rate * seconds;
      const step = Math.floor(carryRef.current);
      if (step > 0) {
        carryRef.current -= step;
        const next = boundary(
          full,
          shown + step,
          optionsRef.current.by ?? "word",
          statusRef.current !== "streaming",
        );
        shownRef.current = next;
        setText(full.slice(0, next));
      }
      frameRef.current = frame(tick);
    },
    [maybeDone],
  );

  const schedule = useCallback(() => {
    if (instantRef.current) {
      shownRef.current = receivedRef.current.length;
      setText(receivedRef.current);
      maybeDone();
      return;
    }
    if (frameRef.current == null) frameRef.current = frame(tick);
  }, [tick, maybeDone]);

  const push = useCallback(
    (delta: string) => {
      if (!delta) return;
      receivedRef.current += delta;
      setReceived(receivedRef.current);
      schedule();
    },
    [schedule],
  );

  const clear = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (frameRef.current != null) cancelFrame(frameRef.current);
    frameRef.current = null;
    lastTimeRef.current = null;
    carryRef.current = 0;
    receivedRef.current = "";
    shownRef.current = 0;
    doneCalledRef.current = false;
    setText("");
    setReceived("");
    setError(null);
  }, []);

  const start = useCallback(
    (input: TextStreamInput) => {
      clear();
      inputRef.current = input;
      const controller = new AbortController();
      abortRef.current = controller;
      setStatusBoth("streaming");

      (async () => {
        try {
          const source = typeof input === "function" ? await input(controller.signal) : input;
          if (controller.signal.aborted) return;
          if (typeof source === "string") {
            push(source);
          } else {
            const format = formatOf(source, optionsRef.current.format);
            const buffer = { value: "" };
            const take = (event: unknown) => {
              optionsRef.current.onEvent?.(event);
              const pick = optionsRef.current.delta;
              const delta = pick ? pick(event) : defaultDelta(event);
              if (delta === DONE) return true;
              if (typeof delta === "string") push(delta);
              return false;
            };
            let ended = false;
            for await (const chunk of chunksOf(source, controller.signal)) {
              if (format === "text") {
                push(chunk);
                continue;
              }
              buffer.value += chunk;
              for (const event of framesOf(buffer, format, false)) {
                if (take(event)) ended = true;
              }
              if (ended) break;
            }
            if (!ended && format !== "text" && buffer.value.trim()) {
              for (const event of framesOf(buffer, format, true)) take(event);
            }
          }
          if (controller.signal.aborted) return;
          abortRef.current = null;
          setStatusBoth("done");
          schedule();
        } catch (caught) {
          if (controller.signal.aborted) return;
          const failure = caught instanceof Error ? caught : new Error(String(caught));
          abortRef.current = null;
          setError(failure);
          setStatusBoth("error");
          // What arrived before the failure stays on screen.
          shownRef.current = receivedRef.current.length;
          setText(receivedRef.current);
          optionsRef.current.onError?.(failure);
        }
      })();
    },
    [clear, push, schedule, setStatusBoth],
  );

  const stop = useCallback(() => {
    if (statusRef.current !== "streaming") return;
    abortRef.current?.abort();
    abortRef.current = null;
    if (frameRef.current != null) cancelFrame(frameRef.current);
    frameRef.current = null;
    shownRef.current = receivedRef.current.length;
    setText(receivedRef.current);
    setStatusBoth("stopped");
  }, [setStatusBoth]);

  const retry = useCallback(() => {
    if (inputRef.current && typeof inputRef.current === "function") start(inputRef.current);
  }, [start]);

  const append = useCallback(
    (delta: string) => {
      if (statusRef.current !== "streaming") {
        if (statusRef.current !== "idle") clear();
        setStatusBoth("streaming");
      }
      push(delta);
    },
    [clear, push, setStatusBoth],
  );

  const finish = useCallback(() => {
    if (statusRef.current !== "streaming") return;
    setStatusBoth("done");
    schedule();
  }, [schedule, setStatusBoth]);

  const reset = useCallback(() => {
    clear();
    inputRef.current = null;
    setStatusBoth("idle");
  }, [clear, setStatusBoth]);

  // Switching to reduced motion mid-reply shows the rest at once.
  useEffect(() => {
    if (instant && shownRef.current < receivedRef.current.length) schedule();
  }, [instant, schedule]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (frameRef.current != null) cancelFrame(frameRef.current);
      // Strict Mode (and a remount mid-reveal) runs this and then mounts again:
      // a stale id here would make schedule() think a frame is still coming.
      frameRef.current = null;
      lastTimeRef.current = null;
    },
    [],
  );

  const revealing = text.length < received.length;
  return {
    text,
    received,
    status,
    isStreaming: status === "streaming" || (revealing && status === "done"),
    error,
    start,
    stop,
    retry,
    append,
    finish,
    reset,
  };
}
