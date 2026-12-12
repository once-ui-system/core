"use client";

import { Text, useReducedMotion, VisuallyHidden } from "@once-ui-system/core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { type FadeState, fadingLetters } from "./internal/FadingLetters.js";
import { prefersReducedMotionNow } from "./internal/reducedMotion.js";
import styles from "./TypeFx.module.scss";

/**
 * How long to wait after typing `char`: a beat longer after a space and a
 * real pause after punctuation, the way people type, instead of an even tick.
 */
const typingPause = (char: string | undefined, charDuration: number) => {
  if (char === undefined) return charDuration;
  if (/[.!?;:]/.test(char)) return charDuration * 5;
  if (char === ",") return charDuration * 3;
  if (char === " ") return charDuration * 2;
  return charDuration;
};

export interface TypeFxProps extends Omit<React.ComponentProps<typeof Text>, "children" | "ref"> {
  ref?: React.Ref<HTMLSpanElement>;
  words: string | string[];
  /**
   * `"type"` (the default) types each word out and erases it. `"fade"` (2.x's
   * FadingLettersFx) fades the letters of `words` in one after another, as
   * `state` says, and holds them.
   */
  mode?: "type" | "fade";
  /**
   * Fade mode: `"entering"` (the default) fades the letters in, `"visible"`
   * shows them still, `"exiting"` fades them out. Was FadingLettersFx's
   * `animationState`.
   */
  state?: FadeState;
  /**
   * Milliseconds each character takes to type (higher is slower); erasing
   * runs at half of it. Was `speed` until 3.0. In fade mode, the gap between
   * two letters' entries, default 40.
   */
  charDuration?: number;
  /**
   * Milliseconds before typing starts; in fade mode, before the first letter
   * enters (FadingLettersFx's `messageIdx` was `delay={messageIdx * 2500}`).
   */
  delay?: number;
  /** Milliseconds a finished word stays before it is erased. */
  hold?: number;
  trigger?: "instant" | "custom";
  onTrigger?: (triggerFn: () => void) => void;
  loop?: boolean;
  children?: React.ReactNode;
}

const TypeFx = ({ ref, ...props }: TypeFxProps) =>
  props.mode === "fade" ? <FadeFx {...props} ref={ref} /> : <TypingFx {...props} ref={ref} />;

const FadeFx = ({
  ref,
  words,
  mode: _mode,
  state = "entering",
  charDuration = 40,
  delay = 0,
  hold: _hold,
  trigger: _trigger,
  onTrigger: _onTrigger,
  loop: _loop,
  children,
  ...text
}: TypeFxProps) => (
  <Text {...text} ref={ref} style={{ display: "contents", ...text.style }}>
    {children}
    {fadingLetters(Array.isArray(words) ? words.join(" ") : words, state, delay, charDuration)}
  </Text>
);

FadeFx.displayName = "FadeFx";

const TypingFx = ({
  ref,
  words,
  mode: _mode,
  state: _state,
  charDuration = 100,
  delay = 0,
  hold = 2000,
  trigger = "instant",
  onTrigger,
  loop = true,
  children,
  ...text
}: TypeFxProps) => {
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [erasing, setErasing] = useState(false);
  const [triggered, setTriggered] = useState(trigger === "instant");
  const timeoutRef = useRef<number | null>(null);
  const { prefersReducedMotion } = useReducedMotion();

  const wordsHash = JSON.stringify(Array.isArray(words) ? words : [words]);

  useEffect(() => {
    if (trigger === "instant") setTriggered(true);
  }, [trigger]);

  useEffect(() => {
    if (trigger === "custom" && onTrigger) {
      onTrigger(() => setTriggered(true));
    }
  }, [trigger, onTrigger]);

  useEffect(() => {
    if (!triggered) return;

    let active = true;
    let pendingResolve: (() => void) | null = null;

    setDisplayText("");
    setIsComplete(false);

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        pendingResolve = resolve;
        timeoutRef.current = window.setTimeout(resolve, ms);
      });

    const run = async () => {
      // An empty list (data not loaded yet) types nothing instead of crashing on `undefined.length`.
      const wordsArray = (JSON.parse(wordsHash) as (string | null)[]).filter(
        (word): word is string => typeof word === "string",
      );
      if (wordsArray.length === 0) return;
      const isSingleWord = wordsArray.length === 1;

      // Under reduced motion nothing is typed out: the word it would settle
      // on shows at once, the last one without `loop`, else the first.
      if (prefersReducedMotion || prefersReducedMotionNow()) {
        setDisplayText(loop ? wordsArray[0] : wordsArray[wordsArray.length - 1]);
        setIsComplete(true);
        return;
      }

      if (delay > 0) {
        await sleep(delay);
        if (!active) return;
      }

      let currentIndex = 0;

      while (active) {
        const currentWord = wordsArray[currentIndex];

        setErasing(false);
        for (let i = 0; i <= currentWord.length; i++) {
          if (!active) return;
          setDisplayText(currentWord.substring(0, i));
          await sleep(typingPause(currentWord[i - 1], charDuration));
        }

        // Without `loop` the last word stays: it used to be deleted too,
        // leaving the text empty.
        if (isSingleWord || (!loop && currentIndex === wordsArray.length - 1)) {
          if (active) setIsComplete(true);
          return;
        }

        if (!active) return;
        await sleep(hold);

        setErasing(true);
        for (let i = currentWord.length; i >= 0; i--) {
          if (!active) return;
          setDisplayText(currentWord.substring(0, i));
          await sleep(charDuration / 2);
        }

        currentIndex = (currentIndex + 1) % wordsArray.length;

        if (!loop && currentIndex === 0) return;

        if (!active) return;
        await sleep(charDuration);
      }
    };

    run();

    return () => {
      active = false;
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
      if (pendingResolve) pendingResolve();
    };
  }, [triggered, wordsHash, charDuration, delay, hold, loop, prefersReducedMotion]);

  return (
    <Text {...text} ref={ref}>
      {children}
      {/* The words are typed and erased letter by letter, which a screen
          reader would follow one fragment at a time; it reads them whole,
          and the cursor not at all. */}
      <VisuallyHidden>{(Array.isArray(words) ? words : [words]).join(", ")}</VisuallyHidden>
      <span aria-hidden="true">
        {displayText.slice(0, -1)}
        {displayText && (
          // Keyed by length, so each new letter plays its arrival; while
          // erasing, the letters just go.
          <span key={displayText.length} className={erasing ? undefined : styles.letter}>
            {displayText.slice(-1)}
          </span>
        )}
        {!isComplete && (
          <span className={styles.cursor} style={{ opacity: 0.7 }}>
            |
          </span>
        )}
      </span>
    </Text>
  );
};

TypingFx.displayName = "TypingFx";
TypeFx.displayName = "TypeFx";

export { TypeFx };
