"use client";

import { Flex, type Speed, useReducedMotion } from "@once-ui-system/core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import styles from "./GradientFx.module.scss";
import { canvasColor, watchTheme } from "./internal/canvasStage.js";
import { cssColor } from "./internal/cssColor.js";
import classNames from "./internal/cx.js";
import { prefersReducedMotionNow } from "./internal/reducedMotion.js";
import { createShaderStage, rgbOf, supportsWebGL } from "./internal/shaderStage.js";
import { speedFactor } from "./internal/speed.js";

export interface GradientFxProps extends React.ComponentProps<typeof Flex> {
  /**
   * The colour ramp, from shadow to highlight (2 to 6 stops): tokens
   * (`brand-solid-strong`, `accent-weak`), custom properties (`--my-color`) or
   * CSS colours. The first is the field's ground. Read again when the theme changes.
   */
  colors?: string[];
  /** A multiplier on the designed drift (`1`), or `"slow"`/`"medium"`/`"fast"` (0.5, 1, 2). */
  speed?: Speed;
  /** Film grain, 0 (clean) to 1 (heavy). Default 0.35. */
  grain?: number;
  /** How soft the bands are, 0 (crisp ribbons) to 1 (a haze). Default 0.6. */
  blur?: number;
  /** Degrees the bands run along; 0 is left to right, positive turns them clockwise. Default -30. */
  angle?: number;
  /** Picks the field: the same seed draws the same field, on every visit. */
  seed?: number;
  /**
   * Long light sweeps across the field, along `angle`: each has a sharp
   * leading edge that falls off softly, like a beam against the soft blobs.
   * 0 (none, the default) to 1 (bright).
   */
  beams?: number;
  /**
   * Fades the field to its ground colour toward the bottom, so content below
   * sits on solid ground: the share of the height the fade takes, 0 (none) to 1.
   */
  fade?: number;
  /**
   * A designed look, as a starting point: its colours, beams, fade, blur and
   * angle apply where the matching prop is not given. `aurora`: violet and
   * electric-blue light over deep navy, a red-magenta glow at the far edge,
   * two beams and a fade at the bottom.
   */
  preset?: "aurora";
  reducedMotion?: boolean | "auto";
  children?: React.ReactNode;
}

const DEFAULT_COLORS = [
  "page-background",
  "brand-background-strong",
  "brand-solid-strong",
  "accent-solid-medium",
  "accent-solid-weak",
];

const MAX_STOPS = 6;

/** Designed looks. Their colours are artwork, so they are literal. */
const PRESETS = {
  aurora: {
    colors: ["#03041a", "#080c42", "#1c25c2", "#4a3ef2", "#8e46f2", "#f0365e"],
    beams: 0.7,
    fade: 0.3,
    blur: 0.9,
    grain: 0.2,
    angle: -32,
    // Most of the field rests in the navy; the light and the red stay at the edges.
    level: -0.14,
  },
} as const;

/** How long a new palette takes to blend in, in ms. */
const BLEND_MS = 1200;

/** The palette the shader draws: the current ramp, and the one it is blending from. */
interface PaletteState {
  colors: string[];
  palette: Float32Array;
  from: string[];
  fromPalette: Float32Array;
  /** When the blend began, on the `performance.now()` clock. */
  start: number;
}

const clamp01 = (value: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;

/** A small seeded random, so the server and the browser draw the same blobs. */
const seeded = (seed: number, i: number) => {
  const x = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// 2D simplex noise: Ian McEwan and Stefan Gustavson, Ashima Arts (MIT).
const FRAGMENT = `precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_offset;
uniform vec2 u_dir;
uniform float u_soft;
uniform float u_grain;
uniform float u_frame;
uniform vec3 u_colors[${MAX_STOPS}];
uniform float u_count;
uniform vec3 u_from[${MAX_STOPS}];
uniform float u_fromCount;
uniform float u_mix;
uniform float u_beams;
uniform float u_level;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 ramp(vec3 stops[${MAX_STOPS}], float count, float t) {
  float x = clamp(t, 0.0, 1.0) * (count - 1.0);
  vec3 color = stops[0];
  for (int i = 1; i < ${MAX_STOPS}; i++) {
    if (float(i) < count) {
      color = mix(color, stops[i], smoothstep(0.0, 1.0, clamp(x - float(i - 1), 0.0, 1.0)));
    }
  }
  return color;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  // Turn the plane so the bands run along u_dir, then stretch along them:
  // a few broad ribbons, not a marble.
  vec2 q = vec2(dot(p, u_dir), dot(p, vec2(-u_dir.y, u_dir.x)));
  q *= vec2(0.32, 1.0) * mix(1.9, 1.05, u_soft);

  float t = u_time * 0.035;
  vec2 o = u_offset;
  // A gentle domain warp, so the ribbons bend and flow through each other.
  vec2 w = vec2(
    snoise(q * 0.6 + o + vec2(t, -t * 0.5)),
    snoise(q * 0.6 + o.yx + vec2(4.1, 7.3) - vec2(t * 0.7, t))
  );
  vec2 r = q + w * 0.45 + vec2(-t * 0.6, t * 0.25);
  // Softness takes the finer octaves away.
  float n = snoise(r + o) * 0.72
    + snoise(r * 2.1 + o + 3.1) * 0.24 * (1.0 - u_soft * 0.75)
    + snoise(r * 4.3 + o + 7.7) * 0.10 * (1.0 - u_soft);
  // A slow light across the field, so one side rests in shadow.
  float light = dot(p, vec2(u_dir.y, -u_dir.x)) * 0.5 + dot(p, u_dir) * 0.2;
  float v = 0.48 + u_level + n * 0.55 + light;

  // Beams: across the bands, a sharp leading edge and a long soft tail, bent
  // a little by the noise so they read as light, not as a ruler.
  vec2 across = vec2(-u_dir.y, u_dir.x);
  float s = dot(p, across) + snoise(q * 0.35 + o + vec2(t * 0.4, 0.0)) * 0.06;
  float c1 = -0.18 + sin(t * 1.3 + o.x) * 0.04;
  float c2 = 0.22 + cos(t * 1.1 + o.y) * 0.05;
  float b1 = smoothstep(c1 - 0.004, c1 + 0.012, s) * exp(-(s - c1) * 5.0);
  float b2 = smoothstep(c2 - 0.004, c2 + 0.012, s) * exp(-(s - c2) * 7.0);
  v += u_beams * (b1 * 0.42 + b2 * 0.3);
  v = smoothstep(0.0, 1.0, v);

  // While the palette changes, the old ramp blends into the new one.
  vec3 color = mix(ramp(u_from, u_fromCount, v), ramp(u_colors, u_count, v), u_mix);

  // Film grain, a fresh pattern each frame; and a hair of dither against banding.
  float g = hash12(gl_FragCoord.xy + u_frame * vec2(37.0, 17.0)) - 0.5;
  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += g * u_grain * (0.10 + 0.22 * (1.0 - abs(lum - 0.45)));
  color += (hash12(gl_FragCoord.yx + 3.7) - 0.5) / 255.0;

  gl_FragColor = vec4(color, 1.0);
}
`;

/**
 * An animated grain gradient: soft colour bands that drift slowly through
 * each other, under fine film grain. A WebGL shader draws it; the server and
 * any browser without WebGL get the CSS look (blurred blobs and SVG grain),
 * which the shader fades in over. Off screen it sleeps, and under reduced
 * motion it holds one still frame.
 *
 * Put it behind content as a background: children sit on top.
 */
const GradientFx = ({
  ref: forwardedRef,
  colors: colorsProp,
  speed: speedProp,
  grain: grainProp,
  blur: blurProp,
  angle: angleProp,
  seed = 0,
  beams: beamsProp,
  fade: fadeProp,
  preset: presetName,
  reducedMotion = "auto",
  children,
  className,
  style,
  ...rest
}: GradientFxProps) => {
  const preset = presetName ? PRESETS[presetName] : undefined;
  const colors = (
    colorsProp?.length ? colorsProp : preset ? [...preset.colors] : DEFAULT_COLORS
  ).slice(0, MAX_STOPS);
  const angle = angleProp ?? preset?.angle ?? -30;
  const beams = clamp01(beamsProp ?? preset?.beams ?? 0, 0);
  const fade = clamp01(fadeProp ?? preset?.fade ?? 0, 0);
  if (colors.length === 1) colors.unshift("page-background");
  const colorsKey = colors.join("|");
  const speed = speedFactor(speedProp);
  const grain = clamp01(grainProp ?? preset?.grain ?? 0.35, 0.35);
  const blur = clamp01(blurProp ?? preset?.blur ?? 0.6, 0.6);
  const { shouldAnimate } = useReducedMotion(reducedMotion);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    if (forwardedRef) {
      if ("current" in forwardedRef) {
        forwardedRef.current = containerRef.current;
      } else if (typeof forwardedRef === "function") {
        forwardedRef(containerRef.current);
      }
    }
  }, [forwardedRef]);

  const motion =
    reducedMotion === false
      ? true
      : reducedMotion === true
        ? false
        : shouldAnimate && !prefersReducedMotionNow();

  // The latest props, read by the running shader each frame, so a new
  // palette, softness, angle or seed changes the field without rebuilding it.
  const level = preset?.level ?? 0;
  const live = useRef({ colors, grain, blur, angle, seed, beams, level });
  live.current = { colors, grain, blur, angle, seed, beams, level };
  const paletteRef = useRef<PaletteState | null>(null);
  const handleRef = useRef<ReturnType<typeof createShaderStage>>(null);

  const readPalette = (container: HTMLElement, list: string[]) => {
    const flat = new Float32Array(MAX_STOPS * 3);
    list.forEach((c, i) => {
      const rgb = rgbOf(canvasColor(container, c)) ?? [0, 0, 0];
      flat.set(rgb, i * 3);
    });
    return flat;
  };

  // One shader for the life of the component; only switching motion on or off sets it up again.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the other props are read live from `live`
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    if (!supportsWebGL()) {
      setWebgl(false);
      return;
    }

    const first = live.current.colors;
    const firstPalette = readPalette(container, first);
    const state: PaletteState = {
      colors: first,
      palette: firstPalette,
      from: first,
      fromPalette: firstPalette,
      start: Number.NEGATIVE_INFINITY,
    };
    paletteRef.current = state;
    let frameCount = 0;

    const handle = createShaderStage(canvas, container, {
      fragment: FRAGMENT,
      startTime: seeded(live.current.seed, 3) * 60,
      onReady: () => setReady(true),
      onLost: () => {
        setReady(false);
        setWebgl(false);
      },
      frame: (stage, time) => {
        const { gl, uniform } = stage;
        const now = live.current;
        const radians = (now.angle * Math.PI) / 180;
        const progress = Math.min(1, Math.max(0, (performance.now() - state.start) / BLEND_MS));
        frameCount = (frameCount + 1) % 997;
        gl.uniform2f(uniform("u_res"), stage.width, stage.height);
        gl.uniform1f(uniform("u_time"), time);
        gl.uniform2f(
          uniform("u_offset"),
          seeded(now.seed, 1) * 40 - 20,
          seeded(now.seed, 2) * 40 - 20,
        );
        gl.uniform2f(uniform("u_dir"), Math.cos(radians), -Math.sin(radians));
        gl.uniform1f(uniform("u_soft"), now.blur);
        gl.uniform1f(uniform("u_grain"), now.grain);
        gl.uniform1f(uniform("u_beams"), now.beams);
        gl.uniform1f(uniform("u_level"), now.level);
        gl.uniform1f(uniform("u_frame"), motion ? frameCount : 0);
        gl.uniform3fv(uniform("u_colors"), state.palette);
        gl.uniform1f(uniform("u_count"), state.colors.length);
        gl.uniform3fv(uniform("u_from"), state.fromPalette);
        gl.uniform1f(uniform("u_fromCount"), state.from.length);
        gl.uniform1f(uniform("u_mix"), progress * progress * (3 - 2 * progress));
      },
    });
    if (!handle) {
      setWebgl(false);
      return;
    }
    handleRef.current = handle;
    setWebgl(true);
    handle.setRate(speed);
    if (motion) handle.play();
    else handle.paint();

    const unwatch = watchTheme(() => {
      state.palette = readPalette(container, state.colors);
      state.fromPalette = readPalette(container, state.from);
      if (!motion) handle.paint();
    });

    return () => {
      unwatch();
      handle.stop();
      handleRef.current = null;
      paletteRef.current = null;
      setReady(false);
    };
  }, [motion]);

  // A new palette blends in from the one on screen; held still, it changes at once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: colorsKey stands for colors
  useEffect(() => {
    const state = paletteRef.current;
    const container = containerRef.current;
    if (!state || !container || state.colors.join("|") === colorsKey) return;
    // Caught mid-blend, start from what is on screen: with the same number of
    // stops that is the two ramps mixed stop by stop; otherwise the newer one.
    const progress = Math.min(1, Math.max(0, (performance.now() - state.start) / BLEND_MS));
    const eased = progress * progress * (3 - 2 * progress);
    if (eased < 1 && state.from.length === state.colors.length) {
      state.fromPalette = state.fromPalette.map((c, i) => c + (state.palette[i] - c) * eased);
    } else {
      state.fromPalette = state.palette;
    }
    state.from = state.colors;
    state.colors = colors;
    state.palette = readPalette(container, colors);
    state.start = motion ? performance.now() : Number.NEGATIVE_INFINITY;
    if (!motion) handleRef.current?.paint();
  }, [colorsKey]);

  useEffect(() => {
    handleRef.current?.setRate(speed);
  }, [speed]);

  // Held still, the field is drawn again when its look changes (the shader
  // reads the new values live; the first still is drawn at setup).
  const lookKey = `${grain}|${blur}|${angle}|${seed}|${beams}|${level}`;
  const drawnLook = useRef(lookKey);
  useEffect(() => {
    if (drawnLook.current === lookKey) return;
    drawnLook.current = lookKey;
    if (!motion) handleRef.current?.paint();
  }, [lookKey, motion]);

  // The CSS look: one blob per colour after the ground, placed by the seed.
  const blobs = colors.slice(1).map((color, i) => {
    // Rounded, so the server's markup and the browser's agree to the digit.
    const r = (k: number) => Math.round(seeded(seed, 10 + i * 7 + k) * 1000) / 1000;
    const fix = (n: number) => Math.round(n * 100) / 100;
    return {
      key: `${i}-${color}`,
      style: {
        "--gradient-fx-color": cssColor(color),
        "--gradient-fx-angle": `${fix(angle + (r(0) - 0.5) * 30)}deg`,
        "--gradient-fx-dx": `${fix((r(1) - 0.5) * 30)}%`,
        "--gradient-fx-dy": `${fix((r(2) - 0.5) * 20)}%`,
        "--gradient-fx-duration": `${fix((14 + r(3) * 10) / speed)}s`,
        "--gradient-fx-delay": `${fix(-r(4) * 20)}s`,
        left: `${fix(10 + r(5) * 45 + i * 6)}%`,
        top: `${fix(15 + r(6) * 40 + i * 5)}%`,
      } as React.CSSProperties,
    };
  });

  const showCanvas = webgl && ready;

  return (
    <Flex
      ref={containerRef}
      fill
      overflow="hidden"
      className={classNames(styles.field, className)}
      style={
        {
          "--gradient-fx-base": cssColor(colors[0]),
          "--gradient-fx-blur": `${2 + blur * 6}rem`,
          "--gradient-fx-grain": String(Math.round(grain * 80) / 100),
          "--gradient-fx-beam-angle": `${90 - angle}deg`,
          "--gradient-fx-beams": String(beams),
          "--gradient-fx-fade": `${Math.round((1 - fade) * 100)}%`,
          ...style,
        } as React.CSSProperties
      }
      {...rest}
    >
      <div
        className={classNames(styles.layer, styles.base)}
        aria-hidden="true"
        data-still={motion && !showCanvas ? undefined : "true"}
        data-hidden={showCanvas ? "true" : undefined}
      >
        <div className={styles.blobs}>
          {blobs.map((blob) => (
            <div key={blob.key} className={styles.blob} style={blob.style} />
          ))}
        </div>
        {beams > 0 && <div className={styles.beams} />}
        {grain > 0 && <div className={styles.grain} />}
      </div>
      {webgl && (
        <div className={styles.layer} aria-hidden="true">
          {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex is not focusable; this one is decoration */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={styles.canvas}
            data-ready={ready ? "true" : "false"}
          />
        </div>
      )}
      {fade > 0 && <div className={classNames(styles.layer, styles.fade)} aria-hidden="true" />}
      {children}
    </Flex>
  );
};

GradientFx.displayName = "GradientFx";

export { GradientFx };
