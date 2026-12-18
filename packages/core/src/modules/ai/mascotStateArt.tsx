"use client";

import type { StateArt, StateArtSize, StateKind } from "../../contexts/StateArtProvider.js";
import { Mascot, type MascotMood, type MascotProps, type MascotState } from "./Mascot.js";

const POSE: Record<StateKind, { mood: MascotMood; state?: MascotState }> = {
  empty: { mood: "happy" },
  error: { mood: "sad" },
  notFound: { mood: "confused" },
  offline: { mood: "neutral", state: "sleeping" },
  denied: { mood: "skeptical" },
};

const SIZE: Record<StateArtSize, MascotProps["size"]> = { s: "3.5rem", m: "5.5rem", l: "8rem" };

/**
 * A `StateArt` that draws the app's mascot with a mood per kind: happy when a
 * list is empty, sad on an error, confused on a missing page, asleep offline,
 * sceptical without access. Pass the app's seed or look; flat reads best.
 *
 *     <StateArtProvider art={mascotStateArt({ seed: "sigilio" })}>
 */
export function mascotStateArt(
  look: Omit<MascotProps, "mood" | "state" | "size"> = {},
): StateArt {
  return (kind, size) => {
    const pose = POSE[kind];
    return (
      <Mascot
        surface="flat"
        poke={false}
        {...look}
        mood={pose.mood}
        state={pose.state ?? "idle"}
        size={SIZE[size]}
      />
    );
  };
}
