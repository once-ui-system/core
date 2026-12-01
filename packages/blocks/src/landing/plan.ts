import type { SectionType } from "../sections/schema.js";

// A landing plan is what an agent writes before it writes any copy or code:
// the product's world, the page structure it picked, and each section with
// its layout. `checkLandingPlan` refuses a plan that would give the same page
// every product gets; `LandingPage` draws a working page from one that
// passes. It is plain JSON (`landing.plan.json`), so an editor, a CLI and a
// model all read the same file.

/** The plan format's version; a newer major is refused rather than misread. */
export const landingPlanVersion = 1;

/** The page structures this version ships, in the order an agent reads them. */
export const landingStructureIds = ["scene", "editorial", "document"] as const;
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
  /** Fonts per role, as a CSS `font-family` value or a `var(--…)` from next/font. */
  fonts?: { heading?: string; body?: string; label?: string; code?: string };
}

/** A section the app draws itself: a product's own block, keyed by name. */
export const customSectionType = "custom";

export type LandingSectionType = SectionType | typeof customSectionType;

export interface LandingSectionPlan {
  /** Stays when sections are reordered; becomes the section's anchor. */
  id?: string;
  /** A blocks section type (`hero`, `features`, …) or `"custom"`. */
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
  /** The frame's other line: Editorial's page note, Document's echo. */
  note?: string;
  /**
   * The name of hand-built artwork the app supplies through `renderArtwork`:
   * the hero's scene, document or proof sheet. It is what makes the page one
   * product's own.
   */
  artwork?: string;
  /** The section's props (its copy, items, buttons), as the section takes them. */
  props?: Record<string, unknown>;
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
  sections: LandingSectionPlan[];
}
