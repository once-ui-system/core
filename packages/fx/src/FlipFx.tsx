"use client";

import { Flex, useReducedMotion } from "@once-ui-system/core";
import type React from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { composeTransform, translateTransform } from "./internal/translate.js";

export interface FlipFxProps extends React.ComponentProps<typeof Flex> {
  flipDirection?: "horizontal" | "vertical";
  timing?: number;
  flipped?: boolean;
  onFlip?: (flipped: boolean) => void;
  disableClickFlip?: boolean;
  /** Milliseconds between automatic flips (seconds until 3.0). Unset never flips on its own. */
  autoFlipInterval?: number;
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const FlipFx = ({ ref, ...props }: FlipFxProps) => {
  const {
    flipDirection = "horizontal",
    timing = 2000,
    flipped,
    onFlip,
    disableClickFlip = false,
    autoFlipInterval,
    front,
    back,
    className,
    style,
    translateX,
    translateY,
    ...flex
  } = props;

  const [internalFlipped, setInternalFlipped] = useState(false);
  const flippedState = flipped ?? internalFlipped;

  const { prefersReducedMotion } = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const lastFlipped = useRef(flippedState);

  // The card lifts toward the viewer half way through the turn and settles
  // back as it lands, so the flip has depth instead of folding flat. `scale`
  // is its own property, so it composes with the rotation and any translate.
  useEffect(() => {
    if (lastFlipped.current === flippedState) return;
    lastFlipped.current = flippedState;
    const card = cardRef.current;
    if (!card || prefersReducedMotion || typeof card.animate !== "function") return;
    card.animate([{ scale: "1" }, { scale: "1.06", offset: 0.4 }, { scale: "1" }], {
      duration: timing,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  }, [flippedState, prefersReducedMotion, timing]);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const updateHeight = () => {
      if (cardRef.current && frontRef.current && backRef.current) {
        const frontH = frontRef.current.scrollHeight;
        const backH = backRef.current.scrollHeight;
        cardRef.current.style.height = `${Math.max(frontH, backH)}px`;
      }
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    if (frontRef.current) observer.observe(frontRef.current);
    if (backRef.current) observer.observe(backRef.current);

    return () => observer.disconnect();
  }, [flippedState, front, back]);

  useEffect(() => {
    if (autoFlipInterval) {
      const interval = setInterval(() => {
        setInternalFlipped((prev) => !prev);
        onFlip?.(!flippedState);
      }, autoFlipInterval);

      return () => clearInterval(interval);
    }
  }, [autoFlipInterval, flippedState, onFlip]);

  const handleFlip = useCallback(() => {
    if (disableClickFlip || autoFlipInterval) return;
    setInternalFlipped((v) => !v);
    onFlip?.(!flippedState);
  }, [disableClickFlip, autoFlipInterval, flippedState, onFlip]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleFlip();
      }
    },
    [handleFlip],
  );

  return (
    <Flex
      ref={(node) => {
        cardRef.current = node as HTMLDivElement;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
      }}
      className={className}
      style={{
        transformStyle: "preserve-3d",
        // Under reduced motion the card turns over at once.
        transition: prefersReducedMotion
          ? "none"
          : `transform ${timing}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        // The flip composes with a translate prop instead of replacing it.
        // `perspective()` sits in the card's own transform: the `perspective`
        // property below only gives depth to the faces inside, so the turn
        // itself used to be drawn flat, the card narrowing to a line.
        transform:
          composeTransform(
            translateTransform(translateX, translateY),
            "perspective(1200px)",
            flipDirection === "vertical"
              ? `rotateX(${flippedState ? 180 : 0}deg)`
              : `rotateY(${flippedState ? 180 : 0}deg)`,
          ) ?? "none",
        perspective: "1000px",
        ...style,
      }}
      onClick={handleFlip}
      onKeyDown={handleKeyDown}
      role="button"
      aria-pressed={flippedState}
      tabIndex={0}
      {...flex}
    >
      <Flex
        ref={frontRef}
        fill
        position="absolute"
        overflow="hidden"
        aria-hidden={flippedState}
        style={{
          backfaceVisibility: "hidden",
        }}
      >
        {front}
      </Flex>

      <Flex
        ref={backRef}
        fill
        position="absolute"
        overflow="hidden"
        aria-hidden={!flippedState}
        style={{
          backfaceVisibility: "hidden",
          transform: flipDirection === "vertical" ? "rotateX(180deg)" : "rotateY(180deg)",
        }}
      >
        {back}
      </Flex>
    </Flex>
  );
};

FlipFx.displayName = "FlipFx";

export { FlipFx };
