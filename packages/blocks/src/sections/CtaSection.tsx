import { Column, Media, Row, StyleScope } from "@once-ui-system/core";
import { ctaLayouts } from "./layouts.js";
import { choice, text } from "./props.js";
import {
  onBackdrop,
  SectionActions,
  type SectionBaseProps,
  SectionHeader,
  SectionShell,
  sectionWidth,
} from "./shared.js";

export interface CtaSectionProps extends SectionBaseProps {
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  /** The primary button's `hover`. */
  primaryHover?: string;
  /** The `cover` layout's photo; without one it draws the banner. */
  image?: string;
  imageAlt?: string;
}

// The one thing to do next, usually the page's last section. `banner` sets
// it on a band of the brand colour, `split` puts the words and the buttons on
// one line in a frame, `minimal` leaves it unframed and centred, `cover`
// sets the words over a photo that runs the page's width.
export function CtaSection(props: CtaSectionProps) {
  const layout = choice(props.layout, ctaLayouts, "banner");
  const width = sectionWidth(props.width);
  const buttons = {
    primaryLabel: props.primaryLabel,
    primaryHref: props.primaryHref,
    secondaryLabel: props.secondaryLabel,
    secondaryHref: props.secondaryHref,
    resolveHref: props.resolveHref,
    hover: props.primaryHover,
  };
  const framed = !onBackdrop(props);
  const heading = { eyebrow: props.eyebrow, title: props.title, description: props.description };

  if (layout === "split") {
    return (
      <SectionShell width={width} look={props}>
        <Row
          fillWidth
          gap="32"
          padding={framed ? "48" : undefined}
          vertical="center"
          horizontal="between"
          radius={framed ? "xl" : undefined}
          border={framed ? true : undefined}
          background={framed ? "surface" : undefined}
          m={{ direction: "column", vertical: "start", padding: framed ? "32" : undefined }}
          s={framed ? { padding: "24" } : undefined}
        >
          <SectionHeader look={props} {...heading} maxWidth="32rem" />
          <SectionActions {...buttons} size="l" />
        </Row>
      </SectionShell>
    );
  }

  const image = text(props.image);
  if (layout === "cover" && image) {
    // A band of photo across the page, veiled dark under the words. It keeps
    // the dark theme in either site theme: a light veil washed the photo out.
    return (
      <StyleScope config={{ theme: "dark" }} fillWidth>
        <Column
          as="section"
          fillWidth
          minHeight="32rem"
          s={{ minHeight: "24rem" }}
          center
          radius="xl"
          overflow="hidden"
        >
          <Media
            position="absolute"
            top="0"
            left="0"
            fill
            src={image}
            alt={text(props.imageAlt)}
            sizes="100vw"
          />
          <Column position="absolute" top="0" left="0" fill background="page" opacity={70} />
          <Column
            zIndex={1}
            maxWidth="40rem"
            horizontal="center"
            gap="32"
            paddingX="48"
            paddingY="64"
            s={{ paddingX: "24", paddingY: "40" }}
          >
            <SectionHeader look={props} {...heading} center />
            <SectionActions {...buttons} center size="l" />
          </Column>
        </Column>
      </StyleScope>
    );
  }

  if (layout === "minimal") {
    return (
      <SectionShell width={width} look={props} horizontal="center" gap="32">
        <SectionHeader look={props} {...heading} center />
        <SectionActions {...buttons} center size="l" />
      </SectionShell>
    );
  }

  return (
    <SectionShell width={width} look={props}>
      <Column
        fillWidth
        horizontal="center"
        gap="32"
        paddingX={framed ? "48" : undefined}
        paddingY={framed ? "64" : "32"}
        radius={framed ? "xl" : undefined}
        border={framed ? "brand-alpha-medium" : undefined}
        background={framed ? "brand-alpha-weak" : undefined}
        s={framed ? { paddingX: "24", paddingY: "40" } : { paddingY: "16" }}
      >
        <SectionHeader look={props} {...heading} center />
        <SectionActions {...buttons} center size="l" />
      </Column>
    </SectionShell>
  );
}
