"use client";

import { createContext } from "react";

/**
 * True around content a model or a visitor wrote (`Markdown`, the runtime
 * catalog). Its links open when someone presses them and request nothing
 * before that, so a router adapter must not prefetch them: next/link does so
 * for every link that scrolls into view, route handlers included.
 *
 * The router adapter reads it, rather than a `prefetch` prop passed through
 * `Link`, so nothing reaches the DOM of an adapter that renders a plain `<a>`.
 *
 * Internal: not exported from the package.
 */
export const QuietLinksContext = createContext(false);
