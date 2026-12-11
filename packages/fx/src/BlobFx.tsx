"use client";

import { Background, Row } from "@once-ui-system/core";
import type React from "react";

export interface BlobFxProps extends React.ComponentProps<typeof Row> {
  seed?: number;
}

const BlobFx = ({ ref, seed = 0, ...flex }: BlobFxProps) => {
  // Generate pseudo-random values based on seed for consistent variation
  const random1 = ((seed * 9301 + 49297) % 233280) / 233280;
  const random2 = ((seed * 4877 + 37991) % 233280) / 233280;
  const random3 = ((seed * 7919 + 28411) % 233280) / 233280;

  // Randomize animation durations (±20%)
  const duration1 = 8 + (random1 - 0.5) * 3.2; // 6.4 - 9.6s
  const duration2 = 12 + (random2 - 0.5) * 4.8; // 9.6 - 14.4s
  const duration3 = 10 + (random3 - 0.5) * 4; // 8 - 12s

  // Randomize movement offsets (±30%)
  const offset1 = 1 + (random1 - 0.5) * 0.6; // 0.7 - 1.3
  const offset2 = 1 + (random2 - 0.5) * 0.6;
  const offset3 = 1 + (random3 - 0.5) * 0.6;

  return (
    <Row
      ref={ref}
      fill
      pointerEvents="none"
      overflow="hidden"
      aria-hidden="true"
      style={{ filter: "blur(2rem)" }}
      {...flex}
    >
      {/* Blob 2 - Accent Strong */}
      <Background
        position="absolute"
        fill
        bottom="0"
        left="0"
        gradient={{
          display: true,
          colorStart: "accent-solid-weak",
          width: "38%",
          height: "35%",
        }}
        style={{
          animation: `blob2-${seed} ${duration2}s cubic-bezier(0.45, 0, 0.55, 1) infinite`,
        }}
      />

      {/* Blob 3 - Brand Weak */}
      <Background
        position="absolute"
        fill
        bottom="0"
        left="-20%"
        gradient={{
          display: true,
          colorStart: "accent-solid-medium",
          width: "42%",
          height: "25%",
        }}
        style={{
          animation: `blob3-${seed} ${duration3}s cubic-bezier(0.45, 0, 0.55, 1) infinite`,
          mixBlendMode: "plus-lighter",
        }}
      />

      {/* Blob 1 - Brand Strong */}
      <Background
        position="absolute"
        fill
        bottom="0"
        left="10%"
        gradient={{
          display: true,
          colorStart: "brand-solid-strong",
          width: "50%",
          height: "35%",
        }}
        style={{
          animation: `blob1-${seed} ${duration1}s cubic-bezier(0.45, 0, 0.55, 1) infinite`,
          mixBlendMode: "screen",
        }}
      />

      <style
        dangerouslySetInnerHTML={{
          // The keyframes exist only when motion is welcome: under
          // prefers-reduced-motion the animation names resolve to nothing
          // and the blobs hold still. Each blob drifts on both axes and
          // breathes a little in size, on its own period, so the three
          // never move in step.
          __html: `
          @media (prefers-reduced-motion: no-preference) {
          @keyframes blob1-${seed} {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            33% {
              transform: translate(${4 * offset1}rem, -1.5rem) scale(1.08);
            }
            66% {
              transform: translate(${-3 * offset1}rem, 1rem) scale(0.94);
            }
          }

          @keyframes blob2-${seed} {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            33% {
              transform: translate(${-7 * offset2}rem, 1rem) scale(0.92);
            }
            66% {
              transform: translate(${5 * offset2}rem, -1.25rem) scale(1.06);
            }
          }

          @keyframes blob3-${seed} {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            33% {
              transform: translate(${6 * offset3}rem, -1rem) scale(1.1);
            }
            66% {
              transform: translate(${-6 * offset3}rem, 1.5rem) scale(0.96);
            }
          }
          }
        `,
        }}
      />
    </Row>
  );
};

BlobFx.displayName = "BlobFx";

export { BlobFx };
