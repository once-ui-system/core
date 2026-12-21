"use client";

import { createContext, type ReactNode, useContext } from "react";

/** What an `EmptyState` is about: nothing yet, something broke, a missing page, no network, no access. */
export type StateKind = "empty" | "error" | "notFound" | "offline" | "denied";

/** The size of the `EmptyState` asking: `s` in a list or table, `m` in a panel, `l` for a page. */
export type StateArtSize = "s" | "m" | "l";

/** Draws the picture above an `EmptyState` for its kind and size, or `null` for the plain icon. */
export type StateArt = (kind: StateKind, size: StateArtSize) => ReactNode;

const StateArtContext = createContext<StateArt | null>(null);

export interface StateArtProviderProps {
  /**
   * The app's picture for every empty, error, not-found, offline and no-access
   * state: usually its mascot with a mood per kind (`mascotStateArt`). Return
   * `null` for a kind to keep the plain icon there.
   */
  art: StateArt | null;
  children: ReactNode;
}

/**
 * Gives every `EmptyState` below it the app's own picture, so empty lists,
 * error boundaries and the 404 page show the app's mascot without each page
 * passing a `visual`. blocks' `AppShell` sets one from app.json.
 *
 *     <StateArtProvider art={mascotStateArt({ seed: "sigilio" })}>
 */
export const StateArtProvider = ({ art, children }: StateArtProviderProps) => (
  <StateArtContext.Provider value={art}>{children}</StateArtContext.Provider>
);

/** The nearest `StateArtProvider`'s picture function, or `null`. */
export const useStateArt = (): StateArt | null => useContext(StateArtContext);
