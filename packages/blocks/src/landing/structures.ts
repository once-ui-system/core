import type {
  LandingAccent,
  LandingProofMotion,
  LandingSectionType,
  LandingShowMotion,
  LandingStructureId,
} from "./plan.js";

// The whole-page shapes an agent picks from. Each comes from one of our own
// pages that stood out, not from a template, and fixes what a template leaves
// to habit: the order of the sections, how many there are, which layouts each
// may take, how wide and how far apart they sit, and what frames them. The
// copy, the colours and the hero artwork stay the product's.

/** One run of sections in a structure: a role, the types that can fill it, how many. */
export interface LandingSlot {
  role: string;
  /** What the slot is for, in one line. */
  purpose: string;
  types: readonly LandingSectionType[];
  min: number;
  max: number;
  /** Each section here needs at least this many items (a catalogue of one is not one). */
  minItems?: number;
}

/**
 * Where a structure puts its five motion slots. The plan fills them; the
 * structure decides their place and size.
 */
export interface LandingStructureMotion {
  /**
   * The hero's canvas effect: `large` off-centre in the stage, `full` the
   * whole first screen, `medium` beside the first step, `small` an emblem,
   * `field` a quiet field behind the hero, `none` (the words or the collage
   * are the hero).
   */
  stage: "large" | "full" | "medium" | "small" | "field" | "none";
  /** The section types that carry Proof, and how they may move. */
  proof: { types: readonly LandingSectionType[]; motions: readonly LandingProofMotion[] };
  /** The section types that carry Show, and how they may move. */
  show: { types: readonly LandingSectionType[]; motions: readonly LandingShowMotion[] };
  /** Whether a Moment band fits: `no`, `optional`, or `yes` (the structure expects one). */
  moment: "no" | "optional" | "yes";
  /** The slot the Moment band goes before when the plan does not say. */
  momentBefore?: string;
  /** The accents that suit it. */
  accents: readonly LandingAccent[];
}

export interface LandingStructure {
  id: LandingStructureId;
  name: string;
  /** The page it is drawn from. */
  from: string;
  /** The shape in one line. */
  shape: string;
  /** When it suits, for a model choosing one. */
  suits: string;
  /** When it does not, so a model does not force it. */
  avoid: string;
  slots: readonly LandingSlot[];
  /** The layouts each section type may take here, first = the structure's default. */
  layouts: Partial<Record<LandingSectionType, readonly string[]>>;
  /** The hero must name `artwork`: the structure has no opening without it. */
  heroArtwork: boolean;
  /** Room between sections, as a Once UI spacing token, and on a phone. */
  gap: { page: "64" | "80" | "104" | "160"; phone: "48" | "64" | "80" | "104" };
  /** How wide the sections run, as a Once UI `maxWidth` token. */
  width: "s" | "m" | "l";
  /** What the frame draws around each section. */
  frame: string;
  /** Where the five motion slots sit. */
  motion: LandingStructureMotion;
}

const scene: LandingStructure = {
  id: "scene",
  name: "Scene",
  from: "Aveiro 2.0 (Daybook)",
  shape: "One large framed stage with the product at work, then a few short sections",
  suits:
    "a product whose work can be shown happening: a day planned, a feed filling, a board moving. The stage carries the page; the rest only backs it up.",
  avoid:
    "a product with nothing to animate or show at work, or one that needs long explanation before anyone believes it.",
  slots: [
    {
      role: "stage",
      purpose: "The promise and the live scene of the work, in one frame",
      types: ["hero"],
      min: 1,
      max: 1,
    },
    {
      role: "backing",
      purpose: "Two or three short sections that back the scene up: what it does, the figures",
      types: ["features", "stats", "comparison", "gallery", "logos", "custom"],
      min: 1,
      max: 3,
    },
    {
      role: "doubts",
      purpose: "What people ask before they start: price, questions, a voice",
      types: ["testimonials", "pricing", "faq"],
      min: 0,
      max: 2,
    },
    { role: "close", purpose: "The one thing to do next", types: ["cta"], min: 0, max: 1 },
  ],
  layouts: {
    hero: ["centered", "split"],
    features: ["cards", "split"],
    stats: ["cards", "row"],
    gallery: ["mosaic", "grid"],
    logos: ["row"],
    testimonials: ["spotlight", "cards"],
    pricing: ["cards"],
    faq: ["grid", "stacked"],
    cta: ["banner", "cover"],
  },
  heroArtwork: true,
  gap: { page: "104", phone: "64" },
  width: "l",
  frame:
    "The hero sits in a wide rounded stage on the surface colour, the artwork along its foot or beside the words; the sections after it stand unframed.",
  motion: {
    stage: "large",
    proof: { types: ["logos", "testimonials"], motions: ["marquee", "carousel", "still"] },
    show: { types: ["features", "gallery"], motions: ["bento", "track", "still"] },
    moment: "optional",
    momentBefore: "doubts",
    accents: ["reveal", "count", "tilt"],
  },
};

const editorial: LandingStructure = {
  id: "editorial",
  name: "Editorial",
  from: "The brand-world bench winner (Ember, the newspaper)",
  shape: "A masthead, a very large headline, then sections opened by a heavy rule and a label",
  suits:
    "a product with something to say: writing, reporting, a weekly rhythm, an opinion on how work should go. The words carry the page.",
  avoid: "a product that is mostly visual, or a page that needs one big picture to explain itself.",
  slots: [
    {
      role: "front page",
      purpose: "The headline, set as large as the page allows, with the lead under a rule",
      types: ["hero"],
      min: 1,
      max: 1,
    },
    {
      role: "stories",
      purpose: "The columns: what the product does, how it works, who it is for",
      types: ["features", "about", "stats", "comparison", "testimonials", "gallery", "custom"],
      min: 2,
      max: 5,
    },
    { role: "rates", purpose: "What it costs", types: ["pricing"], min: 0, max: 1 },
    {
      role: "letters",
      purpose: "Questions and readers' words",
      types: ["faq", "testimonials"],
      min: 0,
      max: 1,
    },
    { role: "close", purpose: "The last line and the one button", types: ["cta"], min: 1, max: 1 },
  ],
  layouts: {
    hero: ["editorial"],
    features: ["split", "list"],
    about: ["split"],
    stats: ["strip", "row"],
    testimonials: ["plain", "spotlight"],
    gallery: ["grid"],
    pricing: ["list", "cards"],
    faq: ["split", "stacked"],
    cta: ["minimal"],
  },
  heroArtwork: false,
  gap: { page: "80", phone: "64" },
  width: "l",
  frame:
    "A masthead line over the headline; every later section opens with a heavy rule, its label on the left and a page note on the right. The headline scale goes up.",
  motion: {
    stage: "none",
    proof: { types: ["testimonials"], motions: ["still", "carousel"] },
    show: { types: ["features", "gallery"], motions: ["still", "pinned"] },
    moment: "optional",
    momentBefore: "rates",
    accents: ["letter", "reveal", "count"],
  },
};

const document: LandingStructure = {
  id: "document",
  name: "Document",
  from: "Sigilio (the contract on paper)",
  shape:
    "Set like a contract or a report: numbered clauses, each a rule and a title, a signature at the end",
  suits:
    "a product that produces or keeps a document: contracts, invoices, reports, books, records. Precision and trust are the point.",
  avoid:
    "a playful consumer product, or one with fewer than three things to say: the clauses would run thin.",
  slots: [
    {
      role: "preamble",
      purpose: "What the product settles, beside the document it makes",
      types: ["hero"],
      min: 1,
      max: 1,
    },
    {
      role: "clauses",
      purpose: "One clause per thing the product does, each with its own screen or detail",
      types: ["features", "about", "stats", "comparison", "gallery", "testimonials", "custom"],
      min: 3,
      max: 7,
    },
    {
      role: "terms",
      purpose: "Price and questions, as terms",
      types: ["pricing", "faq"],
      min: 0,
      max: 2,
    },
    {
      role: "signature",
      purpose: "The page closes like the document: a place to sign, or to write",
      types: ["cta", "contact"],
      min: 1,
      max: 1,
    },
  ],
  layouts: {
    hero: ["split", "editorial"],
    features: ["split", "list"],
    about: ["split", "stacked"],
    stats: ["row", "strip"],
    gallery: ["grid"],
    testimonials: ["plain"],
    pricing: ["list"],
    faq: ["split", "grid"],
    cta: ["minimal"],
    contact: ["split"],
  },
  heroArtwork: true,
  gap: { page: "160", phone: "104" },
  width: "l",
  frame:
    "Every section after the hero is a clause: § and its number with the title over a hairline, the note beside it; the last one sits on a sheet like a signature block.",
  motion: {
    stage: "small",
    proof: { types: ["testimonials"], motions: ["still"] },
    show: { types: ["features", "gallery"], motions: ["still", "pinned"] },
    moment: "no",
    accents: ["reveal"],
  },
};

const cinema: LandingStructure = {
  id: "cinema",
  name: "Cinema",
  from: "Frametic (the opening credits)",
  shape:
    "Dark and full-bleed: the effect is the whole first screen, the sections run as scenes with credits-style titles, the page closes on the credits",
  suits:
    "a launch: a new product, a big version, an event. Something people should feel before they read. Dark first.",
  avoid:
    "a product people must study before they trust it (prices, rules, records), or a page that has to work on a light theme.",
  slots: [
    {
      role: "titles",
      purpose: "The name and the promise over the full-screen effect",
      types: ["hero"],
      min: 1,
      max: 1,
    },
    {
      role: "scenes",
      purpose: "What it does, one scene at a time: the pinned steps, the figures, the pictures",
      types: ["features", "gallery", "stats", "comparison", "about", "custom"],
      min: 1,
      max: 4,
    },
    {
      role: "reviews",
      purpose: "What the first people said",
      types: ["testimonials", "logos"],
      min: 0,
      max: 2,
    },
    {
      role: "credits",
      purpose: "The date, the price, the one button",
      types: ["cta"],
      min: 1,
      max: 1,
    },
  ],
  layouts: {
    hero: ["fullscreen"],
    features: ["list", "cards"],
    gallery: ["grid", "mosaic"],
    stats: ["strip", "row"],
    about: ["stacked", "split"],
    testimonials: ["spotlight", "plain"],
    logos: ["row"],
    cta: ["cover", "minimal"],
  },
  heroArtwork: false,
  gap: { page: "160", phone: "104" },
  width: "l",
  frame:
    "Each scene opens on a centred credits line, SCENE and its number over the label in wide caps; the type scale goes up and the page closes on the credits.",
  motion: {
    stage: "full",
    proof: { types: ["testimonials", "logos"], motions: ["carousel", "marquee", "still"] },
    show: { types: ["features", "gallery"], motions: ["pinned", "track", "still"] },
    moment: "yes",
    momentBefore: "credits",
    accents: ["letter", "reveal"],
  },
};

const tour: LandingStructure = {
  id: "tour",
  name: "Tour",
  from: "Tavilio (the walkthrough)",
  shape:
    "A walkthrough told in scroll: the promise beside the first screen, then the product one step at a time while the picture stays",
  suits:
    "an app people use in steps: set it up, run the day, close it out. Each step has a screen worth showing.",
  avoid:
    "a product with one screen or no screens (an API, a service), or one whose steps are all alike.",
  slots: [
    {
      role: "start",
      purpose: "The promise beside the first step's screen",
      types: ["hero"],
      min: 1,
      max: 1,
    },
    { role: "trusted", purpose: "Who already uses it", types: ["logos"], min: 0, max: 1 },
    {
      role: "steps",
      purpose: "The walkthrough itself: one item per step, each with its screen",
      types: ["features", "gallery", "custom"],
      min: 1,
      max: 2,
      minItems: 3,
    },
    {
      role: "after",
      purpose: "What it adds up to: figures, a voice, the price, the questions",
      types: ["stats", "comparison", "testimonials", "pricing", "faq"],
      min: 0,
      max: 3,
    },
    { role: "close", purpose: "Start the tour for real", types: ["cta"], min: 1, max: 1 },
  ],
  layouts: {
    hero: ["split", "halves"],
    logos: ["row"],
    features: ["list", "split", "cards"],
    gallery: ["grid"],
    stats: ["row", "cards"],
    testimonials: ["spotlight", "cards"],
    pricing: ["cards", "list"],
    faq: ["stacked", "split"],
    cta: ["banner", "split"],
  },
  heroArtwork: true,
  gap: { page: "104", phone: "64" },
  width: "l",
  frame:
    "The steps are the page: each opens with STEP and its number of the whole, the picture held in place beside them as they pass.",
  motion: {
    stage: "medium",
    proof: { types: ["logos"], motions: ["marquee", "still"] },
    show: { types: ["features", "gallery"], motions: ["pinned", "track", "still"] },
    moment: "optional",
    momentBefore: "close",
    accents: ["reveal", "count"],
  },
};

/** The structures, by id. */
export const landingStructures: Record<LandingStructureId, LandingStructure> = {
  scene,
  editorial,
  document,
  cinema,
  tour,
};
