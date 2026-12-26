import { createContext } from "react";

/**
 * How large Markdown sets its text, as on the web: `"m"` is an article, `"s"`
 * a chat message. `ChatMessage` sets `"s"` for what is inside it.
 */
export type ProseSize = "m" | "s";

export const ProseSizeContext = createContext<ProseSize>("m");
