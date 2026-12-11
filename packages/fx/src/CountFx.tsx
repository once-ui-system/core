"use client";

import { Row, Text, useReducedMotion, VisuallyHidden } from "@once-ui-system/core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { canRoll, RollDigits, type RollHandle } from "./internal/RollDigits.js";
import { prefersReducedMotionNow } from "./internal/reducedMotion.js";

export interface CountFxProps extends Omit<React.ComponentProps<typeof Text>, "ref"> {
  value: number;
  /** Milliseconds one count from the old value to the new one takes. Was `speed` until 3.0. */
  duration?: number;
  /**
   * The count's curve. `"out-quart"` starts fast and lands firmly, which
   * gives the wheels of `roll` their weight; it is `roll`'s default,
   * `"ease-out"` the others'.
   */
  easing?: "linear" | "ease-out" | "ease-in-out" | "out-quart";
  format?: (value: number) => string;
  separator?: string;
  decimals?: number;
  /**
   * How the digits change. `"roll"` turns a wheel per digit like an odometer:
   * the ones wheel spins, a carry rolls through the columns, fast wheels blur
   * along their motion, and new columns widen in. Values below zero fall back
   * to `"simple"`.
   */
  effect?: "simple" | "wheel" | "smooth" | "roll";
  /**
   * Start here and count to `value` once the number scrolls into view, for an
   * entrance. Without it the number shows `value` at once.
   */
  from?: number;
  /** `roll` only: how much the wheels blur while they turn. 0 is off; 1 is the default. */
  motionBlur?: number;
  children?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

const CountFx = ({
  ref,
  value,
  duration = 1000,
  easing: easingProp,
  format,
  separator,
  decimals,
  effect = "simple",
  from,
  motionBlur = 1,
  children,
  ...text
}: CountFxProps) => {
  const initialValue = from ?? value;
  const easing = easingProp ?? (effect === "roll" ? "out-quart" : "ease-out");
  const [displayValue, setDisplayValue] = useState(initialValue);
  const [animationProgress, setAnimationProgress] = useState(1);
  const animationRef = useRef<number | undefined>(undefined);
  // What the display currently reads, mirrored on every frame. A run starts
  // from here rather than from the last *completed* value: when `value` is
  // changed back mid-flight, the old code saw `value === previousValueRef`
  // and returned early, having already cancelled the frame, stranding the
  // number at whatever it happened to be showing.
  const displayValueRef = useRef<number>(initialValue);
  // Where the run in flight started. `smooth` renders its digit wheels from
  // this origin, so it has to track the current run, not the last finished one.
  const previousValueRef = useRef<number>(initialValue);
  const { prefersReducedMotion } = useReducedMotion();
  // `roll` lays its columns out for both ends of the run in flight.
  const [rollSpan, setRollSpan] = useState({ from: initialValue, to: initialValue });
  const rollRef = useRef<RollHandle>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  // With `from`, the count waits until the number is on screen, once.
  const [ready, setReady] = useState(from === undefined);

  useEffect(() => {
    if (ready) return;
    const element = rootRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ready]);

  const rolling = effect === "roll" && canRoll(value) && canRoll(displayValueRef.current);

  // Default format function with separator and decimals support
  const defaultFormat = (val: number) => {
    let formattedValue = decimals !== undefined ? val.toFixed(decimals) : val.toString();

    if (separator) {
      const parts = formattedValue.split(".");
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
      formattedValue = parts.join(".");
    }

    return formattedValue;
  };

  const formatValue = format || defaultFormat;

  // Easing functions
  const getEasing = (progress: number): number => {
    switch (easing) {
      case "linear":
        return progress;
      case "ease-out":
        return 1 - (1 - progress) ** 3;
      case "ease-in-out":
        return progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
      case "out-quart":
        return 1 - (1 - progress) ** 4;
      default:
        return 1 - (1 - progress) ** 3;
    }
  };

  // The wheels print digits only; put the thousands separator back between
  // groups of three, counted from the right.
  const withSeparators = (digits: React.ReactNode[]) => {
    if (!separator) return digits;
    const out: React.ReactNode[] = [];
    digits.forEach((digit, index) => {
      const fromRight = digits.length - index;
      out.push(digit);
      if (fromRight > 1 && (fromRight - 1) % 3 === 0)
        out.push(<span key={`separator-${fromRight}`}>{separator}</span>);
    });
    return out;
  };

  // Wheel animation: create digit wheels
  const renderWheelDigits = (currentValue: number, targetValue: number) => {
    const currentStr = currentValue.toString().padStart(targetValue.toString().length, "0");
    const targetStr = targetValue.toString();
    const maxLength = Math.max(currentStr.length, targetStr.length);

    return Array.from({ length: maxLength }, (_, index) => {
      const currentDigit = parseInt(currentStr[maxLength - 1 - index] || "0");
      const targetDigit = parseInt(targetStr[maxLength - 1 - index] || "0");

      // Calculate progress for this specific digit
      const digitDifference = targetDigit - currentDigit;
      const digitProgress =
        Math.abs(digitDifference) > 0 ? Math.min(Math.abs(digitDifference) / 10, 1) : 1; // Progress based on how close to target

      // Create wheel effect for this digit
      const wheelDigits = [];
      for (let i = 0; i <= 9; i++) {
        const isActive = i === currentDigit;

        // Calculate transition speed based on progress (slower as it approaches target)
        const transitionDuration = 0.1 + digitProgress * 0.2; // 0.1s to 0.3s

        // Calculate position for wheel effect
        let position = 0;
        if (isActive) {
          position = 0; // Current digit is centered
        } else if (i < currentDigit) {
          position = -100; // Digits below current are above
        } else {
          position = 100; // Digits above current are below
        }

        wheelDigits.push(
          <Row
            center
            position="absolute"
            top="0"
            left="0"
            right="0"
            bottom="0"
            key={i}
            style={{
              height: "1em",
              width: "100%",
              transform: `translateY(${position * 2}%)`,
              transition: `all ${transitionDuration}s ease-out`,
              pointerEvents: "none",
            }}
          >
            {i}
          </Row>,
        );
      }

      return (
        <Row
          align="center"
          overflow="hidden"
          inline
          key={index}
          style={{
            height: "1em",
            lineHeight: "1em",
            position: "relative",
            isolation: "isolate",
          }}
        >
          {/* The target digit, unseen, sizes the strip to the glyph's own width. */}
          <span style={{ visibility: "hidden" }}>{targetDigit}</span>
          {wheelDigits}
        </Row>
      );
    }).reverse();
  };

  // Smooth animation: animate each digit independently from start to target
  const renderSmoothDigits = (startValue: number, targetValue: number, progress: number) => {
    const startStr = startValue.toString().padStart(targetValue.toString().length, "0");
    const targetStr = targetValue.toString();
    const maxLength = Math.max(startStr.length, targetStr.length);

    return Array.from({ length: maxLength }, (_, index) => {
      const startDigit = parseInt(startStr[maxLength - 1 - index] || "0");
      const targetDigit = parseInt(targetStr[maxLength - 1 - index] || "0");

      // Calculate the shortest path between digits (handles wrapping around 0-9)
      let digitDifference = targetDigit - startDigit;
      if (Math.abs(digitDifference) > 5) {
        // Take the shorter path around the wheel
        digitDifference = digitDifference > 0 ? digitDifference - 10 : digitDifference + 10;
      }

      // Calculate the current digit position based on progress
      const currentDigitPosition = startDigit + digitDifference * progress;

      // Create wheel effect for this digit
      const wheelDigits = [];
      for (let i = 0; i <= 9; i++) {
        // Calculate the position of each digit in the wheel
        let position = 0;

        // Calculate the relative position of this digit to the current position
        let relativePosition = i - currentDigitPosition;

        // Handle wrapping around the wheel
        if (relativePosition > 5) relativePosition -= 10;
        if (relativePosition < -5) relativePosition += 10;

        // Convert to percentage position
        position = relativePosition * 200; // 200% for full wheel height

        const opacity = Math.max(0, 1 - Math.abs(relativePosition) * 2);

        wheelDigits.push(
          <Row
            center
            position="absolute"
            top="0"
            left="0"
            right="0"
            bottom="0"
            pointerEvents="none"
            fillWidth
            key={i}
            style={{
              height: "1em",
              transform: `translateY(${position}%)`,
              transition: "none",
              opacity: opacity,
            }}
          >
            {i}
          </Row>,
        );
      }

      return (
        <Row key={index} style={{ height: "1em" }}>
          <Row
            align="center"
            inline
            overflow="hidden"
            style={{
              opacity: 1,
              height: "2em",
              lineHeight: "1em",
              position: "relative",
              isolation: "isolate",
            }}
          >
            {/* The target digit, unseen, sizes the strip to the glyph's own width. */}
            <span style={{ visibility: "hidden" }}>{targetDigit}</span>
            {wheelDigits}
          </Row>
        </Row>
      );
    }).reverse();
  };

  useEffect(() => {
    if (!ready) return;
    if (value === displayValueRef.current) return;

    const startValue = displayValueRef.current;
    previousValueRef.current = startValue;
    const endValue = value;
    const difference = endValue - startValue;

    let startTime: number;

    const commit = (next: number) => {
      displayValueRef.current = next;
      setDisplayValue(next);
    };

    // Under reduced motion the number changes without counting through.
    if (prefersReducedMotion || prefersReducedMotionNow()) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
      previousValueRef.current = endValue;
      commit(endValue);
      setAnimationProgress(1);
      setRollSpan({ from: endValue, to: endValue });
      return;
    }

    const roll = effect === "roll" && canRoll(startValue) && canRoll(endValue);
    if (roll) setRollSpan({ from: startValue, to: endValue });

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = getEasing(progress);

      if (roll) {
        // The wheels move from script on every frame; React only hears of
        // the value when the run lands.
        displayValueRef.current = startValue + difference * easedProgress;
        rollRef.current?.update(progress);
      } else if (effect === "wheel") {
        // For wheel animation, we animate each digit independently
        const currentValue =
          decimals !== undefined
            ? parseFloat((startValue + difference * easedProgress).toFixed(decimals))
            : Math.floor(startValue + difference * easedProgress);
        commit(currentValue);
      } else if (effect === "smooth") {
        // For smooth animation, we track progress and animate digits independently
        setAnimationProgress(easedProgress);
        const currentValue =
          decimals !== undefined
            ? parseFloat((startValue + difference * easedProgress).toFixed(decimals))
            : Math.floor(startValue + difference * easedProgress);
        commit(currentValue);
      } else {
        // Simple animation
        const currentValue = startValue + difference * easedProgress;
        const currentStepValue =
          decimals !== undefined
            ? parseFloat(currentValue.toFixed(decimals))
            : Math.floor(currentValue);
        commit(currentStepValue);
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        commit(endValue);
        setAnimationProgress(1);
        if (roll) rollRef.current?.update(1);
      }
    };

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration, easing, effect, prefersReducedMotion, ready]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const setRoot = (element: HTMLSpanElement | null) => {
    rootRef.current = element;
    if (typeof ref === "function") ref(element as unknown as HTMLDivElement);
    else if (ref)
      (ref as React.RefObject<HTMLDivElement | null>).current =
        element as unknown as HTMLDivElement;
  };

  if (rolling) {
    return (
      <span ref={setRoot}>
        <Text {...text}>
          <RollDigits
            ref={rollRef}
            from={rollSpan.from}
            to={rollSpan.to}
            format={formatValue}
            ease={getEasing}
            motionBlur={motionBlur}
          />
          <VisuallyHidden>{formatValue(value)}</VisuallyHidden>
          {children}
        </Text>
      </span>
    );
  }

  if (effect === "wheel") {
    return (
      <span ref={setRoot}>
        <Text
          {...text}
          style={{
            display: "flex",
            alignItems: "center",
            fontVariantNumeric: "tabular-nums",
            ...text.style,
          }}
        >
          {/* The strips print 0-9 per digit; read the number instead. */}
          <span aria-hidden="true" style={{ display: "contents" }}>
            {withSeparators(renderWheelDigits(displayValue, value))}
          </span>
          <VisuallyHidden>{formatValue(value)}</VisuallyHidden>
          {children}
        </Text>
      </span>
    );
  }

  if (effect === "smooth") {
    return (
      <span ref={setRoot}>
        <Text
          {...text}
          style={{
            display: "flex",
            alignItems: "center",
            fontVariantNumeric: "tabular-nums",
            ...text.style,
          }}
        >
          {/* The strips print 0-9 per digit; read the number instead. */}
          <span aria-hidden="true" style={{ display: "contents" }}>
            {withSeparators(renderSmoothDigits(previousValueRef.current, value, animationProgress))}
          </span>
          <VisuallyHidden>{formatValue(value)}</VisuallyHidden>
          {children}
        </Text>
      </span>
    );
  }

  return (
    <span ref={setRoot}>
      <Text {...text}>
        {formatValue(displayValue)}
        {children}
      </Text>
    </span>
  );
};

CountFx.displayName = "CountFx";

export { CountFx };
