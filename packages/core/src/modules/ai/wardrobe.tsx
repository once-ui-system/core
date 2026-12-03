import type React from "react";
import styles from "./Mascot.module.scss";

/*
 * The trade wardrobe: what a mascot wears or holds for a brand's line of work
 * (a mover's cap and box, a chef's hat, a café's cup). Drawn like the first
 * accessories: flat, chunky, placed from the body's own outline, so every
 * piece fits any body. Held things sit at the body's side, gripped by two
 * little nubs in the body's colour.
 */

export const WARDROBE_HATS = [
  "cap",
  "hardHat",
  "chefHat",
  "beret",
  "topHat",
  "gradCap",
  "headband",
] as const;
export const WARDROBE_WORN = ["glasses", "scarf", "bowTie", "apron", "badge"] as const;
export const WARDROBE_HELD = [
  "box",
  "wrench",
  "cup",
  "pottedPlant",
  "laptop",
  "paintbrush",
  "book",
  "camera",
  "shoppingBag",
  "dumbbell",
  "scissors",
  "key",
] as const;

export type WardrobeHat = (typeof WARDROBE_HATS)[number];
export type WardrobeWorn = (typeof WARDROBE_WORN)[number];
export type WardrobeHeld = (typeof WARDROBE_HELD)[number];
export type WardrobePiece = WardrobeHat | WardrobeWorn | WardrobeHeld;

export const WARDROBE: readonly WardrobePiece[] = [
  ...WARDROBE_HATS,
  ...WARDROBE_WORN,
  ...WARDROBE_HELD,
];

export const isHeldPiece = (kind: string): kind is WardrobeHeld =>
  (WARDROBE_HELD as readonly string[]).includes(kind);

/** Each piece's own colour, unless one is given. */
export const WARDROBE_TINT: Record<WardrobePiece, string> = {
  cap: "#ff7a1a",
  hardHat: "#ffc21a",
  chefHat: "#f4f7fb",
  beret: "#e5484d",
  topHat: "#2b2f3a",
  gradCap: "#2b2f3a",
  headband: "#ff4d8d",
  glasses: "#1b1e24",
  scarf: "#e5484d",
  bowTie: "#7c5cff",
  apron: "#3fbf6f",
  badge: "#f4f7fb",
  box: "#c98b4f",
  wrench: "#9aa4b2",
  cup: "#ff8a5c",
  pottedPlant: "#d9774a",
  laptop: "#b8c0cc",
  paintbrush: "#ffc93c",
  book: "#5ab8ff",
  camera: "#2b2f3a",
  shoppingBag: "#ff4d8d",
  dumbbell: "#5ab8ff",
  scissors: "#ff5a5f",
  key: "#ffc93c",
};

const INK = "#1b1e24";
const PAPER = "#f4f7fb";
const LEAF = "#3fbf6f";

/** Ink or paper, whichever reads on `hex`. */
function readable(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return INK;
  const n = Number.parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? INK : PAPER;
}

/** The face as pieces see it: where the eyes and mouth are. */
export interface WardrobeFace {
  eyeY: number;
  spread: number;
  eyeSize: number;
  mouthY: number;
}

/** What a piece needs from the body, measured by the accessories module. */
export interface WardrobeFit {
  a: number;
  b: number;
  cy: number;
  /** Where the top of the body is, `dx` from the middle. */
  topAt: (dx: number) => number;
  /** Half the body's width at height `y`. */
  halfWidthAt: (y: number) => number;
  face: WardrobeFace;
}

export interface WardrobeLayers {
  back?: React.ReactNode;
  on?: React.ReactNode;
  /** On the face: follows the gaze and the poses, as the eyes do. */
  face?: React.ReactNode;
  front?: React.ReactNode;
}

/** A short mark, one to three letters, set on the pieces with room for one. */
function Mark({
  x,
  y,
  size,
  tint,
  mark,
}: {
  x: number;
  y: number;
  size: number;
  tint: string;
  mark?: string;
}) {
  if (!mark) return null;
  const text = mark.slice(0, 3);
  return (
    <text
      x={x}
      y={y}
      fontSize={text.length > 2 ? size * 0.78 : size}
      fontWeight={800}
      fontFamily="system-ui, sans-serif"
      textAnchor="middle"
      dominantBaseline="central"
      fill={readable(tint)}
    >
      {text}
    </text>
  );
}

/** A held thing in its own 0,0-centred box about 48 units across. */
function held(kind: WardrobeHeld, tint: string, mark?: string): React.ReactNode {
  switch (kind) {
    case "box":
      return (
        <g>
          <rect x={-26} y={-22} width={52} height={44} rx={5} fill={tint} />
          <rect x={-26} y={-22} width={52} height={10} rx={4} fill={INK} opacity={0.14} />
          <rect x={-5} y={-22} width={10} height={20} fill={PAPER} opacity={0.55} />
          <Mark x={0} y={8} size={16} tint={tint} mark={mark} />
        </g>
      );
    case "wrench":
      return (
        <g transform="rotate(-35)">
          <rect x={-5.5} y={-12} width={11} height={40} rx={5.5} fill={tint} />
          <path
            d="M-14 -22 A15 15 0 1 1 14 -22 L6 -22 L6 -30 L-6 -30 L-6 -22 Z"
            fill={tint}
            transform="translate(0 4)"
          />
          <circle cx={0} cy={22} r={2.6} fill={INK} opacity={0.3} />
        </g>
      );
    case "cup":
      return (
        <g>
          <path
            d="M-17 -6 Q-12 -24 -8 -34 M0 -8 Q6 -22 2 -34"
            fill="none"
            stroke={PAPER}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path d="M18 -6 a10 10 0 1 1 0 20" fill="none" stroke={PAPER} strokeWidth={6} />
          <path d="M-20 -10 L20 -10 L16 24 Q15 28 11 28 L-11 28 Q-15 28 -16 24 Z" fill={PAPER} />
          <path d="M-18.6 0 L18.6 0 L17.2 14 L-17.2 14 Z" fill={tint} />
          <Mark x={0} y={7} size={10} tint={tint} mark={mark} />
        </g>
      );
    case "pottedPlant":
      return (
        <g>
          <path d="M0 -6 C-18 -12 -24 -30 -14 -36 C-6 -30 -2 -20 0 -6Z" fill={LEAF} />
          <path d="M0 -6 C16 -14 26 -32 14 -40 C6 -32 2 -20 0 -6Z" fill={LEAF} />
          <path d="M0 -4 C-2 -20 0 -32 4 -42 C8 -30 6 -18 0 -4Z" fill={LEAF} opacity={0.8} />
          <rect x={-22} y={-8} width={44} height={10} rx={4} fill={tint} />
          <path d="M-18 2 L18 2 L14 28 Q13 30 10 30 L-10 30 Q-13 30 -14 28 Z" fill={tint} />
          <rect x={-22} y={-8} width={44} height={10} rx={4} fill={INK} opacity={0.12} />
          <Mark x={0} y={15} size={11} tint={tint} mark={mark} />
        </g>
      );
    case "laptop":
      // The lid from behind, the logo spot facing out.
      return (
        <g transform="rotate(-6)">
          <rect x={-30} y={-22} width={60} height={40} rx={5} fill={tint} />
          <rect x={-34} y={18} width={68} height={7} rx={3.5} fill={tint} />
          <rect x={-34} y={18} width={68} height={7} rx={3.5} fill={INK} opacity={0.22} />
          {mark ? (
            <Mark x={0} y={-2} size={15} tint={tint} mark={mark} />
          ) : (
            <circle cx={0} cy={-2} r={6} fill={PAPER} opacity={0.7} />
          )}
        </g>
      );
    case "paintbrush":
      return (
        <g transform="rotate(30)">
          <rect x={-4.5} y={-4} width={9} height={36} rx={4.5} fill={tint} />
          <rect x={-6} y={-14} width={12} height={12} rx={2} fill="#b8c0cc" />
          <path d="M-6 -14 Q-7 -28 0 -36 Q7 -28 6 -14 Z" fill={INK} opacity={0.85} />
          <path d="M-4 -24 Q-3 -32 0 -36 Q3 -32 4 -24 Z" fill={tint} />
        </g>
      );
    case "book":
      return (
        <g transform="rotate(-8)">
          <rect x={-22} y={-26} width={44} height={52} rx={4} fill={PAPER} />
          <rect x={-24} y={-28} width={42} height={54} rx={4} fill={tint} />
          <rect x={-24} y={-28} width={8} height={54} rx={3} fill={INK} opacity={0.18} />
          <Mark x={-1} y={-2} size={14} tint={tint} mark={mark} />
        </g>
      );
    case "camera":
      return (
        <g>
          <rect x={-12} y={-24} width={18} height={9} rx={3} fill={tint} />
          <rect x={-28} y={-18} width={56} height={38} rx={8} fill={tint} />
          <circle cx={0} cy={1} r={14} fill={PAPER} />
          <circle cx={0} cy={1} r={9.5} fill={INK} />
          <circle cx={-3} cy={-2} r={3} fill={PAPER} opacity={0.8} />
          <circle cx={20} cy={-11} r={3} fill="#ff5a5f" />
        </g>
      );
    case "shoppingBag":
      return (
        <g>
          <path
            d="M-10 -14 Q-10 -32 0 -32 Q10 -32 10 -14"
            fill="none"
            stroke={tint}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path d="M-22 -16 L22 -16 L26 28 L-26 28 Z" fill={tint} />
          <path d="M-22 -16 L22 -16 L22.6 -10 L-22.6 -10 Z" fill={INK} opacity={0.14} />
          <Mark x={0} y={8} size={15} tint={tint} mark={mark} />
        </g>
      );
    case "dumbbell":
      return (
        <g transform="rotate(-20)">
          <rect x={-26} y={-4} width={52} height={8} rx={4} fill="#b8c0cc" />
          {([-1, 1] as const).map((side) => (
            <g key={side}>
              <rect x={side * 22 - 6} y={-17} width={12} height={34} rx={5} fill={tint} />
              <rect x={side * 31 - 4} y={-11} width={8} height={22} rx={4} fill={tint} />
            </g>
          ))}
        </g>
      );
    case "scissors":
      return (
        <g transform="rotate(-20)">
          <path d="M-4 0 L3 -38 L7 -37 L3 0 Z" fill="#b8c0cc" />
          <path d="M4 0 L-3 -38 L-7 -37 L-3 0 Z" fill="#d5dbe3" />
          <circle cx={0} cy={-2} r={2.6} fill={INK} opacity={0.5} />
          {([-1, 1] as const).map((side) => (
            <circle
              key={side}
              cx={side * 9}
              cy={14}
              r={9}
              fill="none"
              stroke={tint}
              strokeWidth={6}
            />
          ))}
        </g>
      );
    case "key":
      return (
        <g transform="rotate(-40)">
          <circle cx={0} cy={-18} r={14} fill={tint} />
          <circle cx={0} cy={-18} r={5} fill={INK} opacity={0.35} />
          <rect x={-4} y={-6} width={8} height={36} rx={3} fill={tint} />
          <rect x={4} y={16} width={8} height={5} rx={1.5} fill={tint} />
          <rect x={4} y={24} width={6} height={5} rx={1.5} fill={tint} />
        </g>
      );
  }
}

/** One wardrobe piece's parts. `side` puts a held thing on the right (1) or left (-1). */
export function drawWardrobe(
  kind: WardrobePiece,
  fit: WardrobeFit,
  tint: string,
  options: { mark?: string; side?: 1 | -1 } = {},
): WardrobeLayers {
  const { mark, side = 1 } = options;
  const top = fit.topAt(0);
  const s = Math.min(1.15, Math.max(0.8, fit.a / 82));
  const c = s * 1.45;
  const { face } = fit;
  // A dome over the head from `hem` up to just above the top.
  const dome = (hem: number, lift: number, pad = 3) => {
    const r = fit.halfWidthAt(hem) + pad;
    const apex = top - lift;
    const ctl = (apex - 0.25 * hem) / 0.75;
    return { r, d: `M${100 - r} ${hem} C${100 - r} ${ctl} ${100 + r} ${ctl} ${100 + r} ${hem} Z` };
  };

  if (isHeldPiece(kind)) {
    // Held in front, low on the body, well inside the 200 box so nothing clips.
    const y = fit.cy + fit.b * 0.5;
    const x = 100 + side * Math.min(fit.halfWidthAt(y) * 0.64, 58);
    const k = 1.12 * s;
    const nub = 7 * s;
    return {
      front: (
        <g>
          <g transform={`translate(${x} ${y - 4 * s}) scale(${k})`}>{held(kind, tint, mark)}</g>
          <circle cx={x - 21 * k} cy={y + 14 * k} r={nub} className={styles.fill} />
          <circle cx={x + 21 * k} cy={y + 14 * k} r={nub} className={styles.fill} />
        </g>
      ),
    };
  }

  switch (kind) {
    case "cap": {
      const hem = top + 24 * s;
      const { r, d } = dome(hem, 5 * s);
      return {
        on: (
          <g>
            <path d={d} fill={tint} />
            <path
              d={`M${100 - r * 0.9} ${hem - 2} Q${100 + r * 0.2} ${hem + 15 * s} ${100 + r + 20 * s} ${hem + 5 * s} Q${100 + r * 0.6} ${hem - 6 * s} ${100 - r * 0.9} ${hem - 2} Z`}
              fill={tint}
            />
            <path
              d={`M${100 - r * 0.9} ${hem - 2} Q${100 + r * 0.2} ${hem + 15 * s} ${100 + r + 20 * s} ${hem + 5 * s} Q${100 + r * 0.6} ${hem - 6 * s} ${100 - r * 0.9} ${hem - 2} Z`}
              fill={INK}
              opacity={0.18}
            />
            <circle cx={100} cy={top - 5 * s} r={4 * s} fill={tint} />
            <Mark x={100} y={hem - 12 * s} size={14 * s} tint={tint} mark={mark} />
          </g>
        ),
      };
    }

    case "hardHat": {
      const hem = top + 22 * s;
      const { r, d } = dome(hem, 14 * s);
      return {
        on: (
          <g>
            <path d={d} fill={tint} />
            <path
              d={`M${100 - 7 * s} ${hem} L${100 - 6 * s} ${top - 13 * s} L${100 + 6 * s} ${top - 13 * s} L${100 + 7 * s} ${hem} Z`}
              fill={INK}
              opacity={0.12}
            />
            <rect
              x={100 - r - 12 * s}
              y={hem - 5 * s}
              width={2 * r + 24 * s}
              height={10 * s}
              rx={5 * s}
              fill={tint}
            />
            <rect
              x={100 - r - 12 * s}
              y={hem - 5 * s}
              width={2 * r + 24 * s}
              height={10 * s}
              rx={5 * s}
              fill={INK}
              opacity={0.12}
            />
            {mark && (
              <Mark x={100 - r * 0.5} y={hem - 14 * s} size={11 * s} tint={tint} mark={mark} />
            )}
          </g>
        ),
      };
    }

    case "chefHat": {
      const hem = top + 12 * s;
      const w = Math.min(fit.halfWidthAt(hem) + 2, 34 * c);
      const bandH = 16 * s;
      const puffY = hem - bandH - 12 * c;
      return {
        on: (
          <g>
            <circle cx={100 - w * 0.55} cy={puffY} r={17 * c} fill={tint} />
            <circle cx={100 + w * 0.55} cy={puffY} r={17 * c} fill={tint} />
            <circle cx={100} cy={puffY - 10 * c} r={21 * c} fill={tint} />
            <rect
              x={100 - w}
              y={hem - bandH - 4}
              width={2 * w}
              height={bandH + 6}
              rx={5}
              fill={tint}
            />
            <rect
              x={100 - w}
              y={hem - bandH}
              width={2 * w}
              height={bandH}
              rx={5}
              fill={INK}
              opacity={0.1}
            />
            <Mark x={100} y={hem - bandH / 2} size={11 * s} tint={tint} mark={mark} />
          </g>
        ),
      };
    }

    case "beret": {
      const y = top + 6 * s;
      return {
        on: (
          <g transform={`rotate(-10 100 ${y})`}>
            <rect x={98 - 2 * s} y={y - 24 * s} width={6 * s} height={10 * s} rx={2} fill={tint} />
            <ellipse cx={104} cy={y - 6 * s} rx={fit.a * 0.78} ry={17 * s} fill={tint} />
            <ellipse
              cx={104}
              cy={y + 2 * s}
              rx={fit.a * 0.7}
              ry={8 * s}
              fill={INK}
              opacity={0.12}
            />
          </g>
        ),
      };
    }

    case "topHat": {
      const base = top + 8 * s;
      const w = 22 * c;
      const h = 34 * c;
      return {
        on: (
          <g transform={`rotate(-8 100 ${base})`}>
            <rect x={100 - w} y={base - h} width={2 * w} height={h} rx={4} fill={tint} />
            <rect x={100 - w} y={base - 14 * s} width={2 * w} height={8 * s} fill="#e5484d" />
            <ellipse cx={100} cy={base} rx={w + 14 * s} ry={7 * s} fill={tint} />
            <rect
              x={100 - w + 5 * s}
              y={base - h + 4 * s}
              width={6 * s}
              height={h - 22 * s}
              rx={3 * s}
              fill={PAPER}
              opacity={0.18}
            />
          </g>
        ),
      };
    }

    case "gradCap": {
      const base = top + 8 * s;
      const w = 40 * c;
      const t = 10 * c;
      return {
        on: (
          <g transform={`rotate(-6 100 ${base})`}>
            <path
              d={`M${100 - 22 * c} ${base - 2} L${100 - 22 * c} ${base + 10 * s} Q100 ${base + 18 * s} ${100 + 22 * c} ${base + 10 * s} L${100 + 22 * c} ${base - 2} Z`}
              fill={tint}
            />
            <path
              d={`M${100 - w} ${base - t} L100 ${base - 2 * t} L${100 + w} ${base - t} L100 ${base} Z`}
              fill={tint}
            />
            <path
              d={`M${100 - w} ${base - t} L100 ${base - 2 * t} L${100 + w} ${base - t} L100 ${base} Z`}
              fill={PAPER}
              opacity={0.12}
            />
            <path
              d={`M100 ${base - t} L${100 + w * 0.82} ${base - t * 0.6} L${100 + w * 0.82} ${base + 22 * s}`}
              fill="none"
              stroke="#ffc93c"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x={100 + w * 0.82 - 4 * s}
              y={base + 18 * s}
              width={8 * s}
              height={12 * s}
              rx={3}
              fill="#ffc93c"
            />
            <circle cx={100} cy={base - t} r={4 * s} fill="#ffc93c" />
          </g>
        ),
      };
    }

    case "headband": {
      const y = Math.min(top + 22 * s, face.eyeY - 30 * face.eyeSize - 8);
      const r = fit.halfWidthAt(y);
      return {
        on: (
          <g>
            <path
              d={`M${100 - r} ${y + 3} Q100 ${y - 8 * s} ${100 + r} ${y + 3}`}
              fill="none"
              stroke={tint}
              strokeWidth={13 * s}
              strokeLinecap="round"
            />
            <path
              d={`M${100 - r * 0.7} ${y - 1} Q100 ${y - 9 * s} ${100 + r * 0.7} ${y - 1}`}
              fill="none"
              stroke={PAPER}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.55}
            />
          </g>
        ),
      };
    }

    case "glasses": {
      const r = Math.max(13, 21 * face.eyeSize);
      const gap = face.spread * 2 - 2 * r;
      return {
        face: (
          <g>
            {([-1, 1] as const).map((side) => (
              <circle
                key={side}
                cx={100 + side * face.spread}
                cy={face.eyeY}
                r={r}
                fill={PAPER}
                fillOpacity={0.16}
                stroke={tint}
                strokeWidth={5}
              />
            ))}
            {gap > 0 && (
              <path
                d={`M${100 - face.spread + r} ${face.eyeY - 2} Q100 ${face.eyeY - 8} ${100 + face.spread - r} ${face.eyeY - 2}`}
                fill="none"
                stroke={tint}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            )}
          </g>
        ),
      };
    }

    case "scarf": {
      const y = Math.max(face.mouthY + 16 * s, fit.cy + fit.b * 0.45);
      const r = fit.halfWidthAt(y) + 3;
      const tailX = 100 + r * 0.42;
      return {
        on: (
          <g>
            <path
              d={`M${100 - r} ${y - 2} Q100 ${y + 12 * s} ${100 + r} ${y - 2}`}
              fill="none"
              stroke={tint}
              strokeWidth={15 * s}
              strokeLinecap="round"
            />
            <rect x={tailX - 8 * s} y={y} width={16 * s} height={34 * s} rx={4} fill={tint} />
            <rect
              x={tailX - 8 * s}
              y={y + 26 * s}
              width={16 * s}
              height={4 * s}
              fill={PAPER}
              opacity={0.6}
            />
            <rect
              x={tailX - 8 * s}
              y={y + 18 * s}
              width={16 * s}
              height={4 * s}
              fill={PAPER}
              opacity={0.6}
            />
          </g>
        ),
      };
    }

    case "bowTie": {
      const y = Math.max(face.mouthY + 18 * s, fit.cy + fit.b * 0.5);
      const w = 22 * s;
      const h = 13 * s;
      return {
        on: (
          <g>
            <path
              d={`M100 ${y} L${100 - w} ${y - h} Q${100 - w - 4} ${y} ${100 - w} ${y + h} Z`}
              fill={tint}
            />
            <path
              d={`M100 ${y} L${100 + w} ${y - h} Q${100 + w + 4} ${y} ${100 + w} ${y + h} Z`}
              fill={tint}
            />
            <rect
              x={100 - 6 * s}
              y={y - 7 * s}
              width={12 * s}
              height={14 * s}
              rx={4 * s}
              fill={tint}
            />
            <rect
              x={100 - 6 * s}
              y={y - 7 * s}
              width={12 * s}
              height={14 * s}
              rx={4 * s}
              fill={INK}
              opacity={0.18}
            />
          </g>
        ),
      };
    }

    case "apron": {
      const y0 = Math.max(face.mouthY + 14 * s, fit.cy + fit.b * 0.32);
      const y1 = fit.cy + fit.b * 0.94;
      const w = Math.min(fit.halfWidthAt(y0), fit.halfWidthAt(y1 - 6)) * 0.62;
      return {
        on: (
          <g>
            <path
              d={`M${100 - w * 0.8} ${y0} L${100 - fit.halfWidthAt(y0 - 14 * s) + 2} ${y0 - 14 * s} M${100 + w * 0.8} ${y0} L${100 + fit.halfWidthAt(y0 - 14 * s) - 2} ${y0 - 14 * s}`}
              stroke={tint}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d={`M${100 - w * 0.8} ${y0} L${100 + w * 0.8} ${y0} L${100 + w} ${y1 - 10} Q${100 + w} ${y1} ${100 + w - 10} ${y1} L${100 - w + 10} ${y1} Q${100 - w} ${y1} ${100 - w} ${y1 - 10} Z`}
              fill={tint}
            />
            <rect
              x={100 - w * 0.5}
              y={y0 + (y1 - y0) * 0.42}
              width={w}
              height={(y1 - y0) * 0.34}
              rx={4}
              fill={INK}
              opacity={0.12}
            />
            <Mark x={100} y={y0 + (y1 - y0) * 0.24} size={12 * s} tint={tint} mark={mark} />
          </g>
        ),
      };
    }

    case "badge": {
      const y = Math.max(face.mouthY + 22 * s, fit.cy + fit.b * 0.5);
      const x = 100 - fit.halfWidthAt(y) * 0.5;
      const w = 30 * s;
      const h = 20 * s;
      return {
        on: (
          <g transform={`rotate(-6 ${x} ${y})`}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={4} fill={tint} />
            <rect
              x={x - w / 2}
              y={y - h / 2}
              width={w}
              height={5 * s}
              rx={2}
              fill={INK}
              opacity={0.16}
            />
            <rect
              x={x - 4 * s}
              y={y - h / 2 - 4 * s}
              width={8 * s}
              height={6 * s}
              rx={2}
              fill="#b8c0cc"
            />
            {mark ? (
              <Mark x={x} y={y + 2 * s} size={10 * s} tint={tint} mark={mark} />
            ) : (
              <rect
                x={x - w * 0.3}
                y={y + 1 * s}
                width={w * 0.6}
                height={3 * s}
                rx={1.5}
                fill={INK}
                opacity={0.3}
              />
            )}
          </g>
        ),
      };
    }
  }
  return {};
}
