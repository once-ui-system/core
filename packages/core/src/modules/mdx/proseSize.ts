"use client";

import { createContext, useContext } from "react";

/**
 * How large Markdown and the MDX elements set their text. `"m"` is an article
 * (body-m, loose lines); `"s"` is a chat message (body-s, the bubble's own
 * colour and line height, close spacing). `ChatMessage` sets `"s"` for what is
 * inside it, so `<Markdown>` in a bubble reads like the bubble's own text.
 * Kept to React alone, so the chat module can set it without the MDX map.
 */
export type ProseSize = "m" | "s";

export const ProseSizeContext = createContext<ProseSize>("m");

export const useProseSize = () => useContext(ProseSizeContext);
