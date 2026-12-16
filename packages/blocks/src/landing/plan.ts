import type { ButtonHover } from "@once-ui-system/core";
import type { SectionType } from "../sections/schema.js";

// A landing plan is the brief an agent writes before it writes any copy or
// code: the product's world (the place, the hero's object, what the page is
// set like), the rhythm it picked, the effects and each section with what it
// is for. `checkLandingPlan` refuses a plan that would give the same page
// every product gets. The agent then builds the page itself from core
// primitives, section by section, using the kit's parts where they fit;
// `LandingPage` only draws a plan as a placeholder (Stack's starter, a first
// draft) until that is done. It is plain JSON (`landing.plan.json`), so an
// editor, a CLI and a model all read the same file.

/** The plan format's version; a newer major is refused rather than misread. */
export const landingPlanVersion = 1;

/** The page structures this version ships, in the order an agent reads them. */
export const landingStructureIds = ["scene", "editorial", "document", "cinema", "tour"] as const;
export type LandingStructureId = (typeof landingStructureIds)[number];

/** Where the product's work happens: the brand-world step, in three lines. */
export interface LandingWorld {
  /**
   * The place the work happens, in a sentence: "a newsroom on Friday
   * afternoon, the week's notes going to press". Not the category ("a SaaS").
   */
  place: string;
  /** The feel in a few words: "printed, dry, unhurried". */
  vibe?: string;
  /** Words from that place the page uses for its own parts: "edition", "desk", "press". */
  vocabulary?: string[];
  /**
   * The hero's picture: one object from the place, drawn large. "Tonight's
   * problem drawn hold by hold on the wall", "bay 14 seen from above, the car
   * parking itself". Not a screen of the product: that reads literal.
   */
  object?: string;
  /**
   * What the whole page is set like, so every section takes its shape from
   * the world rather than from a stock block: "a topo of the hall", "a desk on
   * graph paper", "two receipts and a departures board".
   */
  form?: string;
}

/**
 * The page's look, as a `StyleScope` takes it: theme, seeds and fonts. The
 * colours stay the agent's choice; the structure does not set them.
 */
export interface LandingStyle {
  theme?: "light" | "dark";
  brandSeed?: string;
  accentSeed?: string;
  neutralSeed?: string;
  border?: "rounded" | "playful" | "conservative";
  /**
   * The page's own ground and the panels on it, when the neutral's scale is
   * not the shade the brief asks for: a medium-dark gym, a warm paper. Any CSS
   * colour, or a token as `--brand-background-weak`.
   */
  pageBackground?: string;
  surfaceBackground?: string;
  /** Fonts per role, as a CSS `font-family` value or a `var(--…)` from next/font. */
  fonts?: { heading?: string; body?: string; label?: string; code?: string };
  /**
   * The hover on the page's prominent calls to action (the hero's and the
   * closing CTA's primary button), picked for the world: `pixel` for screens,
   * games and tools (it dissolves square by square), `pulse` for live work
   * (bookings, signals, real time), `shine` for premium and polished goods,
   * `glow` for night and neon, `sweep` for bold editorial, `rise` for warm,
   * physical places. Every other button stays plain.
   */
  ctaHover?: ButtonHover;
}

/** A section the app draws itself: a product's own block, keyed by name. */
export const customSectionType = "custom";

export type LandingSectionType = SectionType | typeof customSectionType;

export interface LandingSectionPlan {
  /** Stays when sections are reordered; becomes the section's anchor. */
  id?: string;
  /**
   * A blocks section type (`hero`, `features`, …) or `"custom"`: a section the
   * agent builds itself from core primitives, which is what most sections of
   * a finished page are.
   */
  type: LandingSectionType;
  /** For `custom`: the name `renderCustom` draws it by. */
  name?: string;
  /** One of the type's layouts that the structure allows. */
  layout?: string;
  /**
   * The section's name in the page's own vocabulary, which the structure's
   * frame prints: Editorial's section label ("How it's printed"), Document's
   * clause title ("Payments").
   */
  label?: string;
  /**
   * The frame's other line (Editorial's page note, Document's echo). On a
   * `custom` section: how it is drawn, in a sentence ("the grades as a
   * ladder of holds, one per problem").
   */
  note?: string;
  /**
   * The name of hand-built artwork the app supplies through `renderArtwork`:
   * the hero's scene, document or proof sheet. It is what makes the page one
   * product's own.
   */
  artwork?: string;
  /**
   * The section's props (its copy, items, buttons), as the section takes them.
   * A hero drawn on a motion Stage also takes `badge` (and `badgeHref`): the
   * news of the moment in the announce pill with the moving border, over the
   * eyebrow.
   */
  props?: Record<string, unknown>;
}

/**
 * A canvas effect in one of the page's two effect slots, Stage or Moment.
 * `effect` names a core effect (`GradientFx`, `ParticleFx`), drawn by the
 * kit, or a Once UI Pro effect (`BlackHole`, `Aurora`, …), drawn by the app
 * through `renderEffect`. When the app draws nothing for it, the kit draws
 * `fallback`, or the world's own core effect.
 */
export interface LandingEffectPlan {
  effect: string;
  /** The effect's props, as it takes them: colour, `x`, `rotate`, `palette`… */
  props?: Record<string, unknown>;
  /** The core effect to draw without Pro: `GradientFx` or `ParticleFx`, with props. */
  fallback?: { effect: string; props?: Record<string, unknown> };
}

/** The hero's effect: where it sits against the words. */
export interface LandingStagePlan extends LandingEffectPlan {
  /**
   * `right` or `left`: off-centre, bleeding off that edge of the frame, the
   * words on the other side. `behind`: the whole stage, the words over it.
   */
  side?: "right" | "left" | "behind";
}

/** The one full-bleed band between sections: an effect and a single large line. */
export interface LandingMomentPlan extends LandingEffectPlan {
  /** The line, set as large as the band allows. */
  line: string;
  /** A small line under it. */
  note?: string;
  /**
   * The section it follows, by id. Without it the structure places it: before
   * the page's last run of sections.
   */
  after?: string;
}

/** The small touches across the page. */
export const landingAccentIds = ["reveal", "count", "letter", "tilt"] as const;
export type LandingAccent = (typeof landingAccentIds)[number];

/** How the Proof slot moves: logos or quotes in a loop, a turning carousel, or still. */
export const landingProofMotions = ["marquee", "carousel", "still"] as const;
export type LandingProofMotion = (typeof landingProofMotions)[number];

/**
 * How the Show slot moves: a bento of mixed spans, pinned scroll (the visual
 * stays while the steps pass), a track of screens that scale toward the
 * front, or still.
 */
export const landingShowMotions = ["bento", "pinned", "track", "still"] as const;
export type LandingShowMotion = (typeof landingShowMotions)[number];

/**
 * The page's motion, in five slots. The structure decides where each sits;
 * the plan fills a slot or leaves it out.
 */
export interface LandingMotion {
  stage?: LandingStagePlan;
  proof?: LandingProofMotion;
  show?: LandingShowMotion;
  moment?: LandingMomentPlan;
  accents?: LandingAccent[];
}

/** The three words a preset is made of. See `landingPresets`. */
export interface LandingPresetWords {
  world: string;
  purpose: string;
  rendering: string;
}

export interface LandingPlan {
  $schema?: string;
  version: number;
  /** The product's name. */
  product: string;
  /**
   * Set on a plan a scaffold ships as a placeholder. The check refuses it
   * until an agent has written the product's own world and structure.
   */
  starter?: boolean;
  world: LandingWorld;
  structure: LandingStructureId;
  style?: LandingStyle;
  /** Editorial's masthead line: edition, date, a time. Other structures ignore it. */
  masthead?: string[];
  /**
   * The preset the plan started from: world, purpose and rendering. It sets
   * nothing by itself (`once-ui landing plan --preset` wrote the rest), but
   * the check reads it to keep the page true to its words.
   */
  preset?: LandingPresetWords;
  /** The page's motion: Stage, Proof, Show, Moment and Accents. */
  motion?: LandingMotion;
  sections: LandingSectionPlan[];
}
