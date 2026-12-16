import { act, renderHook, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { useTextStream } from "../hooks/useTextStream";

const encoder = new TextEncoder();

function streamOf(chunks: string[], delay = 0) {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const chunk of chunks) {
        if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

describe("useTextStream", () => {
  it("reads a plain text response", async () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useTextStream({ pace: "instant", onDone }));
    act(() => result.current.start(new Response(streamOf(["Hel", "lo ", "wörld"]))));
    await waitFor(() => expect(result.current.status).toBe("done"));
    expect(result.current.text).toBe("Hello wörld");
    expect(result.current.isStreaming).toBe(false);
    expect(onDone).toHaveBeenCalledWith("Hello wörld");
  });

  it("reads server-sent events by content type, Anthropic and OpenAI shapes alike", async () => {
    const events = [
      'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi"}}\n\n',
      ": heartbeat\n\n",
      'data: {"delta":" there"}\n',
      "\ndata: [DONE]\n\n",
      'data: {"delta":"ignored"}\n\n',
    ];
    const onEvent = vi.fn();
    const { result } = renderHook(() => useTextStream({ pace: "instant", onEvent }));
    act(() =>
      result.current.start(
        new Response(streamOf(events), { headers: { "content-type": "text/event-stream" } }),
      ),
    );
    await waitFor(() => expect(result.current.status).toBe("done"));
    expect(result.current.text).toBe("Hi there");
    expect(onEvent).toHaveBeenCalledTimes(3);
  });

  it("reads NDJSON with a custom delta and passes other events on", async () => {
    const lines = [
      '{"t":"text","d":"one "}\n{"t":"tool","name":"search"}\n',
      '{"t":"text","d":"two"}',
    ];
    const onEvent = vi.fn();
    const { result } = renderHook(() =>
      useTextStream({
        pace: "instant",
        format: "ndjson",
        delta: (event) =>
          (event as { t: string }).t === "text" ? (event as { d: string }).d : null,
        onEvent,
      }),
    );
    act(() => result.current.start(streamOf(lines)));
    await waitFor(() => expect(result.current.status).toBe("done"));
    expect(result.current.text).toBe("one two");
    expect(onEvent).toHaveBeenCalledWith({ t: "tool", name: "search" });
  });

  it("reads an async iterable and reveals it evenly, word by word", async () => {
    async function* words() {
      yield "The quick brown fox jumps over the lazy dog.";
    }
    const seen: string[] = [];
    const { result } = renderHook(() => useTextStream());
    act(() => result.current.start(words()));
    await waitFor(
      () => {
        seen.push(result.current.text);
        expect(result.current.text).toBe("The quick brown fox jumps over the lazy dog.");
      },
      { timeout: 2000, interval: 5 },
    );
    const partials = seen.filter((text) => text && text.length < 44);
    // It arrived in one chunk but showed in steps, never mid-word.
    expect(partials.length).toBeGreaterThan(0);
    const full = "The quick brown fox jumps over the lazy dog.";
    for (const text of partials) expect(full[text.length] === " " || text.endsWith(" ")).toBe(true);
    await waitFor(() => expect(result.current.isStreaming).toBe(false));
  });

  it("stops, keeping what arrived, and retries from empty", async () => {
    let calls = 0;
    const factory = vi.fn((signal: AbortSignal) => {
      calls++;
      return new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode(`try ${calls} `));
          signal.addEventListener("abort", () => controller.error(new Error("aborted")));
        },
      });
    });
    const { result } = renderHook(() => useTextStream({ pace: "instant" }));
    act(() => result.current.start(factory));
    await waitFor(() => expect(result.current.text).toBe("try 1 "));
    act(() => result.current.stop());
    expect(result.current.status).toBe("stopped");
    expect(result.current.error).toBeNull();
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.text).toBe("try 2 "));
    expect(factory).toHaveBeenCalledTimes(2);
    expect(factory.mock.calls[1][0].aborted).toBe(false);
  });

  it("reports a failed response and keeps the text before it", async () => {
    const onError = vi.fn();
    const { result } = renderHook(() => useTextStream({ pace: "instant", onError }));
    act(() => result.current.start(new Response("nope", { status: 500 })));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error?.message).toContain("500");
    expect(onError).toHaveBeenCalled();
  });

  it("takes text by hand with append and finish", async () => {
    const { result } = renderHook(() => useTextStream({ pace: "instant" }));
    act(() => result.current.append("Hello"));
    expect(result.current.status).toBe("streaming");
    act(() => result.current.append(", world"));
    act(() => result.current.finish());
    expect(result.current.text).toBe("Hello, world");
    expect(result.current.status).toBe("done");
    act(() => result.current.reset());
    expect(result.current.text).toBe("");
    expect(result.current.status).toBe("idle");
  });

  it("keeps revealing after Strict Mode remounts it mid-reveal", async () => {
    // Strict Mode mounts, unmounts and mounts again: the frame the first
    // append asked for is cancelled, and the next append must ask again.
    const { result } = renderHook(
      () => {
        const stream = useTextStream();
        const { append } = stream;
        useEffect(() => append("Hello there"), [append]);
        return stream;
      },
      { reactStrictMode: true },
    );
    await waitFor(() => expect(result.current.text).toContain("Hello there"));
  });
});
