"use client";

import { Flex, useReducedMotion } from "@once-ui-system/core";
import type React from "react";
import { useCallback, useEffect, useRef } from "react";
import { cannotHover } from "./internal/pointer.js";
import { composeTransform, translateTransform } from "./internal/translate.js";
import styles from "./TiltFx.module.scss";

interface TiltFxProps extends React.ComponentProps<typeof Flex> {
  children: React.ReactNode;
  intensity?: number;
  reducedMotion?: boolean | "auto";
  /** A soft highlight that follows the pointer across the face. On by default. */
  light?: boolean;
}

/**
 * One spring per channel: rotation about x and y, lift toward the viewer, the
 * light's position and its strength. Stiff enough to keep up with a hand,
 * damped just under critical so it lands with a small settle on leave.
 */
const STIFFNESS = 210;
const DAMPING = 22;
const REST = 0.001;

type Channel = { value: number; velocity: number; target: number };
const channel = (value: number): Channel => ({ value, velocity: 0, target: value });
const CHANNELS = ["rx", "ry", "z", "lx", "ly", "light"] as const;
type Channels = Record<(typeof CHANNELS)[number], Channel>;

const TiltFx = ({
  ref,
  children,
  intensity = 1,
  reducedMotion = "auto",
  light = true,
  ...rest
}: TiltFxProps) => {
  const internalRef = useRef<HTMLDivElement>(null);

  const mergedRef = useCallback(
    (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref],
  );
  const isTouchDeviceRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const springs = useRef<Channels>({
    rx: channel(0),
    ry: channel(0),
    z: channel(0),
    lx: channel(50),
    ly: channel(50),
    light: channel(0),
  });

  const { shouldAnimate } = useReducedMotion(reducedMotion);

  // The tilt is written over the element's transform, which Flex resolves
  // from `translateX`/`translateY`: keep the translate in front of it, or a
  // hover moves the element back to where the props had not put it.
  const translate = translateTransform(rest.translateX, rest.translateY);
  const translateRef = useRef(translate);
  translateRef.current = translate;

  useEffect(() => {
    isTouchDeviceRef.current = cannotHover();
  }, []);

  const draw = useCallback(() => {
    const element = internalRef.current;
    if (!element) return;
    const s = springs.current;
    element.style.transform =
      composeTransform(
        translateRef.current,
        `perspective(1000px) translate3d(0, 0, ${s.z.value.toFixed(2)}px) rotateX(${s.rx.value.toFixed(3)}deg) rotateY(${s.ry.value.toFixed(3)}deg)`,
      ) ?? "";
    element.style.setProperty("--tilt-fx-x", `${s.lx.value.toFixed(2)}%`);
    element.style.setProperty("--tilt-fx-y", `${s.ly.value.toFixed(2)}%`);
    element.style.setProperty("--tilt-fx-light", Math.max(0, s.light.value).toFixed(3));
  }, []);

  const step = useCallback(
    (time: number) => {
      frameRef.current = null;
      const last = lastTimeRef.current;
      lastTimeRef.current = time;
      // A frame's step is capped so a background tab does not fling the card.
      const dt = last === null || time <= last ? 1 / 60 : Math.min((time - last) / 1000, 1 / 30);
      let moving = false;
      for (const key of CHANNELS) {
        const c = springs.current[key];
        const force = STIFFNESS * (c.target - c.value) - DAMPING * c.velocity;
        c.velocity += force * dt;
        c.value += c.velocity * dt;
        if (Math.abs(c.target - c.value) > REST || Math.abs(c.velocity) > REST) moving = true;
        else {
          c.value = c.target;
          c.velocity = 0;
        }
      }
      draw();
      if (moving) frameRef.current = window.requestAnimationFrame(step);
      else lastTimeRef.current = null;
    },
    [draw],
  );

  const wake = useCallback(() => {
    if (frameRef.current === null) frameRef.current = window.requestAnimationFrame(step);
  }, [step]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDeviceRef.current || !shouldAnimate) return;
    const element = internalRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const deltaX = x * 2 - 1;
    const deltaY = y * 2 - 1;

    const s = springs.current;
    s.rx.target = -deltaY * 2 * intensity;
    s.ry.target = -deltaX * 2 * intensity;
    s.z.target = 30 * intensity;
    s.lx.target = x * 100;
    s.ly.target = y * 100;
    s.light.target = light ? 1 : 0;
    wake();
  };

  const handleMouseLeave = () => {
    if (isTouchDeviceRef.current || !shouldAnimate) return;
    const s = springs.current;
    s.rx.target = 0;
    s.ry.target = 0;
    s.z.target = 0;
    s.light.target = 0;
    wake();
  };

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <Flex
      ref={mergedRef}
      overflow="hidden"
      position="relative"
      className={styles.tiltFx}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      {children}
      {light && shouldAnimate ? <span aria-hidden="true" className={styles.light} /> : null}
    </Flex>
  );
};

export { TiltFx };

TiltFx.displayName = "TiltFx";
