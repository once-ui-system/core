import { type SectionType, sectionSchemas } from "../sections/schema.js";
import { type LandingStructureId, landingStructureIds } from "./plan.js";
import { landingStructures } from "./structures.js";

/**
 * The structures as Markdown, for a model picking one: shape, when it suits,
 * when not, the order of its sections and the layouts each may take.
 * `once-ui landing structures` prints it.
 */
export function landingGuide(only?: LandingStructureId): string {
  const ids = only ? [only] : landingStructureIds;
  const out: string[] = [
    "# Landing structures",
    "",
    "Write `landing.plan.json` before any copy or code. It is the brief, not the page:",
    "",
    "- `world.place`: where the product's work happens, as a scene.",
    "- `world.object`: the hero's picture, one object from that place drawn large (the wall with tonight's problem, the bay seen from above). Not a screen of the product: that reads literal.",
    "- `world.form`: what the whole page is set like (a topo of the hall, a desk on graph paper, two receipts and a departures board).",
    "- a structure for the rhythm, the effects, and each section with what it is for.",
    "- `style.ctaHover`: the one button hover the world earns, on the hero's and the closing CTA's primary button only (`<Button hover=\"pixel\">`): `pixel` for screens, games and tools, `pulse` for live work, `shine` for premium goods, `glow` for night and neon, `sweep` for bold editorial, `rise` for warm, physical places. Nav, cards, forms and secondary buttons stay plain.",
    "",
    "Run `once-ui landing check`. Then build the page yourself from core primitives (`Column`, `Row`, `Grid`, `Heading`, `Text`, `StyleScope`, artwork in SVG), section by section, each taking its shape from `world.form`. Most sections of a finished page are `custom`. Use the kit's parts where they fit: `StageHeader`, `CountingStats`, `LineWave`, `ClosingCta`, `MomentBand`, `LandingEffectSlot`. `<LandingPage plan={plan} />` only draws the plan as a placeholder; stock sections in its frame read as a template.",
    "",
    "Worked plans built this way: `landingFreeExamplePlans` (Crux, a climbing gym; Corso, car hire; Lumo, a study app).",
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
