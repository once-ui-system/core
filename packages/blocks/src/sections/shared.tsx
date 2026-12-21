import {
  Button,
  type ButtonHover,
  Column,
  Heading,
  Icon,
  type IconName,
  Row,
  StyleScope,
  Text,
} from "@once-ui-system/core";
import { GradientFx } from "@once-ui-system/fx";
import type { ComponentProps, ReactNode } from "react";
import {
  SECTION_ALIGNS,
  SECTION_BACKDROPS,
  SECTION_SPACINGS,
  SECTION_WIDTHS,
  type SectionWidth,
} from "./layouts.js";
import { action, choice, PRIMARY_HOVERS, text } from "./props.js";

// The pieces every page section is built from, so the rhythm (the
// eyebrow-headline-lead stack, the pair of buttons, the icon tile) is the
// same across sections and a page assembled from them reads as one design.

/** The props every section takes besides its own. */
export interface SectionBaseProps {
  /** One of the section's layouts (`heroLayouts`, `featuresLayouts`, …); unknown values use the first. */
  layout?: string;
  /** How wide the content runs: `"s"`, `"m"` or `"l"` (default). The band itself spans the page. */
  width?: string;
  /**
   * What the band sits on: `"none"` (default, the page), `"panel"` (a framed
   * surface), `"gradient"` (a slow GradientFx in the theme's brand colours) or
   * `"aurora"` (GradientFx's dark aurora with light beams; the section reads in
   * the dark theme on it). One or two per page: the pricing, the closing CTA.
   */
  backdrop?: string;
  /** The room between the header and the content, and inside a backdrop: `"s"`, `"m"` (default) or `"l"`. */
  spacing?: string;
  /** Centres the eyebrow, headline and lead (`"center"`) or keeps them at the start (`"start"`); `"auto"` (default) leaves it to the layout. */
  align?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  /**
   * Rewrites every link the section renders, for a site that lives under a
   * base path or a language prefix: `(href) => \`/de${href}\``.
   */
  resolveHref?: (href: string) => string;
}

/** The section's content width, read defensively from its `width` prop. */
export const sectionWidth = (value: unknown): SectionWidth => choice(value, SECTION_WIDTHS, "l");

const GAPS = { s: "24", l: "64" } as const;
const INSET = { s: "32", m: "48", l: "80" } as const;
const PHONE_INSET = { s: "20", m: "24", l: "32" } as const;

/**
 * The outer band: full width, with a content column capped at the section's
 * width. Without a backdrop it adds no outer padding: the page sets the
 * gutter and the room between sections. With one, the backdrop is a rounded
 * frame the width of the content, and the content sits inset in it.
 */
export function SectionShell({
  width,
  look,
  children,
  gap = "40",
  ...content
}: {
  width: SectionWidth;
  /** The section's own props, for `backdrop` and `spacing`. */
  look?: SectionBaseProps;
  children: ReactNode;
  gap?: ComponentProps<typeof Column>["gap"];
} & Omit<ComponentProps<typeof Column>, "children" | "maxWidth" | "gap">) {
  const backdrop = choice(look?.backdrop, SECTION_BACKDROPS, "none");
  const spacing = choice(look?.spacing, SECTION_SPACINGS, "m");
  const inner = (
    <Column
      fillWidth
      maxWidth={backdrop === "none" ? width : undefined}
      gap={spacing === "m" ? gap : GAPS[spacing]}
      padding={backdrop === "none" ? undefined : INSET[spacing]}
      s={backdrop === "none" ? undefined : { padding: PHONE_INSET[spacing] }}
      {...content}
    >
      {children}
    </Column>
  );
  if (backdrop === "none") {
    return (
      <Column as="section" fillWidth horizontal="center">
        {inner}
      </Column>
    );
  }
  const frame = {
    fillWidth: true,
    maxWidth: width,
    radius: "xl",
    overflow: "hidden",
  } as const;
  return (
    <Column as="section" fillWidth horizontal="center" data-backdrop={backdrop}>
      {backdrop === "panel" && (
        <Column {...frame} background="surface" border="neutral-alpha-weak">
          {inner}
        </Column>
      )}
      {backdrop === "gradient" && (
        <GradientFx
          {...frame}
          direction="column"
          border="neutral-alpha-weak"
          colors={[
            "page-background",
            "page-background",
            "brand-background-strong",
            "accent-background-strong",
          ]}
          beams={0.4}
          blur={0.85}
          grain={0.15}
          speed="slow"
        >
          {inner}
        </GradientFx>
      )}
      {backdrop === "aurora" && (
        <StyleScope config={{ theme: "dark" }} {...frame}>
          <GradientFx
            fillWidth
            direction="column"
            preset="aurora"
            speed="slow"
            border="neutral-alpha-weak"
            radius="xl"
          >
            {inner}
          </GradientFx>
        </StyleScope>
      )}
    </Column>
  );
}

/**
 * Whether the section sits on a backdrop. A layout that frames its own
 * content (the CTA's banner, a split row) drops that frame then: the
 * backdrop is the frame.
 */
export const onBackdrop = (look: SectionBaseProps | undefined): boolean =>
  choice(look?.backdrop, SECTION_BACKDROPS, "none") !== "none";

/** Whether the section asked for a centred header; `fallback` is the layout's own choice. */
export const sectionCentered = (look: SectionBaseProps | undefined, fallback = false): boolean => {
  const align = choice(look?.align, SECTION_ALIGNS, "auto");
  return align === "auto" ? fallback : align === "center";
};

/**
 * Eyebrow, headline and lead. The hero's headline is the page's `h1` in
 * display size; every other section's is an `h2`.
 */
export function SectionHeader({
  look,
  eyebrow,
  title,
  description,
  center: layoutCenter = false,
  hero = false,
  display = false,
  maxWidth = "40rem",
}: {
  /** The section's own props: an `align` there overrides the layout's choice. */
  look?: SectionBaseProps;
  eyebrow?: unknown;
  title?: unknown;
  description?: unknown;
  center?: boolean;
  hero?: boolean;
  /** The hero's headline one size up, for the layouts where the words carry the screen. */
  display?: boolean;
  maxWidth?: ComponentProps<typeof Column>["maxWidth"];
}) {
  const center = sectionCentered(look, layoutCenter);
  const e = text(eyebrow);
  const t = text(title);
  const d = text(description);
  if (!e && !t && !d) return null;
  return (
    <Column
      gap={hero ? "20" : "12"}
      maxWidth={maxWidth}
      horizontal={center ? "center" : "start"}
      align={center ? "center" : "start"}
    >
      {e && (
        <Text textVariant="label-default-s" onBackground="brand-medium">
          {e}
        </Text>
      )}
      {t && (
        <Heading
          as={hero ? "h1" : "h2"}
          textVariant={
            hero ? (display ? "display-strong-xl" : "display-strong-l") : "display-strong-xs"
          }
        >
          {t}
        </Heading>
      )}
      {d && (
        <Text as="p" textVariant="body-default-l" onBackground="neutral-weak" wrap="pretty">
          {d}
        </Text>
      )}
    </Column>
  );
}

/** A primary and a secondary button; either is left out unless it has both a label and a link. */
export function SectionActions({
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  resolveHref,
  center = false,
  size = "m",
  hover,
}: {
  primaryLabel?: unknown;
  primaryHref?: unknown;
  secondaryLabel?: unknown;
  secondaryHref?: unknown;
  resolveHref?: (href: string) => string;
  center?: boolean;
  size?: "m" | "l";
  /**
   * A hover effect on the primary button only (`pixel`, `pulse`, `shine`…).
   * For the page's prominent calls to action: the hero and the closing CTA.
   * Stored content may hold any string; one that is not a hover draws none.
   */
  hover?: ButtonHover | (string & {});
}) {
  const primaryHover = (PRIMARY_HOVERS as readonly string[]).includes(hover ?? "")
    ? (hover as ButtonHover)
    : undefined;
  const primary = action(primaryLabel, primaryHref, resolveHref);
  const secondary = action(secondaryLabel, secondaryHref, resolveHref);
  if (!primary && !secondary) return null;
  return (
    <Row gap="12" wrap horizontal={center ? "center" : "start"}>
      {primary && (
        <Button href={primary.href} size={size} arrowIcon hover={primaryHover}>
          {primary.label}
        </Button>
      )}
      {secondary && (
        <Button href={secondary.href} size={size} variant="secondary">
          {secondary.label}
        </Button>
      )}
    </Row>
  );
}

/**
 * An icon in a soft brand tile, the same in every section that has one. The
 * name comes from stored content, so it is any string; an unknown one draws
 * nothing, as Icon does.
 */
export function SectionIcon({ name }: { name: string }) {
  return (
    <Row
      center
      width="40"
      height="40"
      radius="m"
      background="brand-alpha-weak"
      border="brand-alpha-medium"
    >
      <Icon name={name as IconName} size="s" onBackground="brand-medium" />
    </Row>
  );
}
