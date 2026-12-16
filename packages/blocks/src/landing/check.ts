import { rows } from "../sections/props.js";
import { type SectionType, sectionSchemas } from "../sections/schema.js";
import { isCoreEffect, landingEffects } from "./effects.js";
import {
  customSectionType,
  type LandingPlan,
  type LandingSectionPlan,
  type LandingSectionType,
  type LandingStructureId,
  landingAccentIds,
  landingPlanVersion,
  landingProofMotions,
  landingShowMotions,
  landingStructureIds,
} from "./plan.js";
import { draftMark, landingPresets, parseLandingPreset } from "./presets.js";
import { type LandingSlot, type LandingStructure, landingStructures } from "./structures.js";

// The check an agent runs on its plan before it builds: `once-ui landing
// check`. It refuses the plans that give every product the same page (the
// shipped starter, Stack's own order, one layout repeated down the page) and
// a structure the product cannot fill, and says what to do instead. It reads
// the plan as untrusted JSON: anything malformed is a finding, never a throw.

export type LandingIssueCode =
  | "plan-shape"
  | "version"
  | "starter-plan"
  | "world-missing"
  | "world-object"
  | "world-literal"
  | "world-form"
  | "stock-sections"
  | "structure-unknown"
  | "section-type-unknown"
  | "custom-name-missing"
  | "layout-unknown"
  | "layout-off-structure"
  | "structure-fit"
  | "hero-artwork-missing"
  | "default-plan"
  | "repeat-adjacent"
  | "repeat-layout"
  | "repeat-type"
  | "thin-section"
  | "label-missing"
  | "style-seed"
  | "style-font"
  | "style-cta-hover"
  | "preset-unknown"
  | "draft-copy"
  | "effect-unknown"
  | "effect-off-structure"
  | "effect-budget"
  | "effect-pro"
  | "effect-look"
  | "moment-placement"
  | "motion-unknown"
  | "motion-off-structure"
  | "motion-thin"
  | "motion-unused"
  | "slot-thin";

/** The Button hovers a plan may name in `style.ctaHover`. */
const BUTTON_HOVERS = ["pixel", "pulse", "shine", "glow", "sweep", "rise"] as const;

export interface LandingIssue {
  code: LandingIssueCode;
  /** Where: `sections[2].layout`, `world.place`, or `plan`. */
  path: string;
  message: string;
}

export interface LandingCheckResult {
  ok: boolean;
  /** Each one refuses the plan. */
  errors: LandingIssue[];
  /** Worth fixing; they do not refuse the plan. */
  warnings: LandingIssue[];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

const SECTION_TYPES = Object.keys(sectionSchemas) as SectionType[];

/** A hero picture that is the product's own UI. */
const LITERAL = /\b(screen|screenshot|dashboard|mock-?up|interface|ui|app view|the app)\b/i;

const PLACEHOLDER = /\b(todo|tbd|lorem|placeholder|your product|describe)\b|\{\{|<[a-z ]+>/i;

/** Stack's landing in section types: hero, marquee, three surface showcases, pricing, FAQ. */
const STACK_DEFAULT = ["hero", "logos", "features", "pricing", "faq"];

/**
 * How a layout reads on the page, so "cards" in features and "cards" in
 * pricing count as the same look when the check looks for repetition.
 */
function look(type: string, layout: string): string {
  if (type === customSectionType) return `custom`;
  if (layout === "cards" || layout === "grid" || layout === "masonry" || layout === "mosaic")
    return "grid of tiles";
  if (layout === "split" || layout === "halves") return "two columns";
  if (layout === "list" || layout === "stacked" || layout === "plain") return "list";
  return layout;
}

/** The structure's slots matched against the section types, in order; null if they don't fit. */
export function matchLandingSlots(
  slots: readonly LandingSlot[],
  types: readonly string[],
): { slot: LandingSlot; from: number; to: number }[] | null {
  const walk = (
    slot: number,
    at: number,
  ): { slot: LandingSlot; from: number; to: number }[] | null => {
    if (slot === slots.length) return at === types.length ? [] : null;
    const current = slots[slot] as LandingSlot;
    let run = 0;
    while (
      run < current.max &&
      at + run < types.length &&
      // A custom section is built by hand to the world's form: it can carry
      // any slot's job, so only the stock blocks are held to the structure.
      (types[at + run] === customSectionType ||
        current.types.includes(types[at + run] as LandingSectionType))
    )
      run++;
    for (let count = run; count >= current.min; count--) {
      const rest = walk(slot + 1, at + count);
      if (rest) return count ? [{ slot: current, from: at, to: at + count }, ...rest] : rest;
    }
    return null;
  };
  return walk(0, 0);
}

/** Why the section types don't fit the structure, in one sentence an agent can act on. */
function explainFit(structure: LandingStructure, types: readonly string[]): string {
  const order = structure.slots
    .map(
      (slot) =>
        `${slot.role} (${slot.types.join(" or ")}, ${slot.min === slot.max ? slot.min : `${slot.min}–${slot.max}`})`,
    )
    .join(", then ");
  return `The sections (${types.join(", ")}) don't fit ${structure.name}. It runs: ${order}.`;
}

/** How many entries a section's main list has, when the plan gives its props. */
function itemCount(section: LandingSectionPlan): number | null {
  const props = section.props;
  if (!isObject(props)) return null;
  const list = props.items ?? props.plans ?? props.images ?? props.logos;
  return Array.isArray(list) ? rows(list).length : null;
}

const THIN: Partial<Record<SectionType, number>> = {
  features: 2,
  stats: 2,
  gallery: 3,
  testimonials: 1,
  faq: 3,
  logos: 3,
};

/**
 * Checks a landing plan. Pass the parsed `landing.plan.json`; anything that
 * is not a plan comes back as findings.
 */
export function checkLandingPlan(input: unknown): LandingCheckResult {
  const errors: LandingIssue[] = [];
  const warnings: LandingIssue[] = [];
  const error = (code: LandingIssueCode, path: string, message: string) =>
    errors.push({ code, path, message });
  const warn = (code: LandingIssueCode, path: string, message: string) =>
    warnings.push({ code, path, message });
  const done = () => ({ ok: errors.length === 0, errors, warnings });

  if (!isObject(input)) {
    error(
      "plan-shape",
      "plan",
      "A landing plan is a JSON object; see `once-ui landing structures`.",
    );
    return done();
  }
  const plan = input as Partial<LandingPlan> & Record<string, unknown>;

  if (plan.version !== landingPlanVersion)
    error(
      "version",
      "version",
      `Set "version": ${landingPlanVersion}. This check reads version ${landingPlanVersion} plans only.`,
    );

  if (plan.starter === true)
    error(
      "starter-plan",
      "starter",
      "This is the starter plan every scaffold ships. Write the product's own world, pick a structure that suits it, then remove `starter`.",
    );

  if (!str(plan.product)) error("plan-shape", "product", "Name the product in `product`.");

  // The world: where the product's work happens, in the product's own words.
  const world = isObject(plan.world) ? plan.world : null;
  const place = str(world?.place);
  if (!place || place.length < 16 || PLACEHOLDER.test(place))
    error(
      "world-missing",
      "world.place",
      'Say where the product\'s work happens in `world.place`, as a scene, not a category: "a newsroom on Friday afternoon, the week going to press", not "a SaaS for teams".',
    );

  // The hero's picture: an object from the place, drawn large, not a screen.
  const object = str(world?.object);
  if (!object || object.length < 12 || PLACEHOLDER.test(object))
    error(
      "world-object",
      "world.object",
      'Name the hero\'s picture in `world.object`: one object from the place, drawn large ("tonight\'s problem drawn hold by hold on the wall", "bay 14 seen from above, the car parking itself"). A picture of the product\'s screens reads literal.',
    );
  else if (LITERAL.test(object))
    warn(
      "world-literal",
      "world.object",
      "That picture is the product's own screen. Take the hero from the place instead (the wall, the bay, the desk) and keep screens for later sections, if at all.",
    );
  if (!str(world?.form))
    warn(
      "world-form",
      "world.form",
      'Say what the page is set like in `world.form` ("a topo of the hall", "a desk on graph paper", "the kerb outside arrivals"); every section then takes its shape from it rather than from a stock block.',
    );

  // The structure.
  const structureId = str(plan.structure);
  const structure = (landingStructureIds as readonly string[]).includes(structureId)
    ? landingStructures[structureId as LandingStructureId]
    : null;
  if (!structure)
    error(
      "structure-unknown",
      "structure",
      `Pick a structure: ${landingStructureIds.map((id) => `"${id}" (${landingStructures[id].suits.split(":")[0]})`).join(", ")}.`,
    );

  // The sections, each read on its own first.
  if (!Array.isArray(plan.sections) || plan.sections.length === 0) {
    error("plan-shape", "sections", "List the page's sections in `sections`, hero first.");
    return done();
  }
  const sections = plan.sections.map((raw) => (isObject(raw) ? raw : {})) as LandingSectionPlan[];
  const types: string[] = [];
  const looks: string[] = [];

  sections.forEach((section, index) => {
    const at = `sections[${index}]`;
    const type = str(section.type);
    types.push(type);
    if (type === customSectionType) {
      if (!str(section.name))
        error(
          "custom-name-missing",
          `${at}.name`,
          "A custom section needs a `name`: the app draws it with `renderCustom` by that name.",
        );
      looks.push(look(type, ""));
      return;
    }
    if (!SECTION_TYPES.includes(type as SectionType)) {
      error(
        "section-type-unknown",
        `${at}.type`,
        `"${type}" is not a section. Use one of ${SECTION_TYPES.join(", ")}, or "custom" with a name for the product's own.`,
      );
      looks.push("?");
      return;
    }
    const schema = sectionSchemas[type as SectionType];
    const allowed = structure?.layouts[type as SectionType];
    const layout = str(section.layout) || allowed?.[0] || schema.layouts[0] || "";
    looks.push(look(type, layout));
    if (!schema.layouts.includes(layout)) {
      error(
        "layout-unknown",
        `${at}.layout`,
        `${schema.label} has no "${layout}" layout. It has ${schema.layouts.join(", ")}.`,
      );
    } else if (structure && allowed && !allowed.includes(layout)) {
      error(
        "layout-off-structure",
        `${at}.layout`,
        `${structure.name} sets ${schema.label.toLowerCase()} as ${allowed.join(" or ")}, not "${layout}".`,
      );
    }

    const count = itemCount(section);
    const least = THIN[type as SectionType];
    if (count !== null && least !== undefined && count < least)
      warn(
        "thin-section",
        `${at}.props`,
        `${schema.label} with ${count} ${count === 1 ? "entry" : "entries"} reads thin; give it ${least} or more, or leave the section out.`,
      );
    if (type === "pricing" && layout === "cards" && count !== null && count < 2)
      warn(
        "thin-section",
        `${at}.props`,
        "One plan in cards looks like a missing second one; use the list layout.",
      );
  });

  // The whole page against the structure.
  if (structure) {
    const runs = matchLandingSlots(structure.slots, types);
    if (!runs) error("structure-fit", "sections", explainFit(structure, types));
    for (const run of runs ?? []) {
      const least = run.slot.minItems;
      if (!least) continue;
      for (let index = run.from; index < run.to; index++) {
        const count = itemCount(sections[index] as LandingSectionPlan);
        if (count !== null && count < least)
          error(
            "slot-thin",
            `sections[${index}].props`,
            `${structure.name}'s ${run.slot.role} need ${least} or more items; this one has ${count}. Add them, or pick a structure the product can fill.`,
          );
      }
    }

    const hero = sections[0];
    if (structure.heroArtwork && types[0] === "hero" && !str(hero?.artwork))
      error(
        "hero-artwork-missing",
        "sections[0].artwork",
        `${structure.name} opens on the product's own artwork. Name it in the hero's \`artwork\` and draw it with \`renderArtwork\`; without it, pick "editorial".`,
      );

    if (structure.id === "editorial" || structure.id === "document" || structure.id === "cinema")
      sections.forEach((section, index) => {
        if (index > 0 && !str(section.label))
          warn(
            "label-missing",
            `sections[${index}].label`,
            `${structure.name}'s frame prints each section's \`label\`; name it in the world's words ("${structure.id === "document" ? "Payments" : structure.id === "cinema" ? "The first season" : "How it's printed"}"), or it falls back to "${types[index]}".`,
          );
      });
  }

  // The plans that make every product look alike.
  const distinct = types.filter((type, index) => type !== types[index - 1]);
  if (distinct.join(",") === STACK_DEFAULT.join(","))
    error(
      "default-plan",
      "sections",
      "This is Stack's own landing order (hero, logos, features, pricing, FAQ). Pick a structure and let its order lead.",
    );

  for (let index = 1; index < sections.length; index++) {
    const type = types[index];
    if (type === customSectionType) continue;
    const layout = str(sections[index]?.layout);
    if (type === types[index - 1] && layout === str(sections[index - 1]?.layout))
      error(
        "repeat-adjacent",
        `sections[${index}]`,
        `Two ${type} sections in a row with the same layout read as one long block. Change the layout of one, or merge them.`,
      );
  }

  const body = looks.slice(1).filter((value) => value !== "custom" && value !== "?");
  if (body.length >= 4) {
    const counts = new Map<string, number>();
    for (const value of body) counts.set(value, (counts.get(value) ?? 0) + 1);
    for (const [value, count] of counts)
      if (count > body.length / 2)
        error(
          "repeat-layout",
          "sections",
          `${count} of the ${body.length} sections after the hero are a ${value}. Vary the layouts so the page has a rhythm.`,
        );
  }

  const typeCounts = new Map<string, number>();
  for (const type of types)
    if (type !== customSectionType) typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
  for (const [type, count] of typeCounts)
    if (count > 2)
      warn(
        "repeat-type",
        "sections",
        `${count} ${type} sections: a page that says the same kind of thing that often loses the reader. Merge them or use a custom section.`,
      );

  // The look.
  const style = isObject(plan.style) ? plan.style : null;
  for (const key of ["brandSeed", "accentSeed", "neutralSeed"] as const) {
    const value = style?.[key];
    if (value !== undefined && !/^#[0-9a-f]{6}$/i.test(str(value)))
      error("style-seed", `style.${key}`, `\`${key}\` is a six-digit hex colour, like "#c2410c".`);
  }
  const fonts = isObject(style?.fonts) ? style.fonts : null;
  if (!str(fonts?.heading))
    warn(
      "style-font",
      "style.fonts.heading",
      "Set a heading font that suits the world: every page on the default face starts to look alike.",
    );
  // The prominent calls to action carry the page's one button hover.
  const ctaHover = style?.ctaHover;
  if (ctaHover === undefined)
    warn(
      "style-cta-hover",
      "style.ctaHover",
      'Pick a hover for the hero\'s and the closing CTA\'s primary button that suits the world: "pixel" (screens, games, tools), "pulse" (live work), "shine" (premium goods), "glow" (night, neon), "sweep" (bold editorial) or "rise" (warm, physical places). Plain buttons everywhere read as a template; every other button stays plain.',
    );
  else if (!(BUTTON_HOVERS as readonly unknown[]).includes(ctaHover))
    error(
      "style-cta-hover",
      "style.ctaHover",
      `\`ctaHover\` is one of ${BUTTON_HOVERS.map((h) => `"${h}"`).join(", ")}.`,
    );

  // The motion: five slots, two canvases at most, each slot as the structure allows.
  checkMotion(plan, structure, sections, types, error, warn);

  // A page of stock blocks reads as a template, however good each one is.
  if (sections.length >= 3 && !sections.some((section) => section.type === customSectionType))
    warn(
      "stock-sections",
      "sections",
      'Every section is a stock block. Build the hero and the sections that carry the world yourself from core primitives (type "custom", with a `note` saying how each is drawn); keep stock blocks for prices and questions.',
    );

  // Copy the preset draft left for the agent to write.
  const drafts = findDrafts(plan);
  if (drafts.length)
    error(
      "draft-copy",
      drafts[0] as string,
      `${drafts.length} line${drafts.length === 1 ? "" : "s"} still marked ${draftMark} from the preset draft (first at ${drafts[0]}). Write them in the product's words.`,
    );

  return done();
}

/** The result as lines for a terminal. */
export function formatLandingCheck(result: LandingCheckResult): string {
  const line = (mark: string, issue: LandingIssue) =>
    `${mark} ${issue.path}: ${issue.message} [${issue.code}]`;
  const out = [
    ...result.errors.map((i) => line("✗", i)),
    ...result.warnings.map((i) => line("!", i)),
  ];
  out.push(
    result.ok
      ? `Plan passes${result.warnings.length ? ` with ${result.warnings.length} warning${result.warnings.length === 1 ? "" : "s"}` : ""}.`
      : `Plan refused: ${result.errors.length} error${result.errors.length === 1 ? "" : "s"}.`,
  );
  return out.join("\n");
}

type Report = (code: LandingIssueCode, path: string, message: string) => void;

/** Paths of every string in the plan still marked as preset draft. */
function findDrafts(value: unknown, path = "plan", out: string[] = []): string[] {
  if (typeof value === "string") {
    if (value.includes(draftMark)) out.push(path.replace(/^plan\.?/, "") || "plan");
  } else if (Array.isArray(value)) {
    for (const [i, v] of value.entries()) findDrafts(v, `${path}[${i}]`, out);
  } else if (isObject(value))
    for (const [key, v] of Object.entries(value)) findDrafts(v, `${path}.${key}`, out);
  return out;
}

/** The least items a moving Proof or Show needs before it reads as motion, not a gap. */
const MOTION_LEAST: Record<string, number> = {
  "proof:marquee": 5,
  "proof:carousel": 3,
  "show:bento": 4,
  "show:pinned": 3,
  "show:track": 3,
};

function checkEffect(
  value: unknown,
  path: string,
  slot: "stage" | "moment",
  look: string | null | undefined,
  error: Report,
  warn: Report,
): string | null {
  if (!isObject(value)) {
    error(
      "effect-unknown",
      path,
      `\`motion.${slot}\` is an object: { "effect": "BlackHole", "props": { … } }.`,
    );
    return null;
  }
  const name = str(value.effect);
  const info = landingEffects[name];
  if (!info) {
    error(
      "effect-unknown",
      `${path}.effect`,
      `"${name}" is not an effect the kit knows. Use one of ${Object.keys(landingEffects).join(", ")}.`,
    );
    return null;
  }
  if (info.tier === "pro") {
    const fallback = isObject(value.fallback) ? str(value.fallback.effect) : "";
    if (fallback && !isCoreEffect(fallback))
      error(
        "effect-unknown",
        `${path}.fallback.effect`,
        `The fallback is drawn without Pro, so it is a core effect: GradientFx or ParticleFx, not "${fallback}".`,
      );
    warn(
      "effect-pro",
      `${path}.effect`,
      `${name} is a Once UI Pro effect: copy it into the app and draw it with \`renderEffect\`. Without it the page draws ${fallback || "the world's core effect"} in its place.`,
    );
  }
  const props = isObject(value.props) ? value.props : {};
  if (look && info.look && props.look !== undefined && props.look !== look)
    warn(
      "effect-look",
      `${path}.props.look`,
      `The preset's rendering draws effects "${look}", but ${name} is set to "${String(props.look)}".`,
    );
  return name;
}

function checkMotion(
  plan: Partial<LandingPlan> & Record<string, unknown>,
  structure: LandingStructure | null,
  sections: LandingSectionPlan[],
  types: string[],
  error: Report,
  warn: Report,
) {
  // The preset's words, when the plan keeps them.
  let rendering: string | undefined;
  if (plan.preset !== undefined) {
    const parsed = parseLandingPreset(isObject(plan.preset) ? plan.preset : {});
    if (!parsed.ok) error("preset-unknown", "preset", parsed.message);
    else rendering = parsed.words.rendering;
  }
  const look = rendering !== undefined ? landingPresets.renderings[rendering]?.look : undefined;

  const motion = plan.motion;
  if (motion === undefined) return;
  if (!isObject(motion)) {
    error(
      "motion-unknown",
      "motion",
      "`motion` is an object with stage, proof, show, moment and accents.",
    );
    return;
  }

  const canvases: string[] = [];
  if (motion.stage !== undefined) {
    if (structure && structure.motion.stage === "none")
      error(
        "effect-off-structure",
        "motion.stage",
        `${structure.name} has no Stage: its ${structure.id === "editorial" ? "headline" : "opening"} is the hero. Move the effect to \`motion.moment\` or drop it.`,
      );
    const name = checkEffect(motion.stage, "motion.stage", "stage", look, error, warn);
    if (name) canvases.push(name);
    const side = isObject(motion.stage) ? motion.stage.side : undefined;
    if (side !== undefined && !["right", "left", "behind"].includes(String(side)))
      error("motion-unknown", "motion.stage.side", '`side` is "right", "left" or "behind".');
  }
  if (motion.moment !== undefined) {
    if (structure && structure.motion.moment === "no")
      error(
        "effect-off-structure",
        "motion.moment",
        `${structure.name} has no Moment band: its rhythm is the point. Leave \`motion.moment\` out.`,
      );
    const name = checkEffect(motion.moment, "motion.moment", "moment", look, error, warn);
    if (name) canvases.push(name);
    if (isObject(motion.moment)) {
      if (!str(motion.moment.line))
        error(
          "motion-unknown",
          "motion.moment.line",
          "A Moment carries one large line: set `line`.",
        );
      const after = str(motion.moment.after);
      if (after) {
        const index = sections.findIndex((section) => section.id === after);
        if (index < 0)
          error("moment-placement", "motion.moment.after", `No section has the id "${after}".`);
        else if (index === 0 && motion.stage !== undefined)
          error(
            "moment-placement",
            "motion.moment.after",
            "The Moment right after the hero puts two canvas effects on one screen. Place it after a later section.",
          );
      }
    }
  } else if (structure?.motion.moment === "yes")
    warn(
      "motion-unused",
      "motion.moment",
      `${structure.name} expects a Moment band before its ${structure.motion.momentBefore}: one effect and one large line.`,
    );
  if (canvases.length > 2)
    error(
      "effect-budget",
      "motion",
      "No more than two canvas effects on a page: one Stage and one Moment.",
    );
  if (canvases.length === 2 && canvases[0] === canvases[1])
    warn(
      "effect-budget",
      "motion.moment.effect",
      `Stage and Moment are both ${canvases[0]}; the second reads as a repeat. Take the Moment from the world's other effects.`,
    );
  if (rendering === "typographic" && canvases.length)
    error(
      "effect-off-structure",
      motion.stage !== undefined ? "motion.stage" : "motion.moment",
      "A typographic page has no canvas effect: its motion is in the type. Drop the effect, or pick another rendering.",
    );

  // Proof and Show: a motion the structure allows, on enough items to move.
  const slots: ["proof" | "show", readonly string[]][] = [
    ["proof", landingProofMotions],
    ["show", landingShowMotions],
  ];
  for (const [slot, known] of slots) {
    const value = motion[slot];
    if (value === undefined) continue;
    if (!known.includes(String(value))) {
      error("motion-unknown", `motion.${slot}`, `\`${slot}\` is one of ${known.join(", ")}.`);
      continue;
    }
    if (!structure) continue;
    const allowed = structure.motion[slot];
    if (!(allowed.motions as readonly string[]).includes(String(value))) {
      error(
        "motion-off-structure",
        `motion.${slot}`,
        `${structure.name} moves its ${slot} as ${allowed.motions.join(" or ")}, not "${String(value)}".`,
      );
      continue;
    }
    if (value === "still") continue;
    const index = types.findIndex(
      (type, i) =>
        i > 0 &&
        (allowed.types as readonly string[]).includes(type) &&
        (slot === "show" || type === "testimonials" || type === "logos"),
    );
    if (index < 0) {
      warn(
        "motion-unused",
        `motion.${slot}`,
        `Nothing carries ${slot}: add a ${allowed.types.join(" or ")} section, or leave \`${slot}\` out.`,
      );
      continue;
    }
    const least = MOTION_LEAST[`${slot}:${String(value)}`];
    const count = itemCount(sections[index] as LandingSectionPlan);
    if (least && count !== null && count < least)
      error(
        "motion-thin",
        `sections[${index}].props`,
        `A ${String(value)} needs ${least} or more items to move; this ${types[index]} section has ${count}. Add items, or set \`${slot}\` to "still".`,
      );
  }

  // Accents.
  if (motion.accents !== undefined) {
    if (!Array.isArray(motion.accents))
      error(
        "motion-unknown",
        "motion.accents",
        `\`accents\` is a list of ${landingAccentIds.join(", ")}.`,
      );
    else
      motion.accents.forEach((accent, index) => {
        if (!(landingAccentIds as readonly string[]).includes(String(accent)))
          error(
            "motion-unknown",
            `motion.accents[${index}]`,
            `"${String(accent)}" is not an accent. Use ${landingAccentIds.join(", ")}.`,
          );
        else if (
          structure &&
          !(structure.motion.accents as readonly string[]).includes(String(accent))
        )
          warn(
            "motion-off-structure",
            `motion.accents[${index}]`,
            `${structure.name} keeps to ${structure.motion.accents.join(", ")}; "${String(accent)}" pulls against its rhythm.`,
          );
      });
  }
}
