import { landingEffects } from "./effects.js";
import type {
  LandingAccent,
  LandingEffectPlan,
  LandingPlan,
  LandingPresetWords,
  LandingSectionPlan,
  LandingStructureId,
  LandingStyle,
} from "./plan.js";
import { landingPlanVersion } from "./plan.js";
import { landingStructures } from "./structures.js";

// A preset is three words, one from each axis: world + purpose + rendering,
// such as "interstellar documentation realistic" or "abstract product
// cartoon". Each axis decides different things, so every combination is
// valid and none is a template:
//
// - the world picks the effects (Stage and Moment), the palette and the theme;
// - the purpose picks the structure;
// - the rendering picks how things are drawn: each effect's `look`, the
//   radius, and whether the page moves in canvas or in type.
//
// `planFromPreset` turns the three words into a first draft of
// `landing.plan.json` that the agent then makes the product's own.

export interface LandingPresetWorld {
  id: string;
  /** What it looks like, for a model choosing one. */
  feel: string;
  /** Products it suits. */
  suits: string;
  /** The Stage effects, best first. */
  stage: readonly string[];
  /** The Moment effects, best first (never the Stage's own). */
  moment: readonly string[];
  /** The props that keep each effect from looking like its own demo. */
  effectProps: Record<string, Record<string, unknown>>;
  /** Without Pro: the core effect that stands in, with its props. */
  fallback: { effect: "GradientFx" | "ParticleFx"; props: Record<string, unknown> };
  theme: "dark" | "light";
  /** A starting palette, to change for the product: brand, accent, neutral. */
  seeds: { brand: string; accent: string; neutral: string };
}

export interface LandingPresetPurpose {
  id: string;
  /** What the page is for. */
  for: string;
  /** The structures that fit, best first; the world breaks a tie. */
  structures: readonly LandingStructureId[];
}

export interface LandingPresetRendering {
  id: string;
  /** How it draws, for a model choosing one. */
  draws: string;
  /** The `look` the effects take, or none: the page has no canvas effect. */
  look: "realistic" | "illustrated" | null;
  border: NonNullable<LandingStyle["border"]>;
  /** The hero shows the product (a screen, a scene) or only shape and colour. */
  product: boolean;
  accents: readonly LandingAccent[];
}

const worlds: LandingPresetWorld[] = [
  {
    id: "interstellar",
    feel: "deep black, one bright body of light, the scale of space",
    suits: "developer tools, infrastructure, AI, anything about range or depth",
    stage: ["BlackHole", "PlanetRise", "Nebula"],
    moment: ["Nebula", "WarpTunnel", "PlanetRise"],
    effectProps: {
      BlackHole: { palette: "violet", inclination: 0.22, x: 18, rotate: -12 },
      PlanetRise: {},
      Nebula: { dust: 0.5 },
      WarpTunnel: {},
    },
    fallback: {
      effect: "ParticleFx",
      props: { density: 140, color: "brand-on-background-weak", speed: "slow" },
    },
    theme: "dark",
    seeds: { brand: "#7c5cff", accent: "#38bdf8", neutral: "#0b0d14" },
  },
  {
    id: "abstract",
    feel: "colour fields and soft shape, no objects, calm motion",
    suits: "design tools, brands, consumer apps, anything that sells a feeling",
    stage: ["Silk", "Aurora", "Dither"],
    moment: ["Dither", "Silk", "Aurora"],
    effectProps: { Silk: {}, Aurora: {}, Dither: {} },
    fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.7, grain: 0.3 } },
    theme: "dark",
    seeds: { brand: "#e0567a", accent: "#f5a524", neutral: "#15131a" },
  },
  {
    id: "paper",
    feel: "light stock, ink, contour lines, the calm of a printed page",
    suits: "documents, finance, writing, records, maps, anything set on paper",
    stage: ["Topography", "InkBloom"],
    moment: ["InkBloom", "Topography"],
    effectProps: { Topography: { grid: true }, InkBloom: {} },
    fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.85, grain: 0.55 } },
    theme: "light",
    seeds: { brand: "#2f4a3a", accent: "#b23a2e", neutral: "#f4efe6" },
  },
  {
    id: "nature",
    feel: "open sky, sea or northern light, weather, the outdoors",
    suits: "travel, places, outdoor and food businesses, health, anything seasonal",
    stage: ["Aurora", "Relief", "Ocean", "SolarFlare"],
    moment: ["Ocean", "Aurora"],
    effectProps: { Aurora: {}, Relief: { scan: true }, Ocean: {}, SolarFlare: {} },
    fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.8, angle: -20 } },
    theme: "dark",
    seeds: { brand: "#34d399", accent: "#a78bfa", neutral: "#0a1214" },
  },
  {
    id: "signal",
    feel: "networks, points and arcs, a live system humming",
    suits: "analytics, messaging, logistics, security, anything connected",
    stage: ["SignalGlobe", "Lightning"],
    moment: ["Lightning", "SignalGlobe"],
    effectProps: { SignalGlobe: {}, Lightning: {} },
    fallback: {
      effect: "ParticleFx",
      props: { density: 220, color: "accent-on-background-weak", speed: "medium" },
    },
    theme: "dark",
    seeds: { brand: "#22d3ee", accent: "#f43f5e", neutral: "#0a0f14" },
  },
  {
    id: "stage",
    feel: "a dark room, light cutting through it, a reveal",
    suits: "launches, events, media, music, film, premium products",
    stage: ["Eclipse", "StageLight", "LiquidMetal"],
    moment: ["LightPass", "StageLight", "Eclipse"],
    effectProps: { Eclipse: {}, StageLight: {}, LightPass: {}, LiquidMetal: {} },
    fallback: { effect: "GradientFx", props: { speed: "slow", blur: 0.5, grain: 0.45 } },
    theme: "dark",
    seeds: { brand: "#f59e0b", accent: "#f8fafc", neutral: "#0c0a09" },
  },
];

const purposes: LandingPresetPurpose[] = [
  { id: "product", for: "a product's main page", structures: ["scene", "tour"] },
  { id: "app", for: "an app people work in, step by step", structures: ["tour", "scene"] },
  {
    id: "documentation",
    for: "docs, guides, a reference or a handbook",
    structures: ["editorial", "document"],
  },
  { id: "launch", for: "a launch, a version or an event", structures: ["cinema", "scene"] },
];

const renderings: LandingPresetRendering[] = [
  {
    id: "realistic",
    draws: "effects lit and deep, real screenshots, glow",
    look: "realistic",
    border: "rounded",
    product: true,
    accents: ["reveal", "count"],
  },
  {
    id: "cartoon",
    draws: "effects illustrated in flat bands, the app's mascot, rounder corners",
    look: "illustrated",
    border: "playful",
    product: true,
    accents: ["reveal", "tilt"],
  },
  {
    id: "abstract",
    draws: "no product in the hero, only shape and colour fields",
    look: "realistic",
    border: "rounded",
    product: false,
    accents: ["reveal"],
  },
  {
    id: "typographic",
    draws: "no canvas effect: the motion is in the type, set larger",
    look: null,
    border: "conservative",
    product: true,
    accents: ["letter", "reveal", "count"],
  },
];

/** The three axes and their words. */
export const landingPresets = {
  worlds: Object.fromEntries(worlds.map((w) => [w.id, w])) as Record<string, LandingPresetWorld>,
  purposes: Object.fromEntries(purposes.map((p) => [p.id, p])) as Record<
    string,
    LandingPresetPurpose
  >,
  renderings: Object.fromEntries(renderings.map((r) => [r.id, r])) as Record<
    string,
    LandingPresetRendering
  >,
};

export const landingWorldIds = worlds.map((w) => w.id);
export const landingPurposeIds = purposes.map((p) => p.id);
export const landingRenderingIds = renderings.map((r) => r.id);

/**
 * Reads "interstellar documentation realistic", "interstellar,documentation,realistic"
 * or `{ world, purpose, rendering }`. Returns the words, or the first one it
 * doesn't know.
 */
export function parseLandingPreset(
  input: string | Partial<LandingPresetWords>,
): { ok: true; words: LandingPresetWords } | { ok: false; message: string } {
  const parts =
    typeof input === "string"
      ? input
          .toLowerCase()
          .split(/[\s,+/]+/)
          .filter(Boolean)
      : [input.world, input.purpose, input.rendering].map((w) => String(w ?? "").toLowerCase());
  const [world = "", purpose = "", rendering = ""] = parts;
  const list = (ids: string[]) => ids.map((id) => `"${id}"`).join(", ");
  if (!landingPresets.worlds[world])
    return {
      ok: false,
      message: `"${world}" is not a world. Pick one of ${list(landingWorldIds)}.`,
    };
  if (!landingPresets.purposes[purpose])
    return {
      ok: false,
      message: `"${purpose}" is not a purpose. Pick one of ${list(landingPurposeIds)}.`,
    };
  if (!landingPresets.renderings[rendering])
    return {
      ok: false,
      message: `"${rendering}" is not a rendering. Pick one of ${list(landingRenderingIds)}.`,
    };
  return { ok: true, words: { world, purpose, rendering } };
}

/** The structure the words pick: the purpose's first fit, the world breaking a tie. */
export function structureForPreset(words: LandingPresetWords): LandingStructureId {
  const purpose = landingPresets.purposes[words.purpose];
  const fits = purpose?.structures ?? ["scene"];
  // Paper reads as a document; the other worlds read as a page.
  if (words.world === "paper" && fits.includes("document")) return "document";
  if (words.world !== "paper" && fits[0] === "document" && fits.includes("editorial"))
    return "editorial";
  return fits[0] as LandingStructureId;
}

/** An effect from the world with the rendering's look, or nothing for typographic pages. */
export function effectForPreset(
  words: LandingPresetWords,
  slot: "stage" | "moment",
  avoid?: string,
): LandingEffectPlan | undefined {
  const world = landingPresets.worlds[words.world];
  const rendering = landingPresets.renderings[words.rendering];
  if (!world || !rendering || rendering.look === null) return undefined;
  const pool = slot === "stage" ? world.stage : world.moment;
  // An illustrated page prefers an effect that can be drawn illustrated.
  const ordered =
    rendering.look === "illustrated"
      ? [...pool].sort(
          (a, b) => Number(!!landingEffects[b]?.look) - Number(!!landingEffects[a]?.look),
        )
      : [...pool];
  const name = ordered.find((n) => n !== avoid) ?? ordered[0];
  if (!name) return undefined;
  const props: Record<string, unknown> = { ...(world.effectProps[name] ?? {}) };
  if (landingEffects[name]?.look) props.look = rendering.look;
  return {
    effect: name,
    props,
    fallback: { effect: world.fallback.effect, props: { ...world.fallback.props } },
  };
}

/** Marks text an agent still has to write; the check refuses a plan that has any. */
export const draftMark = "✎";
const draft = (what: string) => `${draftMark} ${what}`;

/** The sections a draft starts with: each slot's least count (one for an empty optional slot that matters). */
function draftSections(id: LandingStructureId, product: boolean): LandingSectionPlan[] {
  const structure = landingStructures[id];
  const sections: LandingSectionPlan[] = [];
  structure.slots.forEach((slot, slotIndex) => {
    const count = Math.max(slot.min, slotIndex === structure.slots.length - 1 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const type = slot.types[0] ?? "features";
      const section: LandingSectionPlan = {
        id: `${slot.role.replace(/\s+/g, "-")}${count > 1 ? `-${i + 1}` : ""}`,
        type,
        layout: structure.layouts[type]?.[0],
        props: {
          title: draft(`the ${slot.role} line, in the world's words`),
          ...(type === "hero"
            ? {
                description: draft("one sentence: what the product does for whom"),
                primaryLabel: draft("the one action"),
                primaryHref: "#",
              }
            : {}),
        },
      };
      if (type === "hero" && structure.heroArtwork && product) section.artwork = "hero";
      if (id !== "scene" && type !== "hero") section.label = draft(slot.role);
      sections.push(section);
    }
  });
  return sections;
}

/**
 * A first draft of `landing.plan.json` from three words: the structure, the
 * effects in Stage and Moment with the rendering's look, the accents, the
 * theme and a starting palette. Every line of copy is marked `✎` for the
 * agent to write; the check refuses the plan until none are left.
 */
export function planFromPreset(
  words: LandingPresetWords,
  options: { product?: string; place?: string } = {},
): LandingPlan {
  const world = landingPresets.worlds[words.world] ?? worlds[0];
  const rendering = landingPresets.renderings[words.rendering] ?? renderings[0];
  const id = structureForPreset(words);
  const structure = landingStructures[id];
  const motion: LandingPlan["motion"] = {};

  const stageOk = structure.motion.stage !== "none";
  const stage = stageOk ? effectForPreset(words, "stage") : undefined;
  if (stage)
    motion.stage = {
      ...stage,
      side: structure.motion.stage === "full" || !rendering.product ? "behind" : "right",
    };
  if (structure.motion.moment !== "no") {
    const moment = effectForPreset(words, "moment", stage?.effect);
    if (moment) motion.moment = { ...moment, line: draft("one large line, the page's turn") };
  }
  const proof = structure.motion.proof.motions[0];
  if (proof && proof !== "still") motion.proof = proof;
  const show = structure.motion.show.motions[0];
  if (show && show !== "still") motion.show = show;
  motion.accents = rendering.accents.filter((a) => structure.motion.accents.includes(a));

  return {
    version: landingPlanVersion,
    product: options.product ?? draft("the product's name"),
    world: { place: options.place ?? draft("where the product's work happens, as a scene") },
    preset: words,
    structure: id,
    style: {
      theme: world?.theme,
      brandSeed: world?.seeds.brand,
      accentSeed: world?.seeds.accent,
      neutralSeed: world?.seeds.neutral,
      border: rendering?.border,
    },
    motion,
    sections: draftSections(id, rendering?.product ?? true),
  };
}

/** The axes as Markdown, for `once-ui landing presets`. */
export function landingPresetGuide(): string {
  const out = [
    "# Landing presets",
    "",
    "A preset is three words: world + purpose + rendering. `once-ui landing plan --preset <world>,<purpose>,<rendering>` writes a first draft of `landing.plan.json` from them.",
    "",
    "## World: the effects, palette and theme",
    "",
  ];
  for (const w of worlds)
    out.push(
      `- **${w.id}**: ${w.feel}. Suits ${w.suits}. Stage ${w.stage.join(", ")}; Moment ${w.moment.join(", ")}; ${w.theme}. Without Pro: ${w.fallback.effect}.`,
    );
  out.push("", "## Purpose: the structure", "");
  for (const p of purposes) out.push(`- **${p.id}**: ${p.for}. ${p.structures.join(" or ")}.`);
  out.push("", "## Rendering: how it is drawn", "");
  for (const r of renderings) out.push(`- **${r.id}**: ${r.draws}.`);
  out.push("");
  return out.join("\n");
}
