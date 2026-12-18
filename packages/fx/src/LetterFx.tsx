"use client";

import { type Speed, useReducedMotion, VisuallyHidden } from "@once-ui-system/core";
import type React from "react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import classNames from "./internal/cx.js";
import { prefersReducedMotionNow } from "./internal/reducedMotion.js";
import { speedFactor } from "./internal/speed.js";
import styles from "./LetterFx.module.scss";

const defaultCharset = ["X", "$", "@", "a", "H", "z", "o", "0", "y", "#", "?", "*", "0", "1", "+"];

function getRandomCharacter(charset: ArrayLike<string>): string {
  const randomIndex = Math.floor(Math.random() * charset.length);
  return charset[randomIndex];
}

/** How long one letter takes to settle out of its blur, at speed 1. */
const SETTLE_MS = 320;

/**
 * For each letter, the stand-ins about as wide as it is, measured in the
 * text's own font, so a scramble never overlaps its neighbours or leaves
 * gaps. Where nothing can be measured (no canvas) every stand-in is allowed.
 */
function fitCharset(text: string, charset: ArrayLike<string>, element: Element | null) {
  const all = Array.from(charset);
  const fallback = () => text.split("").map(() => all);
  if (!element || typeof OffscreenCanvas === "undefined") return fallback();
  let context: OffscreenCanvasRenderingContext2D | null = null;
  try {
    context = new OffscreenCanvas(1, 1).getContext("2d");
  } catch {
    context = null;
  }
  if (!context) return fallback();
  context.font = getComputedStyle(element).font;
  const width = (char: string) => context.measureText(char).width;
  const sized = all.map((char) => ({ char, width: width(char) })).sort((a, b) => a.width - b.width);
  if (!sized.length) return fallback();
  return text.split("").map((letter) => {
    const target = width(letter);
    const near = sized
      .filter((s) => Math.abs(s.width - target) <= target * 0.18)
      .map((s) => s.char);
    if (near.length) return near;
    // Nothing close: the two nearest in width.
    return [...sized]
      .sort((a, b) => Math.abs(a.width - target) - Math.abs(b.width - target))
      .slice(0, 2)
      .map((s) => s.char);
  });
}

function createEventHandler(
  originalText: string,
  setText: React.Dispatch<React.SetStateAction<string>>,
  setSettled: React.Dispatch<React.SetStateAction<number>>,
  inProgress: boolean,
  setInProgress: React.Dispatch<React.SetStateAction<boolean>>,
  speed: Speed,
  charsets: ArrayLike<string>[],
  setHasAnimated?: React.Dispatch<React.SetStateAction<boolean>>,
) {
  // The designed pace (speed 1): a 30ms step and 300ms of scrambling first.
  const factor = speedFactor(speed);
  const BASE_DELAY = 30 / factor;
  const REVEAL_DELAY = 30 / factor;
  const INITIAL_RANDOM_DURATION = 300 / factor;

  // Letters from `from` on get a fresh stand-in; the ones before it are real.
  const scramble = (from: number) =>
    originalText.substring(0, from) +
    originalText
      .substring(from)
      .split("")
      .map((char, i) => (char === " " ? " " : getRandomCharacter(charsets[from + i])))
      .join("");

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  return async () => {
    if (inProgress) return;

    setInProgress(true);
    setSettled(0);

    const endTime = Date.now() + INITIAL_RANDOM_DURATION;

    while (Date.now() < endTime) {
      setText(scramble(0));
      await wait(BASE_DELAY);
    }

    // Left to right, one letter lands per step while the rest keep cycling.
    for (let i = 0; i < originalText.length; i++) {
      await wait(REVEAL_DELAY);
      setText(scramble(i + 1));
      setSettled(i + 1);
    }

    // The last letters are still coming out of their blur: hold the cells
    // until they have, then hand back plain text.
    await wait(SETTLE_MS / factor);
    setInProgress(false);
    if (setHasAnimated) {
      setHasAnimated(true);
    }
  };
}

type LetterFxProps = {
  children: ReactNode;
  trigger?: "hover" | "instant" | "custom";
  /**
   * A multiplier on the scramble's pace (`2` is twice as fast), or
   * `"slow"`/`"medium"`/`"fast"` (0.5, 1, 2).
   */
  speed?: Speed;
  /** The characters to cycle through: an array, or a string read one character at a time. */
  charset?: string | string[];
  onTrigger?: (triggerFn: () => void) => void;
  className?: string;
  style?: React.CSSProperties;
};

const LetterFx = ({
  ref,
  children,
  trigger = "hover",
  speed = "medium",
  charset = defaultCharset,
  onTrigger,
  className,
  style,
}: LetterFxProps & { ref?: React.Ref<HTMLSpanElement> }) => {
  const [text, setText] = useState<string>(typeof children === "string" ? children : "");
  const [inProgress, setInProgress] = useState<boolean>(false);
  const [settled, setSettled] = useState<number>(0);
  const [hasAnimated, setHasAnimated] = useState<boolean>(false);
  const originalText = useRef<string>(typeof children === "string" ? children : "");
  const { prefersReducedMotion } = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const setRoot = useCallback(
    (node: HTMLSpanElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.RefObject<HTMLSpanElement | null>).current = node;
    },
    [ref],
  );

  const eventHandler = useCallback(() => {
    // Under reduced motion there is no scramble: the text stays as it is.
    if (prefersReducedMotion || prefersReducedMotionNow()) {
      if (!inProgress) setText(originalText.current);
      if (trigger === "instant") setHasAnimated(true);
      return;
    }
    createEventHandler(
      originalText.current,
      setText,
      setSettled,
      inProgress,
      setInProgress,
      speed,
      fitCharset(originalText.current, charset, rootRef.current),
      trigger === "instant" ? setHasAnimated : undefined,
    )();
  }, [inProgress, speed, charset, trigger, setHasAnimated, prefersReducedMotion]);

  // Only new text resets the display. This used to share an effect with the
  // instant trigger, so every new `eventHandler` (each render, with an inline
  // `charset` array) put the original text back over the scramble.
  useEffect(() => {
    if (typeof children === "string") {
      setText(children);
      originalText.current = children;
    }
  }, [children]);

  useEffect(() => {
    if (typeof children === "string" && trigger === "instant" && !hasAnimated) {
      eventHandler();
    }
  }, [children, trigger, eventHandler, hasAnimated]);

  useEffect(() => {
    if (trigger === "custom" && onTrigger) {
      onTrigger(eventHandler);
    }
  }, [trigger, onTrigger, eventHandler]);

  return (
    <span
      ref={setRoot}
      className={classNames(className)}
      style={style}
      onMouseOver={trigger === "hover" ? eventHandler : undefined}
    >
      {/* While it scrambles, a screen reader gets the real words once
          instead of every random frame. At rest the text is just text. */}
      {typeof children !== "string" ? (
        children
      ) : inProgress ? (
        <>
          <VisuallyHidden>{originalText.current}</VisuallyHidden>
          <span
            aria-hidden="true"
            style={
              {
                "--letter-fx-settle": `${Math.round(SETTLE_MS / speedFactor(speed))}ms`,
              } as React.CSSProperties
            }
          >
            {Array.from(text).map((glyph, index) => {
              const char = originalText.current[index] ?? glyph;
              if (char === " ") return " ";
              return (
                <span
                  // Position is the identity: a cell keeps its node from
                  // scramble to settle, so the settle animation runs once.
                  // biome-ignore lint/suspicious/noArrayIndexKey: letters are positional
                  key={index}
                  className={styles.cell}
                  data-char={char}
                >
                  <span
                    className={classNames(
                      styles.glyph,
                      index < settled ? styles.settled : undefined,
                    )}
                  >
                    {glyph}
                  </span>
                </span>
              );
            })}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  );
};

LetterFx.displayName = "LetterFx";

export { LetterFx };
