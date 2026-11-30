import { Column, Row, StyleScope, type StyleScopeConfig, Text } from "@once-ui-system/core";
import type { ReactNode } from "react";
import { HeroSection } from "../sections/HeroSection.js";
import { sectionComponents } from "../sections/Sections.js";
import { type SectionType, sectionSchemas } from "../sections/schema.js";
import type { SectionBaseProps } from "../sections/shared.js";
import styles from "./LandingPage.module.scss";
import {
  customSectionType,
  type LandingPlan,
  type LandingSectionPlan,
  type LandingStructureId,
  type LandingStyle,
  landingStructureIds,
} from "./plan.js";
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
  const config: StyleScopeConfig = {};
  if (theme === "light" || theme === "dark") config.theme = theme;
  if (str(brandSeed)) config.brandSeed = str(brandSeed);
  if (str(accentSeed)) config.accentSeed = str(accentSeed);
  if (str(neutralSeed)) config.neutralSeed = str(neutralSeed);
  if (border) config.border = border;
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

/**
 * A landing page drawn from a `landing.plan.json`: the structure's order,
 * rhythm and frame around the blocks sections, with the product's artwork
 * and custom sections from the app. The plan is read defensively: an
 * unknown structure draws as Scene, an unknown section is left out.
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

  const items = sections.map((section, index) => {
    const key = section.id ?? `${index}-${section.type}`;
    const body = (
      <SectionBody section={section} index={index} structure={structure} props={props} />
    );
    if (index === 0 && section.type === "hero") {
      if (id === "scene") return <SceneStage key={key} section={section} props={props} />;
      return (
        <Column key={key} id={section.id} fillWidth horizontal="center" gap="24">
          {id === "editorial" ? <Masthead items={masthead} width={structure.width} /> : null}
          {body}
        </Column>
      );
    }
    if (id === "editorial")
      return (
        <EditorialFrame key={key} section={section} page={index + 1} width={structure.width}>
          {body}
        </EditorialFrame>
      );
    if (id === "document")
      return (
        <ClauseFrame
          key={key}
          section={section}
          number={index}
          width={structure.width}
          last={index === sections.length - 1}
        >
          {body}
        </ClauseFrame>
      );
    return (
      <Column key={key} id={section.id} fillWidth horizontal="center">
        {body}
      </Column>
    );
  });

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
        paddingX="24"
        paddingTop={id === "scene" ? "16" : "32"}
        paddingBottom="104"
        s={{ gap: structure.gap.phone, paddingX: "16" }}
      >
        {items}
      </Column>
    </StyleScope>
  );
}
