import { LayoutProvider, ThemeProvider } from "@once-ui-system/core";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  checkLandingPlan,
  documentExamplePlan,
  editorialExamplePlan,
  formatLandingCheck,
  LandingPage,
  type LandingPlan,
  landingExamplePlans,
  landingGuide,
  landingStructureIds,
  landingStructures,
  parseLandingPreset,
  planFromPreset,
  sceneExamplePlan,
  sectionSchemas,
  structureForPreset,
} from "../index.js";
import * as landingEntry from "../landing/index.js";

const wrap = (node: ReactNode) => (
  <LayoutProvider>
    <ThemeProvider>{node}</ThemeProvider>
  </LayoutProvider>
);

const clone = (plan: LandingPlan): LandingPlan => JSON.parse(JSON.stringify(plan));
const codes = (input: unknown) => checkLandingPlan(input).errors.map((issue) => issue.code);

describe("landing structures", () => {
  it.each(landingStructureIds)("%s only offers layouts its sections have", (id) => {
    for (const [type, layouts] of Object.entries(landingStructures[id].layouts)) {
      const schema = sectionSchemas[type as keyof typeof sectionSchemas];
      for (const layout of layouts ?? []) expect(schema.layouts).toContain(layout);
    }
  });

  it("gives each structure its own hero, rhythm or frame", () => {
    const shapes = landingStructureIds.map((id) => {
      const s = landingStructures[id];
      return `${s.layouts.hero?.join("|")}/${s.gap.page}/${s.frame}`;
    });
    expect(new Set(shapes).size).toBe(shapes.length);
  });

  it("describes every structure in the guide", () => {
    const guide = landingGuide();
    for (const id of landingStructureIds) expect(guide).toContain(`"${id}"`);
    expect(landingGuide("document")).not.toContain(`"scene"`);
  });

  it("keeps the data entry free of React", () => {
    expect(Object.keys(landingEntry)).not.toContain("LandingPage");
  });
});

describe("checkLandingPlan", () => {
  it.each(Object.entries(landingExamplePlans))("passes the worked %s plan", (_, plan) => {
    const result = checkLandingPlan(plan);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("reads anything without throwing", () => {
    for (const input of [null, 3, "plan", [], {}, { sections: [null, 4, "x"] }]) {
      expect(() => checkLandingPlan(input)).not.toThrow();
      expect(checkLandingPlan(input).ok).toBe(false);
    }
  });

  it("refuses the starter plan a scaffold ships", () => {
    expect(codes({ ...clone(editorialExamplePlan), starter: true })).toContain("starter-plan");
  });

  it("refuses a world that is a category or a placeholder", () => {
    for (const place of ["", "a SaaS", "TODO: describe the product's world here"]) {
      const plan = clone(editorialExamplePlan);
      plan.world.place = place;
      expect(codes(plan)).toContain("world-missing");
    }
  });

  it("refuses Stack's own landing order", () => {
    const plan = clone(sceneExamplePlan);
    plan.sections = [
      plan.sections[0],
      { type: "logos", layout: "row" },
      { type: "features", layout: "cards" },
      { type: "features", layout: "split" },
      { type: "pricing", layout: "cards" },
      { type: "faq", layout: "grid" },
    ] as LandingPlan["sections"];
    expect(codes(plan)).toContain("default-plan");
  });

  it("refuses sections that don't fit the structure, and says its order", () => {
    const plan = clone(documentExamplePlan);
    plan.sections = [plan.sections[0], plan.sections[5]] as LandingPlan["sections"];
    const result = checkLandingPlan(plan);
    const fit = result.errors.find((issue) => issue.code === "structure-fit");
    expect(fit?.message).toContain("clauses");
  });

  it("refuses a layout the structure doesn't use, naming the ones it does", () => {
    const plan = clone(editorialExamplePlan);
    (plan.sections[2] as { layout: string }).layout = "cards";
    const issue = checkLandingPlan(plan).errors.find((i) => i.code === "layout-off-structure");
    expect(issue?.path).toBe("sections[2].layout");
    expect(issue?.message).toContain("split or list");
  });

  it("refuses a layout the section doesn't have", () => {
    const plan = clone(editorialExamplePlan);
    (plan.sections[2] as { layout: string }).layout = "carousel";
    expect(codes(plan)).toContain("layout-unknown");
  });

  it("refuses a Scene or Document hero without the product's artwork", () => {
    for (const source of [sceneExamplePlan, documentExamplePlan]) {
      const plan = clone(source);
      delete plan.sections[0]?.artwork;
      expect(codes(plan)).toContain("hero-artwork-missing");
    }
    const editorial = clone(editorialExamplePlan);
    delete editorial.sections[0]?.artwork;
    expect(codes(editorial)).not.toContain("hero-artwork-missing");
  });

  it("refuses one look repeated down the page", () => {
    const plan = clone(documentExamplePlan);
    // After the hero: features split, stats row, comparison both, about stacked,
    // pricing list, cta minimal.
    expect(codes(plan)).not.toContain("repeat-layout");
    (plan.sections[4] as { layout: string }).layout = "split";
    plan.sections[5] = { type: "faq", layout: "split", label: "Terms" };
    plan.sections[3] = { type: "about", layout: "split", label: "Compared" };
    // Now four of the six are two columns.
    const issue = checkLandingPlan(plan).errors.find((i) => i.code === "repeat-layout");
    expect(issue?.message).toContain("4 of the 6");
  });

  it("refuses two neighbours of one type and layout", () => {
    const plan = clone(sceneExamplePlan);
    plan.sections.splice(2, 0, { type: "features", layout: "cards" });
    expect(codes(plan)).toContain("repeat-adjacent");
  });

  it("asks for a custom section's name and a seed in hex", () => {
    const plan = clone(sceneExamplePlan);
    plan.sections.splice(1, 0, { type: "custom" });
    plan.style = { brandSeed: "blue" };
    expect(codes(plan)).toEqual(expect.arrayContaining(["custom-name-missing", "style-seed"]));
  });

  it("warns, without refusing, on thin sections and a default font", () => {
    const plan = clone(sceneExamplePlan);
    const features = plan.sections[1]?.props as { items: unknown[] };
    features.items.splice(1);
    delete plan.style?.fonts;
    delete plan.motion;
    const result = checkLandingPlan(plan);
    expect(result.ok).toBe(true);
    expect(result.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(["thin-section", "style-font"]),
    );
  });

  it("asks for the CTA hover, and refuses one Button doesn't have", () => {
    const plan = clone(sceneExamplePlan);
    delete plan.style?.ctaHover;
    expect(checkLandingPlan(plan).warnings.map((w) => w.code)).toContain("style-cta-hover");
    plan.style = { ...plan.style, ctaHover: "wobble" as never };
    expect(codes(plan)).toContain("style-cta-hover");
  });

  it("formats the result for a terminal", () => {
    expect(formatLandingCheck(checkLandingPlan(sceneExamplePlan))).toMatch(/^Plan passes/m);
    expect(formatLandingCheck(checkLandingPlan({}))).toMatch(/Plan refused/);
  });
});

describe("LandingPage", () => {
  it("draws the Scene stage with the hero's artwork", () => {
    const renderArtwork = vi.fn((name: string) => <div data-testid="art">{name}</div>);
    const { container } = render(
      wrap(<LandingPage plan={sceneExamplePlan} renderArtwork={renderArtwork} />),
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "The hut book, kept for you.",
    );
    expect(screen.getAllByTestId("art").map((node) => node.textContent)).toContain("hut-day");
    expect(container.querySelector('[data-landing-structure="scene"]')).not.toBeNull();
  });

  it("puts the plan's CTA hover on the hero's primary button only", () => {
    const { container } = render(wrap(<LandingPage plan={sceneExamplePlan} />));
    const styled = Array.from(container.querySelectorAll("a, button")).filter((node) =>
      /hover-pulse/.test(node.className),
    );
    expect(styled.length).toBeGreaterThan(0);
    expect(styled.map((node) => node.textContent)).toContain(
      String(sceneExamplePlan.sections[0]?.props?.primaryLabel),
    );
  });

  it("draws Editorial's masthead and page labels", () => {
    render(wrap(<LandingPage plan={editorialExamplePlan} />));
    expect(screen.getByText("VOL. III · NO. 47")).toBeTruthy();
    expect(screen.getByText("HOW IT'S PRINTED")).toBeTruthy();
    expect(screen.getByText("PAGE 3")).toBeTruthy();
  });

  it("numbers Document's clauses", () => {
    render(wrap(<LandingPage plan={documentExamplePlan} renderArtwork={() => <p>report</p>} />));
    expect(screen.getByText("§ 1 · RECEIPTS")).toBeTruthy();
    expect(screen.getByText("§ 6 · SIGNATURES")).toBeTruthy();
    expect(screen.getByText("Every one, matched")).toBeTruthy();
  });

  it("draws custom sections through renderCustom and leaves out unknown ones", () => {
    const plan = clone(sceneExamplePlan);
    plan.sections.splice(1, 0, { type: "custom", name: "trail-log" }, {
      type: "nonsense",
    } as never);
    render(
      wrap(
        <LandingPage
          plan={plan}
          renderCustom={(section) => <p data-testid="custom">{section.name}</p>}
        />,
      ),
    );
    expect(screen.getByTestId("custom").textContent).toBe("trail-log");
  });

  it("draws a malformed plan without throwing", () => {
    expect(() => render(wrap(<LandingPage plan={{} as LandingPlan} />))).not.toThrow();
  });
});

describe("landing presets and motion", () => {
  it("drafts a plan from three words: structure from purpose, effects from world, look from rendering", () => {
    const parsed = parseLandingPreset("interstellar documentation realistic");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const plan = planFromPreset(parsed.words, { product: "Fjell" });
    expect(plan.structure).toBe("editorial");
    // Editorial has no Stage: the effect goes to the Moment.
    expect(plan.motion?.stage).toBeUndefined();
    expect(plan.motion?.moment?.effect).toBe("Nebula");
    expect(plan.motion?.moment?.props?.look).toBe("realistic");
    expect(
      structureForPreset({ world: "paper", purpose: "documentation", rendering: "realistic" }),
    ).toBe("document");
    expect(structureForPreset({ world: "stage", purpose: "launch", rendering: "realistic" })).toBe(
      "cinema",
    );
    const cartoon = planFromPreset({ world: "abstract", purpose: "product", rendering: "cartoon" });
    expect(cartoon.style?.border).toBe("playful");
    const typed = planFromPreset({ world: "stage", purpose: "launch", rendering: "typographic" });
    expect(typed.motion?.stage).toBeUndefined();
    expect(typed.motion?.moment).toBeUndefined();
    expect(typed.motion?.accents).toContain("letter");
  });

  it("refuses an unknown word, naming the ones there are", () => {
    const parsed = parseLandingPreset("lunar,product,realistic");
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.message).toContain("interstellar");
  });

  it("refuses a draft until its copy is written", () => {
    const plan = planFromPreset({ world: "nature", purpose: "product", rendering: "realistic" });
    expect(codes(plan)).toContain("draft-copy");
  });

  it("keeps a page to two canvases, never side by side, and only where the structure has room", () => {
    const editorial = clone(editorialExamplePlan);
    editorial.motion = { stage: { effect: "BlackHole" } };
    expect(codes(editorial)).toContain("effect-off-structure");

    const document = clone(documentExamplePlan);
    document.motion = { moment: { effect: "InkBloom", line: "Signed." } };
    expect(codes(document)).toContain("effect-off-structure");

    const scene = clone(sceneExamplePlan);
    if (scene.motion?.moment) scene.motion.moment.after = "top";
    expect(codes(scene)).toContain("moment-placement");

    const typed = clone(sceneExamplePlan);
    typed.preset = { world: "nature", purpose: "product", rendering: "typographic" };
    expect(codes(typed)).toContain("effect-off-structure");
  });

  it("refuses an effect it doesn't know and a Pro fallback", () => {
    const plan = clone(sceneExamplePlan);
    plan.motion = { stage: { effect: "Fireworks" } };
    expect(codes(plan)).toContain("effect-unknown");
    plan.motion = { stage: { effect: "Aurora", fallback: { effect: "Ocean" } } };
    expect(codes(plan)).toContain("effect-unknown");
  });

  it("refuses motion with too few items to move, or one the structure doesn't use", () => {
    const plan = clone(sceneExamplePlan);
    const features = plan.sections[1]?.props as { items: unknown[] };
    features.items = features.items.slice(0, 2);
    expect(codes(plan)).toContain("motion-thin");
    const pinned = clone(sceneExamplePlan);
    if (pinned.motion) pinned.motion.show = "pinned";
    expect(codes(pinned)).toContain("motion-off-structure");
  });

  it("asks the app for a Pro effect and draws the world's core effect without it", () => {
    const renderEffect = vi.fn(() => <div data-testid="pro">pro</div>);
    render(
      wrap(
        <LandingPage
          plan={sceneExamplePlan}
          renderArtwork={() => null}
          renderEffect={renderEffect}
        />,
      ),
    );
    expect(renderEffect).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Aurora", slot: "stage" }),
    );
    expect(renderEffect).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Ocean", slot: "moment" }),
    );
    expect(screen.getAllByTestId("pro")).toHaveLength(2);
  });

  it("draws the Moment band once, after the hero's neighbour", () => {
    const { container } = render(wrap(<LandingPage plan={sceneExamplePlan} />));
    expect(container.querySelectorAll("[data-landing-moment]")).toHaveLength(1);
    expect(screen.getByText("The weather decides. Fjell tells everyone in time.")).toBeTruthy();
  });

  it("draws Cinema's credits and Tour's steps", () => {
    render(wrap(<LandingPage plan={landingExamplePlans.cinema} />));
    expect(screen.getByText("SCENE 01")).toBeTruthy();
    expect(screen.getByText("STEP 01 / 04")).toBeTruthy();
  });
});
