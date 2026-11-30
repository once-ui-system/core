import { type SectionType, sectionSchemas } from "../sections/schema.js";
import { LANDING_STRUCTURE_IDS, type LandingStructureId } from "./plan.js";
import { landingStructures } from "./structures.js";

/**
 * The structures as Markdown, for a model picking one: shape, when it suits,
 * when not, the order of its sections and the layouts each may take.
 * `once-ui landing structures` prints it.
 */
export function landingGuide(only?: LandingStructureId): string {
  const ids = only ? [only] : LANDING_STRUCTURE_IDS;
  const out: string[] = [
    "# Landing structures",
    "",
    "Write `landing.plan.json` before any copy or code: the product's world, one structure, each section with a layout. Run `once-ui landing check`, then draw it with `<LandingPage plan={plan} />` from `@once-ui-system/blocks` and spend the effort on the copy and the hero artwork.",
    "",
  ];
  for (const id of ids) {
    const s = landingStructures[id];
    out.push(`## ${s.name} (\`"${s.id}"\`)`, "");
    out.push(`${s.shape}. From ${s.from}.`, "");
    out.push(`- Suits: ${s.suits}`, `- Avoid: ${s.avoid}`, `- Frame: ${s.frame}`);
    if (s.heroArtwork)
      out.push("- The hero names `artwork`: the app draws it with `renderArtwork`.");
    out.push("", "Sections, in order:", "");
    for (const slot of s.slots) {
      const count = slot.min === slot.max ? `${slot.min}` : `${slot.min}–${slot.max}`;
      out.push(`1. **${slot.role}** (${count}): ${slot.purpose}. Types: ${slot.types.join(", ")}.`);
    }
    out.push("", "Layouts here (first = default):", "");
    for (const [type, layouts] of Object.entries(s.layouts)) {
      const schema = sectionSchemas[type as SectionType];
      const guide = schema?.layoutGuide;
      const notes = layouts
        ?.map((layout) => (guide?.[layout] ? `\`${layout}\` (${guide[layout]})` : `\`${layout}\``))
        .join(", ");
      out.push(`- ${type}: ${notes}`);
    }
    out.push("");
  }
  return out.join("\n");
}
