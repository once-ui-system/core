"use client";

import type React from "react";
import { useId, useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react";
import styles from "./RollDigits.module.scss";

/**
 * CountFx's `roll` effect: every digit is a wheel. On a change each wheel
 * turns, in the direction of the count, from where it stands to its new
 * digit; a wheel the count passes many times over (the ones of 0 → 24,860)
 * spins a lap or two more instead of thousands, so it reads as a spin and
 * not as noise. The wheels land one after the other from the left, the ones
 * wheel last. A wheel turning fast is blurred along its motion (an SVG blur
 * per wheel, vertical only), and a column only one end has (0 → 1,200) widens
 * in as it rolls rather than sitting there as a leading zero.
 *
 * CountFx drives it: `update(progress)` every frame with the run's linear
 * progress, no React render per frame; each wheel applies `ease` itself.
 */

export interface RollHandle {
  update: (progress: number) => void;
}

type Token =
  | { kind: "digit"; place: number; inFrom: boolean; inTo: boolean }
  | { kind: "text"; char: string; owner: number | null };

interface Plan {
  start: number;
  travel: number;
  end: number;
  visFrom: number;
  visTo: number;
}

const CELLS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
/** Must match `--count-fx-pitch` in the sheet: one step of the wheel, in em. */
const PITCH = 1.25;
/** How many extra laps a wheel turns at most when the count passes it many times. */
const MAX_LAPS = 2;
/** How far past its digit a wheel runs before it settles, in steps. */
const SETTLE = 0.08;

const onlyDigits = (s: string) => s.replace(/\D/g, "");
const mod10 = (n: number) => ((n % 10) + 10) % 10;

/**
 * The columns both ends of the count need, read from the formatted strings.
 * The longer one is the template; `inFrom`/`inTo` say which ends print a
 * digit in that column.
 */
export function buildRollTokens(fromText: string, toText: string): Token[] {
  const fromDigits = onlyDigits(fromText).length;
  const toDigits = onlyDigits(toText).length;
  const template = fromDigits > toDigits ? fromText : toText;
  let place = onlyDigits(template).length;
  const tokens: Token[] = [];
  let lastDigit: number | null = null;
  for (const char of template) {
    if (/\d/.test(char)) {
      place -= 1;
      tokens.push({ kind: "digit", place, inFrom: place < fromDigits, inTo: place < toDigits });
      lastDigit = tokens.length - 1;
    } else {
      tokens.push({ kind: "text", char, owner: lastDigit });
    }
  }
  return tokens;
}

/** Whether a value can be shown on wheels: finite and not negative. */
export function canRoll(value: number) {
  return Number.isFinite(value) && value >= 0;
}

/** The digit `text` prints at `place`, counted from the right (0 when it has none). */
const digitAt = (text: string, place: number) => {
  const digits = onlyDigits(text);
  const char = digits[digits.length - 1 - place];
  return char === undefined ? 0 : Number(char);
};

/** The number `text` prints with every digit run together, cut to whole `place`s. */
const wholeAt = (text: string, place: number) => {
  const digits = onlyDigits(text);
  const kept = digits.slice(0, Math.max(0, digits.length - place));
  return kept ? Number(kept) : 0;
};

interface RollDigitsProps {
  /** Where the current run starts and ends; the columns are laid out for both. */
  from: number;
  to: number;
  /** `from` as it is printed: rounded when the run before was cut short. */
  fromShown: number;
  format: (value: number) => string;
  /** The run's curve, applied per wheel. */
  ease: (progress: number) => number;
  /** 0 turns the motion blur off; 1 is the designed amount. */
  motionBlur: number;
  /** Which way the wheels turn; by default the way the count goes. */
  direction?: "up" | "down";
  ref?: React.Ref<RollHandle>;
}

export function RollDigits({
  from,
  to,
  fromShown,
  format,
  ease,
  motionBlur,
  direction: forced,
  ref,
}: RollDigitsProps) {
  const fromText = format(fromShown);
  const toText = format(to);
  const tokens = useMemo(() => buildRollTokens(fromText, toText), [fromText, toText]);
  const filterBase = useId().replace(/:/g, "");

  const tokenRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stripRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const blurRefs = useRef<(SVGFEGaussianBlurElement | null)[]>([]);
  const naturalWidths = useRef<number[]>([]);
  // Where each wheel stands, by place, kept across runs so an interrupted
  // run's next one turns on from there instead of jumping.
  const wheelAt = useRef(new Map<number, number>());
  const plans = useRef<(Plan | null)[]>([]);
  const lastTime = useRef<number | null>(null);
  const fontPx = useRef(16);

  const planRun = () => {
    const counted = to >= from ? 1 : -1;
    const direction = forced === "up" ? 1 : forced === "down" ? -1 : counted;
    let rank = tokens.filter((token) => token.kind === "digit").length;
    plans.current = tokens.map((token) => {
      if (token.kind !== "digit") return null;
      rank -= 1;
      const target = digitAt(toText, token.place);
      const start = wheelAt.current.get(token.place) ?? digitAt(fromText, token.place);
      // How many times the count passes this wheel's digit; past ten the
      // wheel turns whole laps too, at most MAX_LAPS of them.
      const passes = Math.abs(wholeAt(toText, token.place) - wholeAt(fromText, token.place));
      // Turned against the count (a countdown wrapping 00 to 59), the change
      // is one step back, not a run through the numbers: no extra laps.
      const laps = direction === counted ? Math.min(MAX_LAPS, Math.floor(passes / 10)) : 0;
      const near = direction > 0 ? mod10(target - start) : -mod10(start - target);
      return {
        start,
        travel: near + direction * 10 * laps,
        // Left wheels land first, the ones wheel last.
        end: 1 - Math.min(0.3, rank * 0.07),
        visFrom: token.inFrom ? 1 : 0,
        visTo: token.inTo ? 1 : 0,
      };
    });
  };

  const draw = (t: number, now: number | null) => {
    const dt = now !== null && lastTime.current !== null ? now - lastTime.current : 0;
    lastTime.current = now;
    const visible: number[] = [];

    tokens.forEach((token, index) => {
      if (token.kind !== "digit") return;
      const plan = plans.current[index];
      const element = tokenRefs.current[index];
      const strip = stripRefs.current[index];
      if (!plan || !element || !strip) return;
      const u = Math.min(1, t / plan.end);
      const local = ease(u);
      // A wheel with weight runs a hair past its digit and settles back.
      const settle = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.7) / 0.3)));
      const overshoot = plan.travel === 0 ? 0 : Math.sign(plan.travel) * SETTLE * settle;
      const position = plan.start + plan.travel * local + overshoot;
      const previous = wheelAt.current.get(token.place);
      wheelAt.current.set(token.place, position);
      visible[index] = plan.visFrom + (plan.visTo - plan.visFrom) * local;

      strip.style.transform = `translate3d(0, ${(-mod10(position) * PITCH).toFixed(4)}em, 0)`;

      // Blur along the roll, about half of what the wheel travels in a frame,
      // capped so a spinning wheel reads as motion, not a smear.
      const speed = dt > 0 && previous !== undefined ? Math.abs(position - previous) / dt : 0;
      const travel = speed * (1000 / 60) * PITCH * fontPx.current;
      const blur = Math.min(travel * 0.4, fontPx.current * 0.12) * motionBlur;
      const filter = blurRefs.current[index];
      // On the window, not the strip, so the edge mask fades it too.
      if (blur > 0.2 && filter) {
        filter.setAttribute("stdDeviation", `0 ${blur.toFixed(2)}`);
        element.style.filter = `url(#${filterBase}-${index})`;
      } else {
        element.style.filter = "";
      }
    });

    tokens.forEach((token, index) => {
      const element = tokenRefs.current[index];
      if (!element) return;
      const owner = token.kind === "digit" ? index : token.owner;
      const shown = owner === null ? 1 : (visible[owner] ?? 1);
      const natural = naturalWidths.current[index];
      element.style.width = shown >= 1 || !natural ? "" : `${natural * Math.max(0, shown)}px`;
      element.style.opacity = shown >= 1 ? "" : String(Math.max(0, shown));
    });
  };

  useImperativeHandle(ref, () => ({
    update: (progress: number) => {
      draw(progress, typeof performance !== "undefined" ? performance.now() : Date.now());
    },
  }));

  // A new run: measure (font size for the blur, each column's own width so
  // the ones that come and go can widen from nothing), plan every wheel from
  // where it stands, and draw the start.
  // biome-ignore lint/correctness/useExhaustiveDependencies: replans once per run
  useLayoutEffect(() => {
    const first = tokenRefs.current.find(Boolean);
    if (first && typeof getComputedStyle === "function") {
      const size = parseFloat(getComputedStyle(first).fontSize);
      if (size > 0) fontPx.current = size;
    }
    tokenRefs.current.forEach((element, index) => {
      if (!element) return;
      element.style.width = "";
      naturalWidths.current[index] = element.getBoundingClientRect().width;
    });
    planRun();
    lastTime.current = null;
    draw(from === to ? 1 : 0, null);
  }, [from, to, fromText, toText]);

  return (
    <span className={styles.roll} aria-hidden="true">
      {tokens.map((token, index) => {
        if (token.kind === "text") {
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: tokens never reorder within a layout
              key={`t-${index}`}
              className={styles.text}
              ref={(element) => {
                tokenRefs.current[index] = element;
              }}
            >
              {token.char}
            </span>
          );
        }
        // The first paint (and the server's) shows where the wheel stands.
        const at = wheelAt.current.get(token.place) ?? digitAt(fromText, token.place);
        return (
          <span
            key={`d-${token.place}`}
            className={styles.column}
            ref={(element) => {
              tokenRefs.current[index] = element;
            }}
          >
            <span className={styles.sizer}>0</span>
            <span
              className={styles.strip}
              style={{ transform: `translate3d(0, ${(-mod10(at) * PITCH).toFixed(4)}em, 0)` }}
              ref={(element) => {
                stripRefs.current[index] = element;
              }}
            >
              {CELLS.map((digit, cellIndex) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the strip is fixed
                <span key={cellIndex} className={styles.cell}>
                  {digit}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {motionBlur > 0 && (
        <svg className={styles.filters} aria-hidden="true" focusable="false">
          <defs>
            {tokens.map((token, index) =>
              token.kind === "digit" ? (
                <filter
                  key={`f-${token.place}`}
                  id={`${filterBase}-${index}`}
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur
                    stdDeviation="0 0"
                    ref={(element) => {
                      blurRefs.current[index] = element;
                    }}
                  />
                </filter>
              ) : null,
            )}
          </defs>
        </svg>
      )}
    </span>
  );
}
