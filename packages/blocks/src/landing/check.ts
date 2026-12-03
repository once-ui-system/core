import { rows } from "../sections/props.js";
import { type SectionType, sectionSchemas } from "../sections/schema.js";
import {
  customSectionType,
  type LandingPlan,
  type LandingSectionPlan,
  type LandingSectionType,
  type LandingStructureId,
  landingPlanVersion,
  landingStructureIds,
} from "./plan.js";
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
  | "style-font";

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
function matchSlots(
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
      current.types.includes(types[at + run] as LandingSectionType)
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
    if (!matchSlots(structure.slots, types))
      error("structure-fit", "sections", explainFit(structure, types));

    const hero = sections[0];
    if (structure.heroArtwork && types[0] === "hero" && !str(hero?.artwork))
      error(
        "hero-artwork-missing",
        "sections[0].artwork",
        `${structure.name} opens on the product's own artwork. Name it in the hero's \`artwork\` and draw it with \`renderArtwork\`; without it, pick "editorial".`,
      );

    if (structure.id !== "scene")
      sections.forEach((section, index) => {
        if (index > 0 && !str(section.label))
          warn(
            "label-missing",
            `sections[${index}].label`,
            `${structure.name}'s frame prints each section's \`label\`; name it in the world's words ("${structure.id === "document" ? "Payments" : "How it's printed"}"), or it falls back to "${types[index]}".`,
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
