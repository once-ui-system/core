import { Column, Row, StyleScope, type StyleScopeConfig, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";
import { HeroSection } from "../sections/HeroSection.js";
import { sectionComponents } from "../sections/Sections.js";
import { type SectionType, sectionSchemas } from "../sections/schema.js";
import type { SectionBaseProps } from "../sections/shared.js";
import { matchLandingSlots } from "./check.js";
import {
  CinemaStage,
  ClosingCta,
  CountingStats,
  DocumentEmblem,
  MomentBand,
  ProofCarousel,
  ProofMarquee,
  type RenderLandingEffect,
  SceneEffectStage,
  ShowBento,
  ShowPinned,
  ShowTrack,
  TourStage,
} from "./LandingMotion.js";
import styles from "./LandingPage.module.scss";
import {
  customSectionType,
  type LandingAccent,
  type LandingPlan,
  type LandingSectionPlan,
  type LandingStructureId,
  type LandingStyle,
  landingStructureIds,
} from "./plan.js";
import { RevealOnView } from "./RevealOnView.js";
import { type LandingStructure, landingStructures } from "./structures.js";

export interface LandingPageProps {
  /** The page's `landing.plan.json`, parsed. Run `checkLandingPlan` on it first. */
  plan: LandingPlan;
  /**
   * Draws the hand-built artwork a section names in `artwork` (the hero's
   * scene, document or proof sheet). Without it the hero shows its picture,
   * or the words alone.
   */
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
  /** Draws a `custom` section by its `name`; return nothing to leave it out. */
  renderCustom?: (section: LandingSectionPlan, index: number) => ReactNode;
  /** Applied to every section's links; see `SectionBaseProps.resolveHref`. */
  resolveHref?: SectionBaseProps["resolveHref"];
  /**
   * Draws a Once UI Pro effect the plan names in its Stage or Moment
   * (`BlackHole`, `Aurora`…) from the app's own copy of it. Return nothing and
   * the kit draws the world's core effect in its place.
   *
   * ```tsx
   * renderEffect={({ name, props }) => name === "BlackHole" && <BlackHole {...props} />}
   * ```
   */
  renderEffect?: RenderLandingEffect;
}

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** The section's name in the frame: its label, or the section type's own. */
function labelOf(section: LandingSectionPlan): string {
  return (
    str(section.label) ||
    sectionSchemas[section.type as SectionType]?.label ||
    str(section.name) ||
    "Section"
  );
}

/** The plan's style as a StyleScope takes it, or nothing when the plan sets none. */
function scopeOf(plan: LandingPlan): { config?: StyleScopeConfig; fonts?: LandingStyle["fonts"] } {
  const style = plan.style;
  if (!style || typeof style !== "object") return {};
  const { fonts, theme, brandSeed, accentSeed, neutralSeed, border } = style;
  const { pageBackground, surfaceBackground } = style;
  const config: StyleScopeConfig = {};
  if (theme === "light" || theme === "dark") config.theme = theme;
  if (str(brandSeed)) config.brandSeed = str(brandSeed);
  if (str(accentSeed)) config.accentSeed = str(accentSeed);
  if (str(neutralSeed)) config.neutralSeed = str(neutralSeed);
  if (border) config.border = border;
  if (str(pageBackground)) config.pageBackground = str(pageBackground);
  if (str(surfaceBackground)) config.surfaceBackground = str(surfaceBackground);
  return { config, fonts: fonts && typeof fonts === "object" ? fonts : undefined };
}

/** One section's body, without the structure's frame. */
function SectionBody({
  section,
  index,
  structure,
  props,
}: {
  section: LandingSectionPlan;
  index: number;
  structure: LandingStructure;
  props: LandingPageProps;
}) {
  if (section.type === customSectionType)
    return <>{props.renderCustom?.(section, index) ?? null}</>;
  const Section = sectionComponents[section.type as SectionType];
  if (!Section) return null;
  const layout = str(section.layout) || structure.layouts[section.type]?.[0];
  const artwork = str(section.artwork);
  const visual = artwork ? props.renderArtwork?.(artwork, section) : undefined;
  return (
    <Section
      width={structure.width}
      resolveHref={props.resolveHref}
      {...(section.props ?? {})}
      layout={layout}
      {...(section.type === "hero" && visual ? { visual } : {})}
    />
  );
}

// ---------- Scene ----------

/**
 * The hero in a wide rounded stage on the surface colour, the artwork along
 * its foot (centred words) or beside them (split): the product at work is the
 * first thing on the page.
 */
function SceneStage({ section, props }: { section: LandingSectionPlan; props: LandingPageProps }) {
  const layout = str(section.layout) === "split" ? "split" : "centered";
  const artwork = str(section.artwork);
  const visual = artwork ? props.renderArtwork?.(artwork, section) : null;
  return (
    <Column id={section.id} maxWidth="xl" radius="xl" border background="surface" overflow="hidden">
      <Column
        fillWidth
        paddingTop="80"
        paddingX="40"
        paddingBottom={layout === "split" || !visual ? "64" : "40"}
        m={{ paddingTop: "48", paddingX: "24" }}
        s={{ paddingTop: "40", paddingX: "20" }}
      >
        <HeroSection
          width="l"
          resolveHref={props.resolveHref}
          {...(section.props ?? {})}
          layout={layout}
          visual={layout === "split" ? visual : undefined}
        />
      </Column>
      {layout === "centered" && visual ? <Column fillWidth>{visual}</Column> : null}
    </Column>
  );
}

// ---------- Editorial ----------

/** The masthead line over the front page: edition, date, a time, between two rules. */
function Masthead({ items, width }: { items: string[]; width: LandingStructure["width"] }) {
  if (!items.length) return null;
  return (
    <Column maxWidth={width} gap="12">
      <Row fillWidth horizontal="between" gap="16" wrap paddingY="8" borderBottom="neutral-strong">
        {items.map((item, index) => (
          // On a phone only the first and last entries keep their place.
          <Row key={item} s={index > 0 && index < items.length - 1 ? { hide: true } : undefined}>
            <Text textVariant="code-default-xs" onBackground="neutral-medium">
              {item.toUpperCase()}
            </Text>
          </Row>
        ))}
      </Row>
    </Column>
  );
}

/** A section opened like a newspaper page: a heavy rule, its label, and the page note. */
function EditorialFrame({
  section,
  page,
  width,
  children,
}: {
  section: LandingSectionPlan;
  page: number;
  width: LandingStructure["width"];
  children: ReactNode;
}) {
  return (
    <Column id={section.id} fillWidth horizontal="center" gap="40">
      <Column maxWidth={width} gap="12">
        <Row fillWidth height={3} solid="neutral-strong" />
        <Row fillWidth horizontal="between" gap="16">
          <Text textVariant="code-default-xs" onBackground="neutral-medium">
            {labelOf(section).toUpperCase()}
          </Text>
          <Text textVariant="code-default-xs" onBackground="neutral-weak">
            {(str(section.note) || `Page ${page}`).toUpperCase()}
          </Text>
        </Row>
      </Column>
      {children}
    </Column>
  );
}

// ---------- Document ----------

/** A section set as a clause: § and its number with the title over a hairline, the note beside it. */
function ClauseFrame({
  section,
  number,
  width,
  last,
  children,
}: {
  section: LandingSectionPlan;
  number: number;
  width: LandingStructure["width"];
  last: boolean;
  children: ReactNode;
}) {
  const head = (
    <Row
      fillWidth
      horizontal="between"
      vertical="center"
      gap="16"
      paddingTop="16"
      borderTop="neutral-alpha-medium"
    >
      <Text textVariant="code-default-xs" onBackground="brand-medium">
        § {number} · {labelOf(section).toUpperCase()}
      </Text>
      {str(section.note) ? (
        <Row s={{ hide: true }}>
          <Text textVariant="heading-default-s" onBackground="neutral-weak">
            {str(section.note)}
          </Text>
        </Row>
      ) : null}
    </Row>
  );
  if (last) {
    // The page closes like the document: the last clause on a sheet, as a
    // signature block.
    return (
      <Column id={section.id} fillWidth horizontal="center">
        <Column
          maxWidth={width}
          gap="40"
          padding="48"
          m={{ padding: "32" }}
          s={{ padding: "20" }}
          radius="l"
          border
          background="surface"
          shadow="l"
        >
          {head}
          {children}
        </Column>
      </Column>
    );
  }
  return (
    <Column id={section.id} fillWidth horizontal="center" gap="40">
      <Column maxWidth={width}>{head}</Column>
      {children}
    </Column>
  );
}

// ---------- Cinema ----------

/** A scene opened like film credits: SCENE and its number over the label, in wide caps on the page's left edge. */
function CinemaFrame({
  section,
  number,
  children,
}: {
  section: LandingSectionPlan;
  number: number;
  children: ReactNode;
}) {
  return (
    <Column id={section.id} fillWidth horizontal="center" gap="48">
      <Column maxWidth="l" gap="12">
        <Text textVariant="code-default-xs" onBackground="brand-medium" className={styles.credits}>
          {`SCENE ${String(number).padStart(2, "0")}`}
        </Text>
        <Text textVariant="label-strong-m" onBackground="neutral-medium" className={styles.credits}>
          {labelOf(section).toUpperCase()}
        </Text>
      </Column>
      {children}
    </Column>
  );
}

/**
 * A placeholder drawn from a `landing.plan.json`: what Stack's starter shows,
 * or a first draft to react to. A finished landing is built by hand from
 * core primitives after the plan, with the kit's parts (`StageHeader`,
 * `CountingStats`, `LineWave`, `ClosingCta`, `MomentBand`, `LandingEffectSlot`)
 * where they fit: stock sections in a fixed frame read as a template.
 *
 * It draws the structure's order,
 * rhythm and frame around the blocks sections, the plan's motion in the
 * structure's five slots, with the product's artwork, custom sections and
 * Pro effects from the app. The plan is read defensively: an unknown
 * structure draws as Scene, an unknown section is left out, an unknown
 * motion is still.
 *
 * ```tsx
 * <LandingPage plan={plan} renderArtwork={(name) => name === "hut-day" && <HutDay />} />
 * ```
 */
export function LandingPage(props: LandingPageProps) {
  const { plan } = props;
  const id: LandingStructureId = (landingStructureIds as readonly string[]).includes(
    str(plan?.structure),
  )
    ? (plan.structure as LandingStructureId)
    : "scene";
  const structure = landingStructures[id];
  const sections = Array.isArray(plan?.sections) ? plan.sections : [];
  const { config, fonts } = scopeOf(plan);
  const masthead = Array.isArray(plan?.masthead) ? plan.masthead.map(str).filter(Boolean) : [];

  // The motion, as far as the structure has room for it.
  const motion = plan?.motion && typeof plan.motion === "object" ? plan.motion : {};
  const accents: LandingAccent[] = Array.isArray(motion.accents) ? motion.accents : [];
  const reveal = accents.includes("reveal");
  const stage =
    structure.motion.stage !== "none" && motion.stage && str(motion.stage.effect)
      ? motion.stage
      : undefined;
  const moment =
    structure.motion.moment !== "no" && motion.moment && str(motion.moment.effect)
      ? motion.moment
      : undefined;
  const types = sections.map((section) => str(section.type));
  const proofAt =
    motion.proof && motion.proof !== "still"
      ? types.findIndex(
          (type, index) =>
            index > 0 &&
            (structure.motion.proof.types as readonly string[]).includes(type) &&
            (type === "testimonials" || type === "logos"),
        )
      : -1;
  const showAt =
    motion.show && motion.show !== "still"
      ? types.findIndex(
          (type, index) =>
            index > 0 && (structure.motion.show.types as readonly string[]).includes(type),
        )
      : -1;
  // The Moment goes after the section the plan names, or before the
  // structure's slot for it.
  let momentAt = -1;
  if (moment) {
    const after = str(moment.after);
    if (after) {
      const index = sections.findIndex((section) => section.id === after);
      if (index >= 0) momentAt = index + 1;
    }
    if (momentAt < 0) {
      const runs = matchLandingSlots(structure.slots, types);
      const run = runs?.find((r) => r.slot.role === structure.motion.momentBefore);
      momentAt = run ? run.from : Math.max(1, sections.length - 1);
    }
    // Never right after the hero: the two canvases would share the screen.
    momentAt = Math.max(2, Math.min(momentAt, sections.length));
  }

  const artworkOf = (section: LandingSectionPlan) => {
    const name = str(section.artwork);
    return name ? (props.renderArtwork?.(name, section) ?? null) : null;
  };

  /** The section's body: its motion when the plan gives it one, else the plain section. */
  const bodyOf = (section: LandingSectionPlan, index: number): ReactNode => {
    // Scene and Tour number their sections in the heads; Cinema's credits do it.
    const number = id === "scene" || id === "tour" ? index : undefined;
    if (index === proofAt)
      return motion.proof === "carousel" && section.type === "testimonials" ? (
        <ProofCarousel section={section} number={number} />
      ) : (
        <ProofMarquee section={section} number={number} />
      );
    if (index === showAt) {
      if (motion.show === "bento")
        return (
          <ShowBento
            section={section}
            number={number}
            accents={accents}
            renderArtwork={props.renderArtwork}
          />
        );
      if (motion.show === "pinned")
        return (
          <ShowPinned
            section={section}
            number={number}
            renderArtwork={props.renderArtwork}
            backdrop={id === "cinema"}
          />
        );
      if (motion.show === "track")
        return <ShowTrack section={section} number={number} renderArtwork={props.renderArtwork} />;
    }
    if (
      section.type === "cta" &&
      index === sections.length - 1 &&
      (id === "scene" || id === "cinema" || id === "tour")
    )
      return (
        <ClosingCta
          section={section}
          resolveHref={props.resolveHref}
          light={plan?.style?.theme === "light"}
          hover={plan?.style?.ctaHover}
        />
      );
    if (section.type === "stats" && accents.includes("count"))
      return <CountingStats section={section} number={number} />;
    return <SectionBody section={section} index={index} structure={structure} props={props} />;
  };

  const stageProps = (section: LandingSectionPlan) =>
    stage
      ? {
          plan,
          section,
          stage,
          structure,
          accents,
          artwork: artworkOf(section),
          renderEffect: props.renderEffect,
          resolveHref: props.resolveHref,
        }
      : null;

  /** The page's width and gutters for everything but the full-bleed parts. */
  const padded = (key: string, node: ReactNode) => (
    <Column key={key} fillWidth horizontal="center" paddingX="24" s={{ paddingX: "16" }}>
      {node}
    </Column>
  );

  const items: ReactNode[] = [];
  sections.forEach((section, index) => {
    const key = section.id ?? `${index}-${section.type}`;
    if (index === momentAt && moment)
      items.push(
        <MomentBand
          key="landing-moment"
          plan={plan}
          moment={moment}
          renderEffect={props.renderEffect}
          reveal={reveal}
        />,
      );
    if (index === 0 && section.type === "hero") {
      const sp = stageProps(section);
      if (id === "scene")
        items.push(
          padded(
            key,
            sp ? <SceneEffectStage {...sp} /> : <SceneStage section={section} props={props} />,
          ),
        );
      else if (id === "cinema" && sp)
        items.push(
          <CinemaStage
            key={key}
            {...sp}
            contents={sections
              .slice(1)
              .filter((s) => s.type !== "cta")
              .map((s) => ({ id: s.id, label: labelOf(s) }))}
          />,
        );
      else if (id === "tour" && sp) items.push(padded(key, <TourStage {...sp} />));
      else
        items.push(
          padded(
            key,
            <Column id={section.id} fillWidth horizontal="center" gap="24">
              {id === "editorial" ? <Masthead items={masthead} width={structure.width} /> : null}
              {id === "document" && sp ? <DocumentEmblem {...sp} /> : null}
              {bodyOf(section, index)}
            </Column>,
          ),
        );
      return;
    }
    let node = bodyOf(section, index);
    if (id === "editorial")
      node = (
        <EditorialFrame section={section} page={index + 1} width={structure.width}>
          {node}
        </EditorialFrame>
      );
    else if (id === "document")
      node = (
        <ClauseFrame
          section={section}
          number={index}
          width={structure.width}
          last={index === sections.length - 1}
        >
          {node}
        </ClauseFrame>
      );
    else if (id === "cinema")
      node = (
        <CinemaFrame section={section} number={index}>
          {node}
        </CinemaFrame>
      );
    else
      node = (
        <Column id={section.id} fillWidth horizontal="center">
          {node}
        </Column>
      );
    items.push(padded(key, reveal ? <RevealOnView>{node}</RevealOnView> : node));
  });
  if (moment && momentAt >= sections.length)
    items.push(
      <MomentBand
        key="landing-moment"
        plan={plan}
        moment={moment}
        renderEffect={props.renderEffect}
        reveal={reveal}
      />,
    );

  return (
    <StyleScope
      config={config}
      fonts={fonts}
      direction="column"
      fillWidth
      background="page"
      className={styles[id]}
      data-landing-structure={id}
    >
      <Column
        fillWidth
        horizontal="center"
        gap={structure.gap.page}
        paddingTop={id === "scene" ? "16" : id === "cinema" && stage ? "0" : "32"}
        paddingBottom="104"
        overflowX="clip"
        className={id === "scene" ? styles.rails : undefined}
        s={{ gap: structure.gap.phone }}
      >
        {items}
      </Column>
    </StyleScope>
  );
}
