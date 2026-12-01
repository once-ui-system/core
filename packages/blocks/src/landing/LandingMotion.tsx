import {
  Column,
  Fade,
  Grid,
  Heading,
  Icon,
  type IconName,
  Media,
  Row,
  Scroller,
  Tag,
  Text,
} from "@once-ui-system/core";
import { CountFx, GradientFx, LetterFx, ParticleFx, TiltFx } from "@once-ui-system/fx";
import type { ReactNode } from "react";
import { rows, text } from "../sections/props.js";
import { SectionActions, SectionHeader, SectionIcon } from "../sections/shared.js";
import { isCoreEffect, landingEffects } from "./effects.js";
import styles from "./LandingMotion.module.scss";
import type {
  LandingAccent,
  LandingEffectPlan,
  LandingMomentPlan,
  LandingPlan,
  LandingSectionPlan,
  LandingStagePlan,
} from "./plan.js";
import { landingPresets } from "./presets.js";
import { RevealOnView } from "./RevealOnView.js";
import type { LandingStructure } from "./structures.js";

// The landing kit's motion slots, drawn: Stage (the hero's effect), Proof
// (logos or quotes that move), Show (the product at work: bento, pinned
// scroll, a track), Moment (one full-bleed band) and Accents. Pro effects
// come from the app through `renderEffect`; without them the kit draws the
// world's core effect in the same place, so the page keeps its shape.

/** What the app is asked to draw for a Pro effect. */
export interface LandingEffectRequest {
  /** The effect's name, as the plan wrote it: `BlackHole`, `Aurora`… */
  name: string;
  /** The plan's props for it, `look` included. */
  props: Record<string, unknown>;
  /** Which slot it fills. */
  slot: "stage" | "moment";
}

export type RenderLandingEffect = (request: LandingEffectRequest) => ReactNode;

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const isDev = typeof process !== "undefined" && process.env?.NODE_ENV !== "production";

/** A core effect, filling its frame. */
function CoreEffect({ name, props }: { name: string; props?: Record<string, unknown> }) {
  if (name === "ParticleFx")
    return (
      <ParticleFx
        fill
        position="absolute"
        top="0"
        left="0"
        reducedMotion="auto"
        {...(props as object)}
      />
    );
  return (
    <GradientFx
      fill
      position="absolute"
      top="0"
      left="0"
      reducedMotion="auto"
      {...(props as object)}
    />
  );
}

/**
 * The effect a slot names, drawn: a core effect by the kit, a Pro effect by
 * the app, or, when the app draws nothing for it, the fallback in its place
 * and a note for the owner (in development) of what the preset would use.
 */
export function LandingEffectSlot({
  plan,
  effect,
  slot,
  renderEffect,
}: {
  plan: LandingPlan;
  effect: LandingEffectPlan;
  slot: "stage" | "moment";
  renderEffect?: RenderLandingEffect;
}) {
  const name = str(effect.effect);
  const props = effect.props && typeof effect.props === "object" ? effect.props : {};
  let node: ReactNode = null;
  let missing = false;
  if (isCoreEffect(name)) node = <CoreEffect name={name} props={props} />;
  else {
    node = renderEffect?.({ name, props, slot }) ?? null;
    if (node === null || node === undefined || node === false) {
      missing = true;
      const world = plan.preset?.world ? landingPresets.worlds[plan.preset.world] : undefined;
      const fallback =
        effect.fallback && isCoreEffect(str(effect.fallback.effect))
          ? effect.fallback
          : (world?.fallback ?? { effect: "GradientFx", props: {} });
      node = <CoreEffect name={fallback.effect} props={fallback.props} />;
    }
  }
  return (
    <>
      {node}
      {missing && isDev && landingEffects[name]?.tier === "pro" ? (
        <Row position="absolute" bottom="12" left="12" zIndex={2} pointerEvents="none">
          <Text textVariant="code-default-xs" onBackground="neutral-weak">
            {`${name} (Once UI Pro) goes here; drawn with core's effect until the app renders it.`}
          </Text>
        </Row>
      ) : null}
    </>
  );
}

type StageSize = "display-strong-xl" | "display-strong-l" | "display-strong-m";

/** The headline, scrambled into place when the plan asks for the Letter accent. */
function Headline({
  title,
  accents,
  size,
  center,
}: {
  title: string;
  accents: readonly LandingAccent[];
  size: StageSize;
  center?: boolean;
}) {
  if (!title) return null;
  return (
    <Heading as="h1" textVariant={size} align={center ? "center" : "start"} wrap="balance">
      {accents.includes("letter") ? (
        <LetterFx trigger="instant" speed="fast">
          {title}
        </LetterFx>
      ) : (
        title
      )}
    </Heading>
  );
}

/** The hero's words, shared by every stage. */
function StageWords({
  section,
  accents,
  center,
  size = "display-strong-l",
  plain,
  resolveHref,
}: {
  section: LandingSectionPlan;
  accents: readonly LandingAccent[];
  center?: boolean;
  size?: StageSize;
  /** Headline and buttons only: the description is left to the page below. */
  plain?: boolean;
  resolveHref?: (href: string) => string;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const badge = str(p.badge);
  // The badge takes the eyebrow's place: one small line above the headline.
  const eyebrow = badge ? "" : str(p.eyebrow);
  const description = plain ? "" : str(p.description);
  const badgeHref = str(p.badgeHref);
  return (
    <Column gap="32" horizontal={center ? "center" : "start"} fillWidth>
      <Column gap="20" horizontal={center ? "center" : "start"} fillWidth>
        {badge ? (
          // The news of the moment, in the announce pill with the beam round its edge.
          <Tag
            variant="announce"
            size="l"
            label={badge}
            href={badgeHref ? (resolveHref ? resolveHref(badgeHref) : badgeHref) : undefined}
          />
        ) : null}
        {eyebrow ? (
          <Text textVariant="label-default-s" onBackground="brand-medium">
            {eyebrow}
          </Text>
        ) : null}
        <Headline title={str(p.title)} accents={accents} size={size} center={center} />
        {description ? (
          <Text
            as="p"
            textVariant="body-default-l"
            onBackground="neutral-medium"
            wrap="pretty"
            align={center ? "center" : "start"}
          >
            {description}
          </Text>
        ) : null}
      </Column>
      <SectionActions
        center={center}
        size="l"
        primaryLabel={p.primaryLabel}
        primaryHref={p.primaryHref}
        secondaryLabel={p.secondaryLabel}
        secondaryHref={p.secondaryHref}
        resolveHref={resolveHref}
      />
    </Column>
  );
}

export interface StageProps {
  plan: LandingPlan;
  section: LandingSectionPlan;
  stage: LandingStagePlan;
  structure: LandingStructure;
  accents: readonly LandingAccent[];
  artwork: ReactNode;
  renderEffect?: RenderLandingEffect;
  resolveHref?: (href: string) => string;
}

/**
 * Scene's large stage: the effect off-centre, bleeding off one edge of the
 * frame and fading toward the words on the other side; the artwork along the
 * foot. With `side: "behind"` the effect fills the stage and the words sit
 * centred over it.
 */
export function SceneEffectStage(props: StageProps) {
  const { section, stage, artwork } = props;
  const side = stage.side ?? "right";
  const behind = side === "behind";
  return (
    <Column id={section.id} maxWidth="xl" radius="xl" border background="surface" overflow="hidden">
      <Column
        position="absolute"
        top="0"
        bottom="0"
        className={
          behind ? styles.stageBehind : side === "left" ? styles.stageLeft : styles.stageRight
        }
      >
        <LandingEffectSlot
          plan={props.plan}
          effect={stage}
          slot="stage"
          renderEffect={props.renderEffect}
        />
      </Column>
      <Row
        fillWidth
        zIndex={1}
        horizontal={behind ? "center" : side === "left" ? "end" : "start"}
        paddingTop="104"
        paddingBottom={artwork ? "64" : "104"}
        paddingX="64"
        minHeight={artwork ? undefined : "40rem"}
        vertical="center"
        m={{ paddingX: "40", paddingTop: "80" }}
        s={{ paddingX: "20", paddingTop: "64", paddingBottom: "40" }}
        pointerEvents="none"
      >
        <Column maxWidth={behind ? "40rem" : "34rem"} pointerEvents="all">
          <StageWords
            section={section}
            accents={props.accents}
            center={behind}
            size="display-strong-l"
            resolveHref={props.resolveHref}
          />
        </Column>
      </Row>
      {artwork ? (
        <Column fillWidth zIndex={1} className={styles.stageFoot}>
          {artwork}
        </Column>
      ) : null}
    </Column>
  );
}

/**
 * Cinema's titles: the effect is the whole first screen, edge to edge, the
 * name and the promise at its foot.
 */
export function CinemaStage(props: StageProps) {
  const { section, stage } = props;
  return (
    <Column
      id={section.id}
      fillWidth
      minHeight="100dvh"
      m={{ minHeight: "44rem" }}
      s={{ minHeight: "36rem" }}
      vertical="end"
      overflow="hidden"
    >
      <Column
        position="absolute"
        top="0"
        bottom="0"
        className={
          stage.side === "right"
            ? styles.cinemaRight
            : stage.side === "left"
              ? styles.cinemaLeft
              : styles.cinemaField
        }
      >
        <LandingEffectSlot
          plan={props.plan}
          effect={stage}
          slot="stage"
          renderEffect={props.renderEffect}
        />
      </Column>
      <Fade
        to="top"
        base="page"
        position="absolute"
        bottom="0"
        left="0"
        fillWidth
        height="24rem"
        pointerEvents="none"
      />
      <Column
        fillWidth
        zIndex={1}
        horizontal="center"
        paddingX="24"
        paddingBottom="80"
        s={{ paddingBottom: "48" }}
      >
        <Column maxWidth="l">
          <Column maxWidth="52rem">
            <StageWords
              section={section}
              accents={props.accents}
              size="display-strong-l"
              plain
              resolveHref={props.resolveHref}
            />
          </Column>
        </Column>
      </Column>
    </Column>
  );
}

/**
 * Tour's start: the words beside a tall frame where the effect plays behind
 * the first step's screen.
 */
export function TourStage(props: StageProps) {
  const { section, stage, artwork } = props;
  return (
    <Row
      id={section.id}
      maxWidth="l"
      gap="64"
      vertical="center"
      m={{ direction: "column", gap: "40" }}
    >
      <Column flex={5} paddingY="40" m={{ paddingY: "0" }}>
        <StageWords
          section={section}
          accents={props.accents}
          size="display-strong-l"
          resolveHref={props.resolveHref}
        />
      </Column>
      <Column
        flex={6}
        fillWidth
        radius="xl"
        border
        overflow="hidden"
        minHeight="36rem"
        s={{ minHeight: "28rem" }}
        background="surface"
        center
        padding="40"
        m={{ padding: "24" }}
      >
        <LandingEffectSlot
          plan={props.plan}
          effect={stage}
          slot="stage"
          renderEffect={props.renderEffect}
        />
        {artwork ? (
          <Column zIndex={1} fillWidth>
            {artwork}
          </Column>
        ) : null}
      </Column>
    </Row>
  );
}

/** Document's emblem: a small round effect beside the title, like a seal. */
export function DocumentEmblem(props: Omit<StageProps, "artwork" | "section" | "accents">) {
  return (
    <Row maxWidth={props.structure.width} fillWidth horizontal="end" s={{ hide: true }}>
      <Column
        width="9rem"
        height="9rem"
        radius="full"
        overflow="hidden"
        border="neutral-alpha-medium"
        shadow="l"
      >
        <LandingEffectSlot
          plan={props.plan}
          effect={props.stage}
          slot="stage"
          renderEffect={props.renderEffect}
        />
      </Column>
    </Row>
  );
}

/**
 * The Moment: one full-bleed band between sections, an effect and a single
 * large line. It leaves the page on phones, where a second canvas costs more
 * than it gives.
 */
export function MomentBand({
  plan,
  moment,
  renderEffect,
  reveal,
}: {
  plan: LandingPlan;
  moment: LandingMomentPlan;
  renderEffect?: RenderLandingEffect;
  reveal: boolean;
}) {
  const line = str(moment.line);
  const note = str(moment.note);
  const words = (
    <Column maxWidth="l" gap="20" paddingX="24">
      <Heading as="p" textVariant="display-strong-l" wrap="balance">
        {line}
      </Heading>
      {note ? (
        <Text textVariant="body-default-l" onBackground="neutral-medium">
          {note}
        </Text>
      ) : null}
    </Column>
  );
  return (
    <Column
      as="section"
      aria-label={line}
      fillWidth
      minHeight="40rem"
      horizontal="center"
      vertical="end"
      overflow="hidden"
      s={{ hide: true }}
      data-landing-moment
    >
      <Column position="absolute" top="0" left="0" fill>
        <LandingEffectSlot plan={plan} effect={moment} slot="moment" renderEffect={renderEffect} />
      </Column>
      <Column position="absolute" top="0" left="0" fill className={styles.momentScrim} />
      <Column fillWidth horizontal="center" zIndex={1} paddingBottom="80">
        {reveal ? <RevealOnView>{words}</RevealOnView> : words}
      </Column>
    </Column>
  );
}

// ---------- Proof ----------

/** Rows with a key each, made once, so the lists below never key by position alone. */
function keyed<T extends Record<string, unknown>>(list: T[]): (T & { key: string })[] {
  return list.map((item, index) => ({
    ...item,
    key: `${index}-${text(item.name)}-${text(item.src)}`,
  }));
}

/** Logos or quotes in a slow loop that slows further under the pointer. */
export function ProofMarquee({ section }: { section: LandingSectionPlan }) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = keyed(rows(p.items));
  const quotes = section.type === "testimonials";
  return (
    <Column id={section.id} fillWidth gap="32" horizontal="center">
      <Column maxWidth="l">
        <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      </Column>
      <Scroller
        fillWidth
        auto={{ speed: "slow", hover: "slow", gap: quotes ? "16" : "64" }}
        fadeColor="page"
      >
        {items.map((item) =>
          quotes ? (
            <Column
              key={item.key}
              width="24rem"
              gap="16"
              padding="24"
              radius="l"
              border
              background="surface"
            >
              <Text textVariant="body-default-m" wrap="pretty">
                “{text(item.quote)}”
              </Text>
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                {[text(item.name), text(item.role)].filter(Boolean).join(" · ")}
              </Text>
            </Column>
          ) : text(item.src) ? (
            <Media
              key={item.key}
              src={text(item.src)}
              alt={text(item.name)}
              height="2rem"
              width="8rem"
              objectFit="contain"
              unoptimized
            />
          ) : (
            <Text key={item.key} textVariant="heading-strong-l" onBackground="neutral-weak">
              {text(item.name)}
            </Text>
          ),
        )}
      </Scroller>
    </Column>
  );
}

/** Quotes on a track: the one in front large, the others smaller beside it, dragged or stepped. */
export function ProofCarousel({ section }: { section: LandingSectionPlan }) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = keyed(rows(p.items));
  return (
    <Column id={section.id} fillWidth gap="40" horizontal="center">
      <Column maxWidth="l">
        <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      </Column>
      <Column maxWidth="l">
        <Scroller
          infinite
          markers
          proximity={0.08}
          tile={{ width: "36rem", s: { width: "20rem" } }}
        >
          {items.map((item) => (
            <Column
              key={item.key}
              fillWidth
              gap="24"
              padding="40"
              s={{ padding: "24" }}
              radius="xl"
              border
              background="surface"
            >
              <Heading as="p" textVariant="heading-strong-l" wrap="pretty">
                “{text(item.quote)}”
              </Heading>
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                {[text(item.name), text(item.role)].filter(Boolean).join(" · ")}
              </Text>
            </Column>
          ))}
        </Scroller>
      </Column>
    </Column>
  );
}

// ---------- Show ----------

type ShowItem = {
  key: string;
  icon: string;
  title: string;
  description: string;
  image: string;
  artwork: string;
};

function showItems(section: LandingSectionPlan): ShowItem[] {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const list = rows(p.items ?? p.images);
  return list
    .map((item, index) => ({
      key: `${index}-${text(item.title)}`,
      icon: text(item.icon),
      title: text(item.title) || text(item.caption) || text(item.alt),
      description: text(item.description),
      image: text(item.image) || text(item.src),
      artwork: text(item.artwork),
    }))
    .filter((item) => item.title || item.image || item.artwork);
}

/** An item's picture: its artwork from the app, its image, or its icon large. */
function ShowPicture({
  item,
  renderArtwork,
  section,
}: {
  item: ShowItem;
  section: LandingSectionPlan;
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
}) {
  const art = item.artwork ? renderArtwork?.(item.artwork, section) : null;
  if (art) return <>{art}</>;
  if (item.image)
    return <Media src={item.image} alt={item.title} aspectRatio="16 / 10" radius="l" border />;
  return item.icon ? <SectionIcon name={item.icon} /> : null;
}

/** The cells a bento's tiles cover before the last one is widened. */
function bentoCells(items: ShowItem[]): number {
  let first = true;
  return items.reduce((cells, item) => {
    if (!(item.artwork || item.image)) return cells + 1;
    const size = first ? 4 : 2;
    first = false;
    return cells + size;
  }, 0);
}

/**
 * Bento: the items as tiles of mixed spans, the first one wide and tall, so
 * the grid reads as a composition rather than a row of equals. Tilt leans
 * each tile toward the pointer.
 */
export function ShowBento({
  section,
  accents,
  renderArtwork,
}: {
  section: LandingSectionPlan;
  accents: readonly LandingAccent[];
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = showItems(section);
  const tilt = accents.includes("tilt");
  const reveal = accents.includes("reveal");
  return (
    <Column id={section.id} maxWidth="l" gap="40">
      <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      <Grid columns="3" gap="12" m={{ columns: "2" }} s={{ columns: "1" }} className={styles.bento}>
        {items.map((item, index) => {
          // Tiles with a picture take the large spans; the others stay one
          // cell, so no tile is a big empty box.
          const pictured = !!(item.artwork || item.image);
          const big =
            pictured && items.slice(0, index).filter((i) => i.artwork || i.image).length === 0;
          // The last tile widens when the grid would otherwise end one cell short.
          const fill = index === items.length - 1 && bentoCells(items) % 3 === 2;
          const span = pictured
            ? big
              ? styles.bentoBig
              : styles.bentoWide
            : fill
              ? styles.bentoWide
              : undefined;
          // The page's last tile is the loud one: filled in the brand, the
          // icon large behind the words.
          const bold = !pictured && index === items.length - 1 && items.length >= 4;
          const tile = bold ? (
            <Column
              fill
              gap="12"
              padding="32"
              s={{ padding: "24" }}
              radius="xl"
              solid="brand-strong"
              vertical="end"
              overflow="hidden"
              className={styles.tileBold}
            >
              {item.icon ? (
                <Row position="absolute" top="24" right="24" className={styles.tileBoldIcon}>
                  {/* A stored name, as SectionIcon takes it; an unknown one draws nothing. */}
                  <Icon name={item.icon as IconName} size="xl" onSolid="brand-strong" />
                </Row>
              ) : null}
              <Heading as="h3" textVariant="heading-strong-l" onSolid="brand-strong">
                {item.title}
              </Heading>
              {item.description ? (
                <Text textVariant="body-default-m" onSolid="brand-weak" wrap="pretty">
                  {item.description}
                </Text>
              ) : null}
            </Column>
          ) : (
            <Column
              fill
              gap="16"
              padding="32"
              s={{ padding: "24" }}
              radius="xl"
              border
              background="surface"
              vertical={big ? "start" : "end"}
              overflow="hidden"
              className={styles.tile}
            >
              <Column position="absolute" top="0" left="0" fill className={styles.tileLight} />
              {big ? (
                <>
                  <Column gap="8" zIndex={1} maxWidth="24rem">
                    <Heading as="h3" textVariant="heading-strong-xl">
                      {item.title}
                    </Heading>
                    {item.description ? (
                      <Text textVariant="body-default-m" onBackground="neutral-weak" wrap="pretty">
                        {item.description}
                      </Text>
                    ) : null}
                  </Column>
                  <Column position="absolute" fill top="0" left="0" className={styles.tileGlow} />
                  <Column fillWidth zIndex={1} className={styles.tileScreen}>
                    <Column fillWidth padding="20" radius="l" border background="page" shadow="xl">
                      <ShowPicture item={item} section={section} renderArtwork={renderArtwork} />
                    </Column>
                  </Column>
                </>
              ) : (
                <>
                  <Column fillWidth flex={1} zIndex={1}>
                    {pictured ? (
                      <ShowPicture item={item} section={section} renderArtwork={renderArtwork} />
                    ) : item.icon ? (
                      <Row className={styles.tileHalo}>
                        <SectionIcon name={item.icon} />
                      </Row>
                    ) : null}
                  </Column>
                  <Column gap="8" zIndex={1}>
                    <Heading as="h3" textVariant="heading-strong-m">
                      {item.title}
                    </Heading>
                    {item.description ? (
                      <Text textVariant="body-default-s" onBackground="neutral-weak" wrap="pretty">
                        {item.description}
                      </Text>
                    ) : null}
                  </Column>
                </>
              )}
            </Column>
          );
          const leaning = tilt ? <TiltFx fill>{tile}</TiltFx> : tile;
          return (
            <Column key={item.key} className={span} fill>
              {reveal ? <RevealOnView delay={index * 90}>{leaning}</RevealOnView> : leaning}
            </Column>
          );
        })}
      </Grid>
    </Column>
  );
}

/**
 * Pinned scroll: the steps pass on one side while the picture holds still on
 * the other. On a phone, and with reduced motion, it is a plain list.
 */
export function ShowPinned({
  section,
  renderArtwork,
  stepWord = "Step",
  backdrop,
}: {
  section: LandingSectionPlan;
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
  stepWord?: string;
  /** A slow GradientFx in the brand's colours behind the held picture. */
  backdrop?: boolean;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = showItems(section);
  const pinned = section.artwork ? renderArtwork?.(str(section.artwork), section) : null;
  const total = String(items.length).padStart(2, "0");
  return (
    <Column id={section.id} maxWidth="l" gap="64">
      <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      <Row fillWidth gap="64" m={{ direction: "column", gap: "40" }}>
        <Column flex={1} gap="0">
          {items.map((item, index) => (
            <Column
              key={item.key}
              gap="16"
              paddingY="64"
              minHeight="60vh"
              m={{ minHeight: "0", paddingY: "32" }}
              vertical="center"
              borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
              className={styles.pinnedStep}
            >
              <Text textVariant="code-default-xs" onBackground="brand-medium">
                {`${stepWord.toUpperCase()} ${String(index + 1).padStart(2, "0")} / ${total}`}
              </Text>
              <Heading as="h3" textVariant="display-strong-xs" wrap="balance">
                {item.title}
              </Heading>
              {item.description ? (
                <Text textVariant="body-default-l" onBackground="neutral-weak" wrap="pretty">
                  {item.description}
                </Text>
              ) : null}
              {!pinned && (item.image || item.artwork) ? (
                <Column fillWidth className={styles.pinnedInline}>
                  <ShowPicture item={item} section={section} renderArtwork={renderArtwork} />
                </Column>
              ) : null}
            </Column>
          ))}
        </Column>
        <Column flex={1} m={{ hide: true }}>
          <Column
            position="sticky"
            top="80"
            fillWidth
            minHeight="32rem"
            radius="xl"
            border
            background="surface"
            overflow="hidden"
            center
            padding="32"
            className={styles.pinnedFrame}
          >
            {backdrop ? (
              <GradientFx
                position="absolute"
                top="0"
                left="0"
                fill
                speed="slow"
                grain={0.3}
                blur={0.7}
                colors={[
                  "page-background",
                  "brand-background-strong",
                  "brand-solid-strong",
                  "accent-solid-medium",
                ]}
              />
            ) : null}
            {pinned ??
              (items[0] ? (
                <ShowPicture item={items[0]} section={section} renderArtwork={renderArtwork} />
              ) : null)}
          </Column>
        </Column>
      </Row>
    </Column>
  );
}

/** A track of screens: the one in front full size, its neighbours smaller, dragged or stepped. */
export function ShowTrack({
  section,
  renderArtwork,
}: {
  section: LandingSectionPlan;
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = showItems(section);
  return (
    <Column id={section.id} fillWidth gap="40" horizontal="center">
      <Column maxWidth="l">
        <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      </Column>
      <Column maxWidth="xl">
        <Scroller clip markers proximity={0.1} tile={{ width: "40rem", s: { width: "20rem" } }}>
          {items.map((item) => (
            <Column
              key={item.key}
              fillWidth
              gap="16"
              padding="24"
              radius="xl"
              border
              background="surface"
            >
              <ShowPicture item={item} section={section} renderArtwork={renderArtwork} />
              <Column gap="4">
                <Heading as="h3" textVariant="heading-strong-m">
                  {item.title}
                </Heading>
                {item.description ? (
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {item.description}
                  </Text>
                ) : null}
              </Column>
            </Column>
          ))}
        </Scroller>
      </Column>
    </Column>
  );
}

// ---------- Accents ----------

/** Count: the figures count up as they come into view, the number set large. */
export function CountingStats({ section }: { section: LandingSectionPlan }) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = rows(p.items)
    .map((item, index) => {
      const value = text(item.value);
      const match = value.match(/^([^\d-]*)(-?[\d,.]+)(.*)$/);
      const number = match ? Number((match[2] ?? "").replace(/,/g, "")) : Number.NaN;
      return {
        key: `${index}-${value}`,
        value,
        prefix: match?.[1] ?? "",
        number,
        suffix: match?.[3] ?? "",
        decimals: match?.[2]?.includes(".") ? (match[2].split(".")[1]?.length ?? 0) : 0,
        label: text(item.label),
      };
    })
    .filter((s) => s.value);
  return (
    <Column id={section.id} maxWidth="l" gap="40">
      <SectionHeader eyebrow={p.eyebrow} title={p.title} description={p.description} />
      <Grid
        columns={String(Math.min(4, Math.max(2, items.length))) as "2" | "3" | "4"}
        gap="40"
        s={{ columns: "1" }}
      >
        {items.map((stat) => (
          <Column key={stat.key} gap="8" paddingTop="20" borderTop="neutral-alpha-medium">
            <Heading as="div" textVariant="display-strong-m">
              {Number.isFinite(stat.number) && stat.decimals === 0 ? (
                <Row vertical="end" wrap={false}>
                  {stat.prefix}
                  <CountFx value={stat.number} separator="," duration={1600} effect="wheel" />
                  {stat.suffix ? <span className={styles.statSuffix}>{stat.suffix}</span> : null}
                </Row>
              ) : (
                stat.value
              )}
            </Heading>
            {stat.label ? (
              <Text textVariant="body-default-m" onBackground="neutral-weak">
                {stat.label}
              </Text>
            ) : null}
          </Column>
        ))}
      </Grid>
    </Column>
  );
}

// ---------- Closing ----------

/**
 * The page's last word in the motion structures: a poster, not a box. The
 * headline large and left, the buttons at its foot on the right, a light
 * GradientFx field in the brand's colours rising from the band's foot.
 */
export function ClosingCta({
  section,
  resolveHref,
}: {
  section: LandingSectionPlan;
  resolveHref?: (href: string) => string;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const eyebrow = str(p.eyebrow);
  const description = str(p.description);
  return (
    <Column id={section.id} maxWidth="l">
      <Column
        as="section"
        fillWidth
        radius="xl"
        border
        background="surface"
        overflow="hidden"
        paddingX="64"
        paddingTop="160"
        paddingBottom="64"
        m={{ paddingX: "40", paddingTop: "104" }}
        s={{ paddingX: "24", paddingTop: "80", paddingBottom: "40" }}
        className={styles.closing}
      >
        <Column position="absolute" top="0" left="0" fill className={styles.closingHorizon} />
        <GradientFx
          position="absolute"
          top="0"
          left="0"
          fill
          speed="slow"
          grain={0.25}
          blur={0.8}
          angle={-12}
          colors={[
            "page-background",
            "brand-background-strong",
            "accent-solid-strong",
            "brand-solid-strong",
            "accent-solid-weak",
          ]}
          className={styles.closingField}
        />
        <Row
          fillWidth
          zIndex={1}
          gap="40"
          horizontal="between"
          vertical="end"
          m={{ direction: "column", vertical: "start" }}
        >
          <Column gap="20" maxWidth="40rem">
            {eyebrow ? (
              <Text textVariant="label-default-s" onBackground="brand-medium">
                {eyebrow}
              </Text>
            ) : null}
            <Heading as="h2" textVariant="display-strong-m" wrap="balance">
              {str(p.title)}
            </Heading>
            {description ? (
              <Text textVariant="body-default-l" onBackground="neutral-medium" wrap="pretty">
                {description}
              </Text>
            ) : null}
          </Column>
          <Row className={styles.closingActions}>
            <SectionActions
              size="l"
              primaryLabel={p.primaryLabel}
              primaryHref={p.primaryHref}
              secondaryLabel={p.secondaryLabel}
              secondaryHref={p.secondaryHref}
              resolveHref={resolveHref}
            />
          </Row>
        </Row>
      </Column>
    </Column>
  );
}
