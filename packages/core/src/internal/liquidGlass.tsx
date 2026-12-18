"use client";

import { type RefObject, useEffect, useId, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Liquid glass on live DOM: the backdrop seen through the element bends at
 * its rim, as through the edge of a lens.
 *
 * Chromium (Chrome, Edge, Opera, Arc) applies an SVG filter as a
 * `backdrop-filter`, so there the element gets a `feDisplacementMap` fed by a
 * map drawn for its own size and corner radius: refraction is strongest at
 * the edge and fades out over a bezel, the middle stays clear. Safari and
 * Firefox parse `backdrop-filter: url()` but don't paint it, so they keep the
 * CSS glass the stylesheet draws for every browser (blur, saturation, an edge
 * highlight and a specular sheen). The check is for Chromium's own API
 * (`navigator.userAgentData`), not the user agent string.
 *
 * Nothing runs per frame: the map is redrawn only when the element's size or
 * radius changes.
 */

/** Whether this browser paints an SVG filter in `backdrop-filter`. */
export function refractsBackdrop(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const data = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } })
    .userAgentData;
  if (!data?.brands?.some((b) => /Chromium/i.test(b.brand))) return false;
  if (typeof CSS === "undefined" || !CSS.supports("backdrop-filter", "url(#a)")) return false;
  // Reduced transparency asks for a plain surface: the stylesheet draws it.
  if (window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches) return false;
  return true;
}

export interface GlassShape {
  width: number;
  height: number;
  radius: number;
}

/** The bezel: how far in from the rim the backdrop bends, in CSS pixels. */
export function bezelWidth({ width, height, radius }: GlassShape): number {
  const short = Math.min(width, height);
  return Math.max(4, Math.min(short * 0.32, Math.max(radius, short * 0.2), 36));
}

/**
 * The displacement map for a rounded rectangle, as RGBA bytes: red is the
 * horizontal shift and green the vertical, 128 for none. Each pixel inside
 * the bezel points inward along the rim's normal, so the edge samples the
 * backdrop from further in (the bend of a lens), easing to nothing at the
 * bezel's inner edge.
 */
export function displacementMap(
  shape: GlassShape,
  scale = 1,
): { data: Uint8ClampedArray<ArrayBuffer>; width: number; height: number } {
  const w = Math.max(1, Math.round(shape.width * scale));
  const h = Math.max(1, Math.round(shape.height * scale));
  const r = Math.min(shape.radius, shape.width / 2, shape.height / 2) * scale;
  const bezel = bezelWidth(shape) * scale;
  const data = new Uint8ClampedArray(new ArrayBuffer(w * h * 4));
  const cx = w / 2;
  const cy = h / 2;
  const hx = cx - r;
  const hy = cy - r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      const qx = Math.abs(px) - hx;
      const qy = Math.abs(py) - hy;
      let nx: number;
      let ny: number;
      let depth: number;
      if (qx > 0 && qy > 0) {
        // In a corner: the normal points out from the corner's centre.
        const len = Math.hypot(qx, qy) || 1;
        nx = qx / len;
        ny = qy / len;
        depth = r - len;
      } else if (qx > qy) {
        nx = 1;
        ny = 0;
        depth = r - qx;
      } else {
        nx = 0;
        ny = 1;
        depth = r - qy;
      }
      nx *= Math.sign(px) || 1;
      ny *= Math.sign(py) || 1;
      const t = depth <= 0 ? 0 : depth >= bezel ? 1 : depth / bezel;
      // Convex: strong at the rim, gone by the bezel's inner edge.
      const m = depth < 0 ? 0 : (1 - t) * (1 - t);
      const i = (y * w + x) * 4;
      data[i] = 128 - nx * m * 127;
      data[i + 1] = 128 - ny * m * 127;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }
  return { data, width: w, height: h };
}

function mapUrl(shape: GlassShape): string | null {
  if (typeof document === "undefined") return null;
  // Half size is plenty: feImage stretches it back and the map is smooth.
  const scale = Math.min(0.5, 256 / Math.max(shape.width, shape.height));
  const map = displacementMap(shape, scale);
  const canvas = document.createElement("canvas");
  canvas.width = map.width;
  canvas.height = map.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.putImageData(new ImageData(map.data, map.width, map.height), 0, 0);
  return canvas.toDataURL();
}

export interface LiquidGlassOptions {
  /** How strongly the rim bends the backdrop, 0 to 1. */
  refraction: number;
  /** Blur under the bend, in pixels. */
  blur: number;
  /** Colour saturation of what shows through. */
  saturation: number;
  /** Off: plain CSS glass everywhere. */
  enabled?: boolean;
}

/**
 * Measures the element and, where the browser can, returns the filter that
 * refracts its backdrop: a `backdrop-filter` value for its style and the SVG
 * that defines it, rendered into the body.
 */
export function useLiquidGlass(
  ref: RefObject<HTMLElement | null>,
  { refraction, blur, saturation, enabled = true }: LiquidGlassOptions,
): { backdropFilter?: string; svg: React.ReactNode } {
  const id = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [supported, setSupported] = useState(false);
  const [shape, setShape] = useState<GlassShape | null>(null);
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    setSupported(enabled && refractsBackdrop());
  }, [enabled]);

  useEffect(() => {
    const el = ref.current;
    if (!supported || !el) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = Math.round(el.offsetWidth);
        const height = Math.round(el.offsetHeight);
        const radius = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        setShape((prev) =>
          prev && prev.width === width && prev.height === height && prev.radius === radius
            ? prev
            : { width, height, radius },
        );
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [ref, supported]);

  useEffect(() => {
    if (!shape || shape.width < 2 || shape.height < 2) return setHref(null);
    setHref(mapUrl(shape));
  }, [shape]);

  if (!supported || !shape || !href) return { svg: null };

  const scale = Math.round(bezelWidth(shape) * 1.6 * Math.max(0, Math.min(1, refraction)));
  const svg = createPortal(
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <filter
        id={id}
        x="0"
        y="0"
        width={shape.width}
        height={shape.height}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
        <feImage
          href={href}
          x="0"
          y="0"
          width={shape.width}
          height={shape.height}
          preserveAspectRatio="none"
          result="map"
        />
        <feDisplacementMap
          in="soft"
          in2="map"
          scale={scale}
          xChannelSelector="R"
          yChannelSelector="G"
          result="bent"
        />
        <feColorMatrix in="bent" type="saturate" values={String(saturation)} />
      </filter>
    </svg>,
    document.body,
  );
  return { backdropFilter: `url(#${id})`, svg };
}

/**
 * The refraction as a component: measures `target`, and in Chromium puts the
 * SVG backdrop filter on it (inline, over the CSS glass's blur) and renders
 * the filter. Renders nothing elsewhere. Button loads it lazily for
 * `variant="glass"`, so other buttons don't carry it.
 */
export function GlassFilter({
  target,
  ...options
}: LiquidGlassOptions & { target: RefObject<HTMLElement | null> }) {
  const glass = useLiquidGlass(target, options);
  const value = glass.backdropFilter;
  useLayoutEffect(() => {
    const el = target.current;
    if (!el || !value) return;
    el.style.backdropFilter = value;
    return () => {
      el.style.backdropFilter = "";
    };
  }, [target, value]);
  return glass.svg;
}

export default GlassFilter;
