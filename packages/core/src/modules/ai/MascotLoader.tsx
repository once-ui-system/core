"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Column } from "../../components/Column.js";
import { Text } from "../../components/Text.js";
import { VisuallyHidden } from "../../components/VisuallyHidden.js";
import type { LeafPropsOf } from "../../interfaces.js";
import type { CSSUnit } from "../../types.js";
import classNames from "../../utils/cx.js";
import { Mascot, type MascotProps, mascotLook } from "./Mascot.js";
import styles from "./MascotLoader.module.scss";

/** Where the loader is: hopping, waiting past `waitAfter`, or arriving once `done`. */
export type MascotLoaderPhase = "hop" | "wait" | "arrive";

export interface MascotLoaderProps extends Omit<LeafPropsOf<"div">, "children"> {
  /**
   * Picks the mascot, as on `Mascot`. A canonical name ("once-ui", "stack", "aveiro", a Dopler
   * product) draws that product's own character. `once-ui` by default.
   */
  seed?: string | number;
  /** Any other `Mascot` props: a color, a body, eyes, an accessory. They win over `seed`. */
  mascot?: Omit<MascotProps, "seed" | "size" | "state" | "mood" | "shadow" | "poke">;
  /** Height of the mascot: a number in px, or a CSS length such as "8rem". */
  size?: number | string;
  /** The work is done: it jumps once, happy, then calls `onComplete`. */
  done?: boolean;
  /** Milliseconds of hopping before it settles to wait and shows `status`. */
  waitAfter?: number;
  /** A quiet line under the mascot once it waits, such as "Still opening your workspace". */
  status?: ReactNode;
  /** Fires once the arrive jump has landed (at once under reduced motion). */
  onComplete?: () => void;
  /** What screen readers hear. "Loading" by default. */
  "aria-label"?: string;
}

/** How long the arrive jump takes, in ms; `onComplete` fires when it lands. */
const ARRIVE_MS = 640;

const SCHEMES = new Set(["brand", "accent", "neutral"]);

/** The mascot's colour as CSS, for the speed arcs beside it. */
function mascotColor(seed: string | number, color: MascotProps["color"]) {
  const value = String(color ?? mascotLook(seed).color ?? "brand");
  return SCHEMES.has(value) ? `var(--function-${value}-500)` : value;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A product's mascot on an empty page while something loads, such as the
 * dashboard after sign-in. While it loads it hops twice and then jumps and
 * spins (the face turns round the head with speed arcs either side; what it
 * wears lifts off and lands late; the eyes shut on each landing); after
 * `waitAfter` it settles, looks around thinking and shows `status`; when
 * `done` turns on it jumps once, happy, and `onComplete` fires as it lands, so
 * the next screen can fade in. Under reduced motion it stands still and only
 * blinks, and `onComplete` fires straight away.
 *
 * It draws the mascot head alone, the same character as the product's empty
 * states and icon, so every sibling app loads the same way with its own face.
 */
const MascotLoader = ({
  ref,
  seed = "once-ui",
  mascot,
  size = 128,
  done = false,
  waitAfter = 4000,
  status,
  onComplete,
  "aria-label": ariaLabel = "Loading",
  className,
  style,
  ...flex
}: MascotLoaderProps) => {
  const [phase, setPhase] = useState<MascotLoaderPhase>("hop");
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    if (done) return;
    setPhase("hop");
    const id = window.setTimeout(() => setPhase("wait"), waitAfter);
    return () => window.clearTimeout(id);
  }, [done, waitAfter]);

  useEffect(() => {
    if (!done) return;
    setPhase("arrive");
    const id = window.setTimeout(
      () => completeRef.current?.(),
      prefersReducedMotion() ? 0 : ARRIVE_MS,
    );
    return () => window.clearTimeout(id);
  }, [done]);

  const height = (typeof size === "number" ? `${size}px` : size) as CSSUnit;
  const showStatus = phase === "wait" && status !== undefined && status !== null;

  return (
    <Column
      ref={ref}
      horizontal="center"
      gap="16"
      role="status"
      data-phase={phase}
      className={classNames(styles.loader, className)}
      style={{
        ...style,
        ["--mascot-loader-size" as string]: height,
        ["--mascot-loader-color" as string]: mascotColor(seed, mascot?.color),
      }}
      {...flex}
    >
      <VisuallyHidden>{ariaLabel}</VisuallyHidden>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.body}>
          <svg className={styles.swish} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <path d="M12 62Q-6 104 12 146" strokeWidth={6} />
            <path d="M0 80Q-10 104 0 128" strokeWidth={4} />
            <path d="M188 62Q206 104 188 146" strokeWidth={6} />
            <path d="M200 80Q210 104 200 128" strokeWidth={4} />
          </svg>
          <Mascot
            seed={seed}
            {...mascot}
            size={height}
            state={phase === "wait" ? "thinking" : "idle"}
            mood={phase === "arrive" ? "happy" : "neutral"}
            effects={false}
            shadow={false}
            poke={false}
            lookAt={mascot?.lookAt ?? "center"}
            data-loader-motion={phase === "hop" ? "spin" : undefined}
            aria-hidden="true"
          />
        </div>
        <div className={styles.floor} />
      </div>
      {showStatus && (
        <Text
          textVariant="body-default-s"
          onBackground="neutral-weak"
          className={styles.status}
          aria-hidden="true"
        >
          {status}
        </Text>
      )}
    </Column>
  );
};

MascotLoader.displayName = "MascotLoader";

export { MascotLoader };
