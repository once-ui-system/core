"use client";

import { A2uiSurface } from "@a2ui/react";
import { MessageProcessor } from "@a2ui/web_core";
import { useEffect, useMemo, useRef } from "react";
import { ONCE_A2UI_CATALOG_ID, onceA2uiCatalog } from "./a2ui.js";

/** What an A2UI button sends: its action, as `@a2ui/web_core` hands it over. */
export interface A2uiAction {
  name?: unknown;
  userMessage?: unknown;
  context?: unknown;
}

/**
 * An A2UI action as the person's next chat message: the action's
 * `userMessage` (or its name), then one `label: value` line per field the
 * interface sent along, so the model reads what was picked and typed.
 */
export function a2uiReply(action: A2uiAction, maxLength = 2000): string {
  const head =
    typeof action.userMessage === "string" && action.userMessage.trim()
      ? action.userMessage.trim()
      : typeof action.name === "string"
        ? action.name.trim()
        : "";
  const lines: string[] = [];
  const walk = (value: unknown, label: string) => {
    if (Array.isArray(value)) {
      if (value.length) lines.push(`${label}: ${value.map(String).join(", ")}`);
    } else if (value !== null && typeof value === "object") {
      for (const [key, inner] of Object.entries(value))
        walk(inner, label ? `${label} ${key}` : key);
    } else if (value !== undefined && value !== null && value !== "") {
      lines.push(`${label}: ${String(value)}`);
    }
  };
  walk(action.context, "");
  return [head, ...lines].filter(Boolean).join("\n").slice(0, maxLength);
}

export interface A2uiAnswerProps {
  /** Unique per interface on the page: the A2UI surface id. */
  surfaceId: string;
  /** The A2UI v1.0 component list the model sent (`updateComponents`). */
  components: unknown[];
  /** The surface's data model (`updateDataModel` at `/`). */
  data?: Record<string, unknown>;
  /**
   * Called with the reply text when a button in the interface fires, to send
   * as the person's next message. Pass `null` once the interface is no longer
   * the open question: its buttons then do nothing.
   */
  onReply: ((text: string, action: A2uiAction) => void) | null;
  /**
   * Called when the interface doesn't pass the catalog's check (a model can
   * send a prop that doesn't exist). The answer then draws nothing instead of
   * breaking the chat; show the text reply, or ask the model again.
   */
  onError?: (error: unknown) => void;
}

/**
 * A rich answer: an interface the model composed in A2UI v1.0, drawn with
 * Once UI's catalog inside a chat. Fields keep their values in the surface's
 * own data model; a button's action comes back through `onReply` as text.
 * Put it in a `ChatMessage` (as its children or `attachments`), loaded with
 * `React.lazy` or `next/dynamic` so a chat without rich answers ships none
 * of the renderer. Needs the optional peers `@a2ui/react` and
 * `@a2ui/web_core`.
 */
export function A2uiAnswer({ surfaceId, components, data, onReply, onError }: A2uiAnswerProps) {
  // The processor outlives renders; the latest onReply is read at press time.
  const reply = useRef(onReply);
  useEffect(() => {
    reply.current = onReply;
  }, [onReply]);

  const report = useRef(onError);
  report.current = onError;

  const drawn = useMemo(() => {
    const processor = new MessageProcessor([onceA2uiCatalog] as never, (action: unknown) => {
      const text = a2uiReply(action as A2uiAction);
      if (text) reply.current?.(text, action as A2uiAction);
    });
    try {
      processor.processMessages([
        { version: "1.0", createSurface: { surfaceId, catalogId: ONCE_A2UI_CATALOG_ID } },
        { version: "1.0", updateComponents: { surfaceId, components } },
        { version: "1.0", updateDataModel: { surfaceId, path: "/", value: data ?? {} } },
      ] as never);
      return { surface: processor.model.surfacesMap.get(surfaceId) ?? null, error: null };
    } catch (error: unknown) {
      return { surface: null, error };
    }
  }, [surfaceId, components, data]);

  useEffect(() => {
    if (drawn.error) report.current?.(drawn.error);
  }, [drawn]);

  const { surface } = drawn;

  return surface ? <A2uiSurface surface={surface as never} /> : null;
}
