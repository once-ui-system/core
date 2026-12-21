import { LayoutProvider } from "@once-ui-system/core";
import type React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CtaSection,
  GallerySection,
  HeroSection,
  heroLayoutGuide,
  heroLayouts,
  PricingSection,
  Sections,
  sectionComponents,
  sectionSchemas,
  sectionTypes,
} from "../index.js";

const html = (node: React.ReactNode) =>
  renderToStaticMarkup(<LayoutProvider>{node}</LayoutProvider>);

describe("page sections", () => {
  it("has a component for every schema, under the schema's name", () => {
    for (const type of sectionTypes) {
      const Component = sectionComponents[type] as { name?: string };
      expect(Component.name).toBe(sectionSchemas[type].component);
    }
  });

  it("describes itself as plain data", () => {
    expect(JSON.parse(JSON.stringify(sectionSchemas))).toEqual(sectionSchemas);
  });

  it("offers each section's layouts as its layout field, default first", () => {
    for (const type of sectionTypes) {
      const schema = sectionSchemas[type];
      const layout = schema.fields.find((field) => field.key === "layout");
      expect(layout?.options).toEqual(schema.layouts);
    }
  });

  it.each(sectionTypes)("renders %s from its sample in every layout", (type) => {
    const { component, layouts, sample } = sectionSchemas[type];
    for (const layout of layouts) {
      const out = html(<Sections items={[{ type, props: { ...sample, layout } }]} />);
      expect(out, `${component} ${layout}`).toContain("<section");
    }
  });

  it("renders nothing it was not given and survives mistyped props", () => {
    const out = html(
      <HeroSection
        title={42 as unknown as string}
        layout="nope"
        width={["l"] as unknown as string}
      />,
    );
    expect(out).not.toContain("<h1");
    expect(out).not.toContain("Get started");
  });

  it("drops a plan without a name and a button without a link", () => {
    const out = html(
      <PricingSection items={[{ price: "€9" }, { name: "Pro", ctaLabel: "Buy" }]} />,
    );
    expect(out).not.toContain("€9");
    expect(out).toContain("Pro");
    expect(out).not.toContain("Buy");
  });

  it("runs every link through resolveHref", () => {
    const out = html(
      <Sections
        resolveHref={(href) => `/de${href}`}
        items={[
          { type: "hero", props: { title: "Hi", primaryLabel: "Go", primaryHref: "/start" } },
          { type: "pricing", props: { items: [{ name: "A", ctaLabel: "Buy", ctaHref: "/buy" }] } },
        ]}
      />,
    );
    expect(out).toContain('href="/de/start"');
    expect(out).toContain('href="/de/buy"');
  });

  it("guides every hero layout in one sentence", () => {
    for (const layout of heroLayouts) expect(heroLayoutGuide[layout]).toBeTruthy();
    expect(sectionSchemas.hero.layoutGuide).toBe(heroLayoutGuide);
  });

  it("sets the hero headline one size up where the words carry the screen", () => {
    for (const layout of ["fullscreen", "editorial"]) {
      expect(html(<HeroSection layout={layout} title="Hi" />)).toContain("font-xl");
    }
    expect(html(<HeroSection layout="split" title="Hi" />)).not.toContain("font-xl");
  });

  it("runs the editorial hero's buttons through resolveHref", () => {
    const out = html(
      <HeroSection
        layout="editorial"
        title="Hi"
        primaryLabel="Go"
        primaryHref="/start"
        resolveHref={(href) => `/de${href}`}
      />,
    );
    expect(out).toContain('href="/de/start"');
  });

  it("shows only the gallery photos it can draw", () => {
    const items = [
      { image: "/a.jpg", alt: "A" },
      { image: "", alt: "lost" },
      { image: "/b.jpg", caption: "Bee" },
      { image: "/c.jpg" },
      { image: "/d.jpg" },
    ];
    for (const layout of ["grid", "mosaic", "masonry"]) {
      const out = html(<GallerySection layout={layout} items={items} />);
      expect(out.match(/<img/g)?.length, layout).toBe(4);
      expect(out, layout).toContain("Bee");
    }
  });

  it("draws the cover call on its photo, and the banner without one", () => {
    expect(html(<CtaSection layout="cover" title="Come by" image="/band.jpg" />)).toContain("<img");
    expect(html(<CtaSection layout="cover" title="Come by" />)).not.toContain("<img");
  });

  it("hands an unknown type to renderCustom and skips it otherwise", () => {
    const items = [{ type: "menu", props: { title: "Lunch" } }];
    expect(html(<Sections items={items} />)).toBe("");
    expect(
      html(<Sections items={items} renderCustom={(item) => <p>{String(item.props?.title)}</p>} />),
    ).toBe("<p>Lunch</p>");
  });

  it("offers the same backdrop, spacing and alignment on every section", () => {
    for (const type of sectionTypes) {
      const keys = sectionSchemas[type].fields.map((field) => field.key);
      for (const key of ["width", "backdrop", "spacing", "align"])
        expect(keys, type).toContain(key);
    }
  });

  it("frames a section on its backdrop, and reads an unknown one as none", () => {
    const plans = [{ name: "Pro", price: "€49", highlighted: true }];
    for (const backdrop of ["panel", "gradient", "aurora"]) {
      expect(html(<PricingSection items={plans} backdrop={backdrop} />), backdrop).toContain(
        `data-backdrop="${backdrop}"`,
      );
    }
    expect(html(<PricingSection items={plans} backdrop="lava" />)).not.toContain("data-backdrop");
    expect(html(<PricingSection items={plans} backdrop="aurora" />)).toContain('data-theme="dark"');
  });

  it("centres a header on align, and leaves it to the layout on auto", () => {
    expect(html(<PricingSection title="Plans" />)).not.toContain("text-align-center");
    expect(html(<PricingSection title="Plans" align="center" />)).toContain("text-align-center");
    expect(html(<CtaSection title="Come by" align="auto" />)).toBe(
      html(<CtaSection title="Come by" />),
    );
    expect(html(<CtaSection title="Come by" align="start" />)).not.toContain("text-align-center");
  });

  it("drops the call to action's own frame on a backdrop", () => {
    const plain = html(<CtaSection title="Come by" />);
    const onAurora = html(<CtaSection title="Come by" backdrop="aurora" />);
    expect(plain).toContain("brand-background-alpha-weak");
    expect(onAurora).not.toContain("brand-background-alpha-weak");
  });
});
