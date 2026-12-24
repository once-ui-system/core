"use client";

import type React from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Flex } from "../../components/Flex.js";
import type { LeafPropsOf } from "../../interfaces.js";
import type { CSSUnit } from "../../types.js";
import classNames from "../../utils/cx.js";
import { tokenLength } from "../../utils/layoutClasses.js";
import { accessoryLayers, isMascotAccessory, type MascotAccessory } from "./accessories.js";
import { type AudioLevelSource, createAudioMeter } from "./audioLevel.js";
import { mascotDesignProps } from "./design.js";
import {
  baseMood,
  EyeGlyph,
  effectsFor,
  eyeGlyph,
  KawaiiLayer,
  type MascotBaseMood,
  type MascotEffect,
  type MascotKawaiiMood,
} from "./kawaii.js";
import styles from "./Mascot.module.scss";
import { MascotCube } from "./MascotCube.js";
import { type MascotIdentityLayer, mascotIdentity } from "./mascotIdentities.js";
import {
  facetFill,
  furStrands,
  hairFill,
  lowPolyFacets,
  type MascotMedium,
  MediumFilter,
  mediumTarget,
} from "./mascotMedium.js";
import {
  accessoryBody,
  bodyShape,
  clamp,
  DEFAULT_LOOK,
  EYE_BOX,
  mascotLook,
  TILE,
} from "./mascotShape.js";
import { useMascotSkin } from "./mascotSkin.js";
import { readSeedWords } from "./mascotWords.js";

export { mascotLook };

export type MascotState = "idle" | "listening" | "thinking" | "speaking" | "sleeping";
/** Everyday moods, and kawaii ones (`love`, `excited`, `laughing`, `embarrassed`, `crying`, `angry`, `confused`) that add effects. */
export type MascotMood = MascotBaseMood | MascotKawaiiMood;
export type { MascotEffect };

/** Everything that makes one character look different from another. */
export interface MascotLook {
  /** A scheme (`brand`, `accent`, `neutral`) or any CSS color. Every shade is derived from it. */
  color?: "brand" | "accent" | "neutral" | (string & {});
  /** From 0, a rounded square, through a squircle, to 1, a circle. */
  roundness?: number;
  /** Width over height of the body: below 1 is tall, above 1 is wide. */
  aspect?: number;
  /** Your own outline instead: an SVG path in a 200 × 200 box. */
  bodyPath?: string;
  /** How the body takes light. */
  surface?: "glossy" | "matte" | "flat" | "glass";
  /**
   * `tile`, the Once UI mark's tile, turns like the logo loader while thinking.
   * Or `pill`, `round`, `wide`, `dot`, or your own SVG path drawn around 0,0 in a 40 × 40 box.
   */
  eyes?: "tile" | "pill" | "round" | "wide" | "dot" | { path: string };
  /** Scale of the eyes, 1 by default. */
  eyeSize?: number;
  /** Distance between the eyes, 1 by default. */
  eyeSpacing?: number;
  /** Moves the eyes up (below 0) or down (above 0), from -1 to 1. */
  eyeHeight?: number;
  /** The eyes' color. Defaults to a near-black tinted by the body. */
  eyeColor?: string;
  /** A mouth that follows the mood and moves while speaking. */
  mouth?: "none" | "smile" | "dot" | "line";
  /** Brows that follow the mood. */
  brows?: boolean;
  cheeks?: boolean;
  /** How it moves: `calm` is slow and small, `bouncy` is quick and springy. */
  personality?: "calm" | "default" | "bouncy";
  /**
   * With `working="cube"`: the cube's sides. `classic` (default), `tints` of the color, `mono`,
   * or a color per side. The front follows `color` unless you set it.
   */
  sides?:
    | "classic"
    | "tints"
    | "mono"
    | Partial<Record<"top" | "front" | "right" | "bottom" | "back" | "left", string>>;
  /** With `working="cube"`: `flat` paints the eyes, brows and mouth on without light. */
  face?: "3d" | "flat";
  /**
   * How it is drawn. `vector` (default) is the flat mascot; `fur`, `plush` and `clay` give the
   * body a material, `pixel` turns the whole mascot into a sprite, `lowpoly` cuts the body into
   * lit facets and `toon` inks it with cel shading. Every one is an SVG filter or plain shapes,
   * so it animates live with no WebGL; with reduced motion it holds still like the vector one.
   */
  medium?: MascotMedium;
}

export interface MascotProps extends MascotLook, Omit<LeafPropsOf<"div">, "children" | "color"> {
  /**
   * `cube`: the mascot is drawn in 3D, and while it thinks it turns into a 2 × 2 cube, the Once UI
   * mark, and solves it with no face showing. When it stops thinking the cube clicks into place,
   * shows the logo for a beat and softens back into the mascot. `d20`: the same, but it firms
   * into a twenty-sided die that tumbles while it thinks and lands face on when it stops. Both
   * need WebGL; without it the flat mascot shows instead.
   */
  working?: "cube" | "d20";
  /**
   * Kawaii effects: heart, star or laughing eyes, blush, tears, a sweat drop, an anger mark and
   * symbols rising off the head. `true` (default) draws the ones a mood brings, `false` none, and a
   * list adds those to any mood.
   */
  effects?: boolean | MascotEffect[];
  /** A click or tap pokes it: it squashes, blinks and looks surprised for a moment. On by default. */
  poke?: boolean;
  /** What the assistant is doing. Each state has its own pose and motion. */
  state?: MascotState;
  /** The expression on top of the state. */
  mood?: MascotMood;
  /**
   * A string or number that picks a whole look; props you pass win over it. Words in it describe
   * the mascot ("happy-red-fox", "sleepyPandaDJ"), and the rest comes from its hash. See `mascotLook`.
   */
  seed?: string | number;
  /**
   * A seed that names a canonical mascot ("once-ui", "quasar", a Dopler product) draws that
   * character instead of a generated one. On by default; pass `false` for seeds people type
   * (usernames, agent names) unless that person owns the identity. See `mascotIdentity`.
   */
  canonical?: boolean;
  /**
   * Something it wears, moving with the body. A built-in one (`antenna`, `bow`, `beanie`,
   * `headphones`, `sprout`, `helmet`, `crown`, `catEars`, `partyHat`), a piece of the trade
   * wardrobe (hats: `cap`, `hardHat`, `chefHat`, `beret`, `topHat`, `gradCap`, `headband`;
   * worn: `glasses`, `scarf`, `bowTie`, `apron`, `badge`; held, at most two: `box`, `wrench`,
   * `cup`, `pottedPlant`, `laptop`, `paintbrush`, `book`, `camera`, `shoppingBag`, `dumbbell`,
   * `scissors`, `key`), several at once as a list, or your own SVG drawn in the body's
   * 200 × 200 box. Built-ins fit any body shape.
   */
  accessory?: MascotAccessory | MascotAccessory[] | React.ReactNode;
  /**
   * The built-in accessories' color, in place of each one's own: one for all, or one per
   * piece, such as `{ cap: "#ff7a1a", box: "#c98b4f" }`.
   */
  accessoryColor?: string | Partial<Record<MascotAccessory, string>>;
  /**
   * A short mark, up to three letters, set on the pieces with room for one: a cap's front,
   * a box, an apron, a badge, a bag, a book, a cup or a laptop's lid.
   */
  accessoryMark?: string;
  /** The soft shadow on the floor under the mascot. On by default; `false` hides it. */
  shadow?: boolean;
  /**
   * Shapes it wears as path data in the body's 200 × 200 box, sorted behind the body, on it or
   * in front of the face (see `MascotIdentityLayer`). Drawn when `accessory` is unset; a
   * `MascotDesign` carries them as plain JSON.
   */
  layers?: readonly MascotIdentityLayer[];
  /**
   * A Once UI username: draws that person's mascot, the one their name hatched or the one they
   * saved in the character designer on once-ui.com, so it is the same in every app. Opt-in:
   * only this prop fetches anything, once per name per page, and only the look comes back.
   * Props you pass still win over it. Until it arrives (at most a moment) the mascot is
   * hidden; if it can't be read, the name is used as a seed.
   */
  username?: string;
  /** Where `username` skins are read from. Defaults to once-ui.com's public endpoint. */
  skinSource?: string;
  /**
   * Something on the face, such as a beak, a nose, glasses or whiskers, drawn in the body's
   * 200 × 200 box. It rides on the face layer, so it follows the gaze, the thinking, sleeping
   * and sad poses and a poke, as the eyes and cheeks do. `accessory` moves with the body and
   * only leans a little toward where the mascot looks.
   */
  faceAccessory?: React.ReactNode;
  /** `pointer` follows the cursor, `{ x, y }` from -1 to 1 looks that way, `center` looks ahead. */
  lookAt?: "pointer" | "center" | { x: number; y: number };
  /** Loudness from 0 to 1 that drives the body (and mouth) while speaking. Takes precedence over `source`. */
  level?: number;
  /** The reply's `<audio>` element, a stream or an `AnalyserNode`, to move with. */
  source?: AudioLevelSource | null;
  /** A t-shirt size, a number on the token scale (`48` is 3rem), or a CSS length. */
  size?: "s" | "m" | "l" | "xl" | number | CSSUnit;
  /** What screen readers hear. Defaults to "Assistant" and the state. */
  "aria-label"?: string;
}

const SIZE = { s: 32, m: 48, l: 96, xl: 160 } as const;
const SCHEMES = new Set(["brand", "accent", "neutral"]);

const STATE_LABEL: Record<MascotState, string> = {
  idle: "Assistant",
  listening: "Assistant, listening",
  thinking: "Assistant, thinking",
  speaking: "Assistant, speaking",
  sleeping: "Assistant, asleep",
};

function EyeShape({ kind, w, h }: { kind: MascotLook["eyes"]; w: number; h: number }) {
  if (kind === "tile") {
    return (
      <g className={styles.tile}>
        <path
          d={TILE}
          transform={`scale(${w / 244}) translate(-295 -165)`}
          className={classNames(styles.ink, styles.tileInk)}
        />
      </g>
    );
  }
  if (typeof kind === "object") {
    return <path d={kind.path} className={styles.ink} />;
  }
  return (
    <>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={Math.min(w, h) / 2}
        className={styles.ink}
      />
      <ellipse
        cx={-w * 0.16}
        cy={-h * 0.24}
        rx={w * 0.17}
        ry={Math.min(w, h) * 0.17}
        className={styles.glint}
      />
    </>
  );
}

function Eye({
  id,
  side,
  x,
  y,
  look,
}: {
  id: string;
  side: -1 | 1;
  x: number;
  y: number;
  look: Required<Pick<MascotLook, "eyes" | "eyeSize">>;
}) {
  const box = typeof look.eyes === "object" ? EYE_BOX.custom : EYE_BOX[look.eyes];
  const w = box.w * look.eyeSize;
  const h = box.h * look.eyeSize;
  const name = side < 0 ? "l" : "r";
  // Lids are the edges of two clip rectangles: the top one comes down, the bottom one comes up.
  return (
    <g
      className={classNames(styles.eye, side < 0 ? styles.left : styles.right)}
      style={{ "--eye-h": `${h + 8}px` } as React.CSSProperties}
    >
      <defs>
        <clipPath id={`${id}-top-${name}`}>
          <rect
            x={x - w}
            y={y - h / 2 - 4}
            width={w * 2}
            height={h * 3}
            className={styles.lidTop}
            style={{ transformOrigin: `${x}px ${y}px` }}
          />
        </clipPath>
        <clipPath id={`${id}-bottom-${name}`}>
          <rect
            x={x - w}
            y={y + h / 2 + 4 - h * 3}
            width={w * 2}
            height={h * 3}
            className={styles.lidBottom}
            style={{ transformOrigin: `${x}px ${y}px` }}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-top-${name})`}>
        <g clipPath={`url(#${id}-bottom-${name})`}>
          <g transform={`translate(${x} ${y})`}>
            <g className={styles.lid}>
              <EyeShape kind={look.eyes} w={w} h={h} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

function Mouth({
  kind,
  mood,
  state,
  laugh = false,
}: {
  kind: MascotLook["mouth"];
  mood: MascotBaseMood;
  state: MascotState;
  /** A wide open grin, for laughing eyes. */
  laugh?: boolean;
}) {
  if (kind === "none") return null;
  if (laugh && state !== "speaking") {
    return <path d="M-12 -3Q0 -5 12 -3Q10 13 0 13Q-10 13-12 -3Z" className={styles.ink} />;
  }
  if (state === "speaking") {
    return (
      <g className={styles.talk}>
        <ellipse cx={0} cy={0} rx={kind === "dot" ? 6 : 10} ry={7} className={styles.ink} />
      </g>
    );
  }
  if (state === "sleeping" || kind === "dot") {
    const r = mood === "surprised" ? 6 : state === "sleeping" ? 3 : 4;
    return <ellipse cx={0} cy={0} rx={r} ry={r * 1.15} className={styles.ink} />;
  }
  if (mood === "surprised") return <ellipse cx={0} cy={1} rx={6} ry={7.5} className={styles.ink} />;
  const curve =
    mood === "happy" || mood === "wink"
      ? 9
      : mood === "sad"
        ? -6
        : mood === "skeptical" || mood === "determined" || state === "thinking"
          ? 0
          : kind === "line"
            ? 1
            : 5;
  const tilt = mood === "skeptical" || state === "thinking" ? 3 : 0;
  return (
    <path
      d={`M-11 ${-tilt - curve / 3} Q0 ${curve} 11 ${tilt - curve / 3}`}
      className={styles.line}
    />
  );
}

/**
 * An animated companion for an assistant: one soft, single-color shape with
 * eyes. It idles, listens, thinks, speaks and sleeps, with a mood on top, and
 * by default its eyes are the Once UI mark's tiles, which turn like the logo
 * loader while it thinks.
 *
 * Every part of the look is a prop (`MascotLook`), or comes from a `seed`, so
 * two products never have to share a character. With reduced motion it holds
 * still and keeps its expressions.
 *
 * `working="cube"` draws it in 3D: while it thinks it becomes the Once UI cube
 * and solves it, then shows the logo and softens back with its face.
 * `working="d20"` firms into a twenty-sided die that tumbles and lands instead.
 */
const Mascot = (props: MascotProps) =>
  props.username !== undefined ? <SkinnedMascot {...props} /> : <MascotBody {...props} />;

/** A mascot drawn from a username's skin, with the props passed on top. */
const SkinnedMascot = ({ username, skinSource, style, ...props }: MascotProps) => {
  const { skin, ready } = useMascotSkin(username, skinSource);
  const fromSkin: Partial<MascotProps> = skin
    ? {
        ...mascotDesignProps(skin.design),
        ...(skin.identity ? { seed: skin.identity, canonical: true } : {}),
      }
    : { seed: username, canonical: false };
  // Only props actually passed win over the skin.
  const passed = Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as MascotProps;
  return (
    <MascotBody
      {...fromSkin}
      {...passed}
      style={ready ? style : { ...style, visibility: "hidden" }}
      aria-busy={ready ? undefined : true}
    />
  );
};

const MascotBody = (props: MascotProps) => {
  const {
    working,
    state = "idle",
    mood = "neutral",
    lookAt = "pointer",
    size = "l",
    ...rest
  } = props;
  const full = { ...rest, state, mood, lookAt, size };
  return working === "cube" || working === "d20" ? (
    <MascotCube props={{ ...full, working }} fallback={<FlatMascot {...full} />} />
  ) : (
    <FlatMascot {...full} />
  );
};

/** How long a poke keeps its surprised face, in milliseconds. */
const POKE_MS = 600;

/**
 * A poke on pointer down: `pokes` counts them, so an animation can restart on each one, and
 * `poked` stays true for a moment after the last.
 */
export function useMascotPoke(
  enabled: boolean,
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>,
) {
  const [pokes, setPokes] = useState(0);
  const [poked, setPoked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const handler = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (!enabled || event.defaultPrevented) return;
    setPokes((n) => n + 1);
    setPoked(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPoked(false), POKE_MS);
  };
  return { pokes, poked, onPointerDown: handler };
}

/**
 * A canonical mascot's layers as SVG, sorted behind the body, on it and in front of the face.
 * `paint` holds the clipped layers on the body (a skin, a seam): they stay put while worn
 * layers lean with the gaze.
 */
function identityLayers(layers: readonly MascotIdentityLayer[], clip: string) {
  const paint = (value?: string) =>
    value === "body"
      ? "var(--mascot-color)"
      : value === "shade"
        ? "color-mix(in srgb, var(--mascot-color) 68%, #000)"
        : value;
  const draw = (place: "back" | "on" | "front", only?: (layer: MascotIdentityLayer) => boolean) => {
    const shapes = layers.filter(
      (layer) => (layer.place ?? "on") === place && (only ? only(layer) : true),
    );
    if (!shapes.length) return null;
    const path = (layer: MascotIdentityLayer, i: number) => {
      const shape = (
        <path
          key={i}
          d={layer.d}
          fill={paint(layer.fill) ?? "none"}
          stroke={paint(layer.stroke)}
          strokeWidth={layer.width}
          strokeLinecap={layer.stroke ? (layer.cap ?? "round") : undefined}
          strokeLinejoin={layer.stroke ? "round" : undefined}
          opacity={layer.opacity}
          transform={layer.transform}
        />
      );
      if (!layer.motion) return shape;
      // The loop runs on a group around the path, so the path's own transform stays put.
      const [ox, oy] = (layer.origin ?? "100 104").split(/\s+/);
      // Loose layers drift out of step; layers that name the same origin keep one
      // phase, so the parts of one thing (a ghost and its eyes) move as one.
      const phase = layer.origin ? phaseOf(`${layer.motion} ${layer.origin}`) : i % 5;
      return (
        <g
          key={i}
          className={classNames(styles.layerMotion, styles[`motion-${layer.motion}`])}
          style={{ transformOrigin: `${ox}px ${oy}px`, animationDelay: `${phase * -0.37}s` }}
        >
          {shape}
        </g>
      );
    };
    const clipped = shapes.filter((layer) => layer.clip);
    return (
      <>
        {clipped.length > 0 && <g clipPath={clip}>{clipped.map(path)}</g>}
        {shapes.filter((layer) => !layer.clip).map(path)}
      </>
    );
  };
  return {
    back: draw("back"),
    paint: draw("on", (layer) => Boolean(layer.clip)),
    on: draw("on", (layer) => !layer.clip),
    front: draw("front"),
  };
}

/** One of five steps of a loop, the same for the same key. */
const phaseOf = (key: string) => {
  let sum = 0;
  for (let i = 0; i < key.length; i++) sum = (sum * 31 + key.charCodeAt(i)) % 9973;
  return sum % 5;
};

/** A filter group around part of the mascot, or nothing at all when the medium has none there. */
const MediumWrap = ({ filter, children }: { filter?: string; children: React.ReactNode }) =>
  filter ? <g filter={filter}>{children}</g> : children;
type Worn = {
  back?: React.ReactNode;
  paint?: React.ReactNode;
  on?: React.ReactNode;
  /** Built-ins worn on the face (glasses), riding the face layer. */
  face?: React.ReactNode;
  front?: React.ReactNode;
};

/** Built-in accessories with your layers drawn in the same places, the layers over them. */
function mergeWorn(builtIn: Worn, own?: Worn): Worn {
  if (!own) return builtIn;
  const both = (a: React.ReactNode, b: React.ReactNode) =>
    a && b ? (
      <>
        {a}
        {b}
      </>
    ) : (
      (a ?? b)
    );
  return {
    back: both(builtIn.back, own.back),
    paint: own.paint,
    on: both(builtIn.on, own.on),
    face: builtIn.face,
    front: both(builtIn.front, own.front),
  };
}

const FlatMascot = ({
  ref: forwardedRef,
  sides: _sides,
  face: _face,
  poke = true,
  onPointerDown,
  effects,
  state = "idle",
  mood = "neutral",
  seed,
  canonical = true,
  color,
  roundness,
  aspect,
  bodyPath,
  surface,
  eyes,
  eyeSize,
  eyeSpacing,
  eyeHeight,
  eyeColor,
  mouth,
  brows,
  cheeks,
  personality,
  accessory,
  accessoryColor,
  accessoryMark,
  shadow = true,
  medium = "vector",
  layers,
  username: _username,
  skinSource: _skinSource,
  faceAccessory,
  lookAt = "pointer",
  level,
  source,
  size = "l",
  "aria-label": ariaLabel,
  className,
  style,
  ...flex
}: MascotProps) => {
  const root = useRef<HTMLDivElement | null>(null);
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const length =
    typeof size === "number"
      ? tokenLength(size)
      : size in SIZE
        ? tokenLength(SIZE[size as keyof typeof SIZE])
        : size;
  const live = level !== undefined || Boolean(source);

  // Seeded look, then the props that were passed.
  const passed = Object.fromEntries(
    Object.entries({
      color,
      roundness,
      aspect,
      surface,
      eyes,
      eyeSize,
      eyeSpacing,
      eyeHeight,
      mouth,
      brows,
      cheeks,
      personality,
    }).filter(([, value]) => value !== undefined),
  );
  // A seed that names a canonical mascot draws that character; otherwise the generator runs.
  const identity = canonical ? mascotIdentity(seed) : undefined;
  const seeded = seed !== undefined ? mascotLook(seed, { canonical }) : {};
  const look = {
    ...DEFAULT_LOOK,
    ...seeded,
    ...passed,
  } as typeof DEFAULT_LOOK;
  // A seed with a dark colour brings light eyes, unless you pass the colour or the eyes yourself.
  const eyeInk = eyeColor ?? (color === undefined ? seeded.eyeColor : undefined);

  const shape = bodyShape(look.roundness, look.aspect);
  const outline = bodyPath ?? seeded.bodyPath;
  const body = outline ? { d: outline, top: 26, bottom: 182, halfWidth: 82 } : shape;
  // Without an `accessory` prop, the seed's words can put some on ("royal" a crown, "dj" headphones).
  const wearing =
    accessory ??
    (seed !== undefined && !identity && !layers?.length
      ? readSeedWords(seed).accessory
      : undefined);
  const builtIn = (Array.isArray(wearing) ? wearing : [wearing]).filter(isMascotAccessory);
  const spread = Math.min(29 * look.eyeSpacing, body.halfWidth - 22);
  const eyeY = 96 + clamp(look.eyeHeight, -1, 1) * 30;
  const fit = builtIn.length
    ? {
        ...accessoryBody(body, outline, look.roundness),
        face: {
          eyeY,
          spread,
          eyeSize: look.eyeSize,
          mouthY: eyeY + 34 * Math.max(0.8, look.eyeSize),
        },
      }
    : undefined;
  const worn: Worn = fit
    ? // Built-ins and your own layers together: a crown from the list over a hand-drawn cape.
      mergeWorn(
        accessoryLayers(builtIn, fit, accessoryColor, accessoryMark),
        layers?.length ? identityLayers(layers, `url(#${id}-clip)`) : undefined,
      )
    : layers?.length && accessory === undefined
      ? identityLayers(layers, `url(#${id}-clip)`)
      : identity && accessory === undefined
        ? identityLayers(identity.layers, `url(#${id}-clip)`)
        : { back: null, on: wearing, front: null };
  const tile = look.eyes === "tile";
  const target = mediumTarget(medium);
  const filter = target === "none" ? undefined : `url(#${id}-medium)`;
  const facets = useMemo(
    () => (medium === "lowpoly" ? lowPolyFacets(body.d) : []),
    [medium, body.d],
  );
  const coat = useMemo(() => (medium === "fur" ? furStrands(body.d) : []), [medium, body.d]);

  // A quick squash whenever the expression changes, never on the first render.
  const prod = useMascotPoke(poke, onPointerDown);
  const shownMood = prod.poked ? "surprised" : mood;
  const fx = effectsFor(shownMood, effects);
  const base = baseMood(shownMood);
  const glyph = eyeGlyph(fx);
  // Kawaii glyphs scale with the eyes, whatever their shape.
  const unit = 30 * look.eyeSize;

  const changes = useRef({ key: `${state}-${mood}`, count: 0 });
  if (changes.current.key !== `${state}-${mood}`) {
    changes.current = { key: `${state}-${mood}`, count: changes.current.count + 1 };
  }

  // Where the eyes look: a fixed direction, ahead, or toward the pointer.
  const lookX = typeof lookAt === "object" ? lookAt.x : 0;
  const lookY = typeof lookAt === "object" ? lookAt.y : 0;
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    node.style.setProperty("--mascot-look-x", String(clamp(lookX, -1, 1)));
    node.style.setProperty("--mascot-look-y", String(clamp(lookY, -1, 1)));
    if (lookAt !== "pointer") return;
    let frame = 0;
    let pending: PointerEvent | undefined;
    const apply = () => {
      frame = 0;
      if (!pending) return;
      const box = node.getBoundingClientRect();
      const dx = pending.clientX - (box.left + box.width / 2);
      const dy = pending.clientY - (box.top + box.height / 2);
      // Full deflection a few body-widths away, so it doesn't twitch up close.
      const reach = Math.max(box.width * 3, 240);
      node.style.setProperty("--mascot-look-x", clamp(dx / reach, -1, 1).toFixed(3));
      node.style.setProperty("--mascot-look-y", clamp(dy / reach, -1, 1).toFixed(3));
    };
    const onMove = (event: PointerEvent) => {
      pending = event;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [lookAt, lookX, lookY]);

  // Speaking: a level from props, or a source read every frame.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (level !== undefined) {
      node.style.setProperty("--mascot-level", String(clamp(level, 0, 1)));
      return;
    }
    node.style.removeProperty("--mascot-level");
    if (!source) return;
    const meter = createAudioMeter(source);
    if (!meter) return;
    let frame = 0;
    const tick = () => {
      node.style.setProperty("--mascot-level", meter.level().toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      meter.disconnect();
    };
  }, [level, source]);

  const scheme = String(look.color);

  return (
    <Flex
      ref={ref}
      center
      role="img"
      aria-label={ariaLabel ?? STATE_LABEL[state]}
      data-state={state}
      data-mood={base}
      data-surface={look.surface}
      data-medium={medium === "vector" ? undefined : medium}
      data-personality={look.personality}
      data-eyes={tile ? "tile" : "shape"}
      data-live={live || undefined}
      className={classNames(styles.mascot, className)}
      style={
        {
          width: length,
          height: length,
          "--mascot-color": SCHEMES.has(scheme) ? `var(--function-${scheme}-500)` : scheme,
          ...(eyeInk ? { "--mascot-eye": eyeInk } : {}),
          ...style,
        } as React.CSSProperties
      }
      {...flex}
      onPointerDown={prod.onPointerDown}
    >
      {/* A poke draws the body anew. With the drawing as the press target, that removes the pressed
          shape before release and the browser never clicks, so a button around it stays silent. */}
      <svg
        viewBox="0 0 200 200"
        className={styles.svg}
        pointerEvents="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id={`${id}-light`} cx="34%" cy="26%" r="62%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-shade`} cx="44%" cy="38%" r="70%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.42" />
          </radialGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="72%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0.22" />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <path d={body.d} />
          </clipPath>
          <MediumFilter id={`${id}-medium`} medium={medium} />
        </defs>
        <MediumWrap filter={target === "all" ? filter : undefined}>
          {shadow && <ellipse cx={100} cy={196} rx={56} ry={5} className={styles.shadow} />}
          <g className={styles.float}>
            <g
              key={`${changes.current.count}-${prod.pokes}`}
              className={classNames(
                styles.body,
                prod.poked ? styles.poke : changes.current.count > 0 && styles.pop,
              )}
              style={{ transformOrigin: `100px ${body.bottom}px` }}
            >
              <MediumWrap filter={target === "body" ? filter : undefined}>
                {worn.back && <g className={styles.accessory}>{worn.back}</g>}
                {medium === "lowpoly" ? (
                  <g className={styles.facets}>
                    {facets.map((facet) => (
                      <polygon
                        key={facet.points}
                        points={facet.points}
                        style={{ fill: facetFill(facet.light), stroke: facetFill(facet.light) }}
                      />
                    ))}
                  </g>
                ) : medium === "fur" ? (
                  // Hairs over a dark undercoat, which shows in the gaps between tufts.
                  <g>
                    <path d={body.d} className={styles.undercoat} />
                    {coat.map((layer) => (
                      <path
                        key={layer.d.slice(0, 24) + layer.light}
                        d={layer.d}
                        style={{ fill: hairFill(layer.light) }}
                      />
                    ))}
                  </g>
                ) : medium === "toon" ? (
                  // Cel shading: one hard shadow band where a copy of the body, moved toward
                  // the light, leaves it uncovered, and one hard highlight.
                  <g>
                    <path d={body.d} className={styles.toonShade} />
                    <g clipPath={`url(#${id}-clip)`}>
                      <path d={body.d} transform="translate(-9 -12)" className={styles.fill} />
                      <g className={styles.sheen}>
                        <ellipse
                          cx={66}
                          cy={body.top + 24}
                          rx={15}
                          ry={8}
                          transform={`rotate(-28 66 ${body.top + 24})`}
                          className={styles.toonLight}
                        />
                      </g>
                    </g>
                  </g>
                ) : (
                  <MediumWrap filter={target === "skin" ? filter : undefined}>
                    <path d={body.d} className={styles.fill} />
                    <g clipPath={`url(#${id}-clip)`}>
                      <path d={body.d} fill={`url(#${id}-shade)`} className={styles.shade} />
                      <path d={body.d} fill={`url(#${id}-rim)`} className={styles.rim} />
                      <g className={styles.sheen}>
                        <path d={body.d} fill={`url(#${id}-light)`} className={styles.light} />
                        <ellipse
                          cx={70}
                          cy={body.top + 26}
                          rx={20}
                          ry={11}
                          className={styles.spec}
                        />
                      </g>
                    </g>
                  </MediumWrap>
                )}
                <path d={body.d} className={styles.edge} />
                {worn.paint}
                {worn.on && <g className={styles.accessory}>{worn.on}</g>}
                <g className={styles.face}>
                  <g className={styles.flick}>
                    {look.brows &&
                      ([-1, 1] as const).map((side) => (
                        <path
                          key={side}
                          d={`M${100 + side * spread - 9} ${eyeY - 26 * look.eyeSize} L${100 + side * spread + 9} ${eyeY - 26 * look.eyeSize}`}
                          className={classNames(styles.brow, side < 0 ? styles.left : styles.right)}
                        />
                      ))}
                    {glyph ? (
                      ([-1, 1] as const).map((side) => (
                        <g
                          key={side}
                          transform={`translate(${100 + side * spread} ${eyeY}) scale(${unit})`}
                          className={styles.kawaii}
                        >
                          <EyeGlyph kind={glyph} side={side} />
                        </g>
                      ))
                    ) : (
                      <>
                        <Eye id={id} side={-1} x={100 - spread} y={eyeY} look={look} />
                        <Eye id={id} side={1} x={100 + spread} y={eyeY} look={look} />
                      </>
                    )}
                    {look.cheeks &&
                      ([-1, 1] as const).map((side) => (
                        <ellipse
                          key={side}
                          cx={100 + side * (spread + 8)}
                          cy={eyeY + 22 * look.eyeSize}
                          rx={9}
                          ry={5}
                          className={styles.cheek}
                        />
                      ))}
                    <g
                      className={styles.mouth}
                      transform={`translate(100 ${eyeY + 34 * Math.max(0.8, look.eyeSize)})`}
                    >
                      <Mouth
                        kind={look.mouth}
                        mood={base}
                        state={state}
                        laugh={glyph === "laugh"}
                      />
                    </g>
                    {worn.face && <g className={styles.onFace}>{worn.face}</g>}
                    {faceAccessory && <g className={styles.onFace}>{faceAccessory}</g>}
                  </g>
                  <KawaiiLayer
                    effects={fx}
                    at={{
                      eyes: [
                        [100 - spread, eyeY],
                        [100 + spread, eyeY],
                      ],
                      unit,
                      top: body.top,
                      halfWidth: body.halfWidth,
                    }}
                  />
                </g>
                {worn.front && (
                  <g className={classNames(styles.accessory, styles.front)}>{worn.front}</g>
                )}
              </MediumWrap>
            </g>
          </g>
          {state === "thinking" && (
            <g className={styles.thought}>
              <circle cx={156} cy={34} r={7} />
              <circle cx={174} cy={16} r={10} />
              <circle cx={198} cy={-6} r={14} />
            </g>
          )}
          {state === "sleeping" && (
            <g className={styles.zzz}>
              <text x={156} y={44}>
                z
              </text>
              <text x={172} y={26}>
                z
              </text>
            </g>
          )}
        </MediumWrap>
      </svg>
    </Flex>
  );
};

Mascot.displayName = "Mascot";

export { Mascot };
