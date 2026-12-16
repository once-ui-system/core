import {
  type ButtonHover,
  Column,
  Fade,
  Grid,
  Heading,
  Media,
  Row,
  Scroller,
  SmartLink,
  Tag,
  Text,
} from "@once-ui-system/core";
import { CountFx, GradientFx, LetterFx, ParticleFx, TiltFx } from "@once-ui-system/fx";
import type { ReactNode } from "react";
import { rows, text } from "../sections/props.js";
import { SectionActions, SectionIcon } from "../sections/shared.js";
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
  hover,
}: {
  section: LandingSectionPlan;
  accents: readonly LandingAccent[];
  center?: boolean;
  size?: StageSize;
  /** Headline and buttons only: the description is left to the page below. */
  plain?: boolean;
  resolveHref?: (href: string) => string;
  /** The primary button's hover, from the plan's `style.ctaHover`. */
  hover?: ButtonHover;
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
        hover={hover}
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
  // A split hero holds its artwork (a card, a board) on the effect's side,
  // over the effect; otherwise the artwork runs along the stage's foot.
  const split = section.layout === "split" && !!artwork && !behind;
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
        horizontal={split ? "between" : behind ? "center" : side === "left" ? "end" : "start"}
        direction={split && side === "left" ? "row-reverse" : "row"}
        gap="64"
        paddingTop="104"
        paddingBottom={artwork && !split ? "64" : "104"}
        paddingX="64"
        minHeight={artwork && !split ? undefined : "40rem"}
        vertical="center"
        m={{ paddingX: "40", paddingTop: "80", direction: "column", gap: "48" }}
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
            hover={props.plan.style?.ctaHover}
          />
        </Column>
        {split ? (
          <Column flex={1} maxWidth="30rem" fillWidth pointerEvents="all" horizontal="center">
            {artwork}
          </Column>
        ) : null}
      </Row>
      {artwork && !split ? (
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
export function CinemaStage(props: StageProps & { contents?: CinemaContentsItem[] }) {
  const { section, stage } = props;
  if (stage.side !== "right" && stage.side !== "left") return <CinemaTitleCard {...props} />;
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
              hover={props.plan.style?.ctaHover}
            />
          </Column>
        </Column>
      </Column>
    </Column>
  );
}

export interface CinemaContentsItem {
  id?: string;
  label: string;
}

/** A headline set in two lines that step across, the way a title card sets them. */
function stagger(title: string): [string, string] {
  const at = Math.max(title.indexOf(", "), title.indexOf(". "), title.indexOf(": "));
  if (at > 0) return [title.slice(0, at + 1), title.slice(at + 2)];
  const words = title.split(" ");
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}

/**
 * Cinema's title card, when the effect is behind: the date in spaced capitals,
 * the headline in two stepped lines at the top of the frame, the effect's
 * horizon under it and the page's scenes listed as a contents page with
 * dotted leaders, the way a film's opening titles read.
 */
function CinemaTitleCard(props: StageProps & { contents?: CinemaContentsItem[] }) {
  const { section, stage } = props;
  const p = (section.props ?? {}) as Record<string, unknown>;
  const eyebrow = str(p.eyebrow);
  const [first, second] = stagger(str(p.title));
  const contents = props.contents ?? [];
  return (
    <Column
      id={section.id}
      fillWidth
      minHeight="100dvh"
      m={{ minHeight: "48rem" }}
      s={{ minHeight: "40rem", paddingTop: "104" }}
      horizontal="center"
      overflow="hidden"
      paddingTop="160"
      paddingBottom="64"
      paddingX="24"
    >
      <Column position="absolute" top="0" left="0" fill className={styles.cinemaField}>
        <LandingEffectSlot
          plan={props.plan}
          effect={stage}
          slot="stage"
          renderEffect={props.renderEffect}
        />
      </Column>
      <Column zIndex={1} horizontal="center" gap="32" fillWidth>
        {eyebrow ? (
          <Text textVariant="label-strong-s" className={styles.spaced}>
            {eyebrow.toUpperCase()}
          </Text>
        ) : null}
        <Heading as="h1" textVariant="display-strong-l" className={styles.titleCard}>
          <span className={styles.titleLineOne}>{first}</span>
          <span className={styles.titleLineTwo}>{second}</span>
        </Heading>
      </Column>
      <Column flex={1} minHeight="16rem" s={{ minHeight: "10rem" }} />
      <Column zIndex={1} gap="40" horizontal="center" fillWidth>
        {contents.length ? (
          <Column as="nav" aria-label="Contents" gap="8" fillWidth maxWidth="26rem">
            {contents.map((item, index) => (
              <Row key={`${item.id ?? ""}-${item.label}`} gap="8" vertical="end" fillWidth>
                <Text textVariant="code-default-s" onBackground="neutral-medium">
                  {`[${index + 1}]`}
                </Text>
                <Row flex={1} className={styles.leader} />
                <SmartLink href={item.id ? `#${item.id}` : undefined}>
                  <Text textVariant="body-default-m">{item.label}</Text>
                </SmartLink>
              </Row>
            ))}
          </Column>
        ) : null}
        <SectionActions
          center
          size="l"
          hover={props.plan.style?.ctaHover}
          primaryLabel={p.primaryLabel}
          primaryHref={p.primaryHref}
          secondaryLabel={p.secondaryLabel}
          secondaryHref={p.secondaryHref}
          resolveHref={props.resolveHref}
        />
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
          hover={props.plan.style?.ctaHover}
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
        <Column position="absolute" top="0" left="0" fill>
          <LandingEffectSlot
            plan={props.plan}
            effect={stage}
            slot="stage"
            renderEffect={props.renderEffect}
          />
        </Column>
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

// ---------- Section heads ----------

/**
 * A section's head in the motion structures: a mono eyebrow behind a marker
 * and, when the page numbers its sections, the number large and faint
 * beside the words; the title and description read as one paragraph, the
 * title strong and the rest quiet.
 */
export function StageHeader({
  eyebrow,
  title,
  description,
  number,
}: {
  eyebrow?: unknown;
  title?: unknown;
  description?: unknown;
  number?: number;
}) {
  const e = str(eyebrow);
  const t = str(title);
  const d = str(description);
  if (!e && !t && !d) return null;
  const lead = (
    <Heading as="h2" textVariant="display-default-s" wrap="balance">
      {t}
      {d ? (
        <Text as="span" onBackground="neutral-weak">
          {t ? " " : ""}
          {d}
        </Text>
      ) : null}
    </Heading>
  );
  if (number === undefined && !e) return <Column maxWidth="48rem">{lead}</Column>;
  return (
    <Row fillWidth gap="40" m={{ direction: "column", gap: "16" }}>
      <Column gap="8" minWidth="14rem" m={{ minWidth: "0" }}>
        {e ? (
          <Row gap="8" vertical="center">
            <Text textVariant="code-default-xs" onBackground="brand-medium" aria-hidden="true">
              ▶
            </Text>
            <Text textVariant="code-default-xs" onBackground="neutral-medium">
              {e.toUpperCase()}
            </Text>
          </Row>
        ) : null}
        {number !== undefined ? (
          <Text aria-hidden="true" className={styles.ghostIndex}>
            {String(number).padStart(2, "0")}
          </Text>
        ) : null}
      </Column>
      <Column flex={1} maxWidth="48rem">
        {lead}
      </Column>
    </Row>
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
export function ProofMarquee({
  section,
  number,
}: {
  section: LandingSectionPlan;
  number?: number;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = keyed(rows(p.items));
  const quotes = section.type === "testimonials";
  return (
    <Column id={section.id} fillWidth gap="32" horizontal="center">
      <Column maxWidth="l">
        <StageHeader
          eyebrow={p.eyebrow}
          title={p.title}
          description={p.description}
          number={number}
        />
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
export function ProofCarousel({
  section,
  number,
}: {
  section: LandingSectionPlan;
  number?: number;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = keyed(rows(p.items));
  return (
    <Column id={section.id} fillWidth gap="40" horizontal="center">
      <Column maxWidth="l">
        <StageHeader
          eyebrow={p.eyebrow}
          title={p.title}
          description={p.description}
          number={number}
        />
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

/** The cells a bento's tiles cover: the first picture four, the second two, the rest one. */
function bentoCells(items: ShowItem[]): number {
  let pictures = 0;
  return items.reduce((cells, item) => {
    if (!(item.artwork || item.image)) return cells + 1;
    pictures += 1;
    return cells + (pictures === 1 ? 4 : pictures === 2 ? 2 : 1);
  }, 0);
}

/**
 * Bento: the items as scenes, not boxes. The first picture takes a tall,
 * wide tile, its screen tipped back and running off the edge over a field of
 * the brand's colours; the second stands tall beside it; the rest are small
 * tiles with a lit corner. Tilt leans each tile toward the pointer, Reveal
 * brings them in one after another.
 */
export function ShowBento({
  section,
  number,
  accents,
  renderArtwork,
}: {
  section: LandingSectionPlan;
  /** The section's place on the page, shown as a large ghost index. */
  number?: number;
  accents: readonly LandingAccent[];
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = showItems(section);
  const tilt = accents.includes("tilt");
  const reveal = accents.includes("reveal");
  let pictures = 0;
  return (
    <Column id={section.id} maxWidth="l" gap="48">
      <StageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        description={p.description}
        number={number}
      />
      <Grid columns="3" gap="16" m={{ columns: "2" }} s={{ columns: "1" }} className={styles.bento}>
        {items.map((item, index) => {
          const pictured = !!(item.artwork || item.image);
          if (pictured) pictures += 1;
          const big = pictured && pictures === 1;
          const tall = pictured && pictures === 2;
          // The last tile widens when the grid would otherwise end one cell short.
          const fill = index === items.length - 1 && bentoCells(items) % 3 === 2;
          const span = big
            ? styles.bentoBig
            : tall
              ? styles.bentoTall
              : fill
                ? styles.bentoWide
                : undefined;
          const words = (
            <Column gap="8" zIndex={1} maxWidth={big ? "26rem" : undefined}>
              <Heading as="h3" textVariant={big ? "heading-strong-xl" : "heading-strong-l"}>
                {item.title}
              </Heading>
              {item.description ? (
                <Text
                  textVariant={big ? "body-default-l" : "body-default-m"}
                  onBackground="neutral-weak"
                  wrap="pretty"
                >
                  {item.description}
                </Text>
              ) : null}
            </Column>
          );
          const picture = (
            <ShowPicture item={item} section={section} renderArtwork={renderArtwork} />
          );
          const tile = (
            <Column
              fill
              gap="24"
              padding="32"
              s={{ padding: "24" }}
              radius="xl"
              border
              background="surface"
              overflow="hidden"
              vertical={pictured ? "start" : "end"}
              emphasis={big ? "glow" : undefined}
              className={styles.tile}
            >
              {pictured ? (
                <Column
                  position="absolute"
                  top="0"
                  left="0"
                  fill
                  className={index % 2 ? styles.tileFieldWarm : styles.tileField}
                />
              ) : (
                <Column position="absolute" top="0" left="0" fill className={styles.tileDots} />
              )}
              {words}
              {big ? (
                <Column fillWidth zIndex={1} className={styles.tileScreen}>
                  <Column fillWidth padding="20" radius="l" border background="page" shadow="xl">
                    {picture}
                  </Column>
                </Column>
              ) : tall ? (
                <Column fillWidth flex={1} zIndex={1} vertical="end">
                  <Column fillWidth padding="20" radius="l" border background="page" shadow="xl">
                    {picture}
                  </Column>
                </Column>
              ) : pictured ? (
                <Column fillWidth zIndex={1}>
                  {picture}
                </Column>
              ) : item.icon ? (
                <Row position="absolute" top="32" left="32" className={styles.tileHalo}>
                  <SectionIcon name={item.icon} />
                </Row>
              ) : null}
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
  number,
  renderArtwork,
  stepWord = "Step",
  backdrop,
}: {
  section: LandingSectionPlan;
  number?: number;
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
      <StageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        description={p.description}
        number={number}
      />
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
  number,
  renderArtwork,
}: {
  section: LandingSectionPlan;
  number?: number;
  renderArtwork?: (name: string, section: LandingSectionPlan) => ReactNode;
}) {
  const p = (section.props ?? {}) as Record<string, unknown>;
  const items = showItems(section);
  return (
    <Column id={section.id} fillWidth gap="40" horizontal="center">
      <Column maxWidth="l">
        <StageHeader
          eyebrow={p.eyebrow}
          title={p.title}
          description={p.description}
          number={number}
        />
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
export function CountingStats({
  section,
  number,
}: {
  section: LandingSectionPlan;
  number?: number;
}) {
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
      <StageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        description={p.description}
        number={number}
      />
      <Column fillWidth minHeight="22rem" s={{ minHeight: "0" }} vertical="end">
        <Column position="absolute" top="0" left="0" fill s={{ hide: true }}>
          <LineWave />
        </Column>
        <Grid
          columns={String(Math.min(4, Math.max(2, items.length))) as "2" | "3" | "4"}
          gap="40"
          s={{ columns: "1" }}
          zIndex={1}
        >
          {items.map((stat) => (
            <Column key={stat.key} gap="12">
              <Heading as="div" textVariant="display-strong-l" className={styles.statFigure}>
                {Number.isFinite(stat.number) && stat.decimals === 0 ? (
                  <Row vertical="end" wrap={false}>
                    {stat.prefix}
                    {/* Simple counting: the gradient fill clips to plain text, not to wheels. */}
                    <CountFx value={stat.number} separator="," duration={1600} />
                    {stat.suffix ? <span className={styles.statSuffix}>{stat.suffix}</span> : null}
                  </Row>
                ) : (
                  stat.value
                )}
              </Heading>
              {stat.label ? (
                <Text textVariant="body-default-l" onBackground="neutral-strong">
                  {stat.label}
                </Text>
              ) : null}
            </Column>
          ))}
        </Grid>
      </Column>
    </Column>
  );
}

/**
 * Two bundles of fine lines that cross and part, one in the brand colour and
 * one in the accent, drifting slowly: the figures stand on them.
 */
export function LineWave() {
  const lines = 36;
  const strand = (from: number, to: number, lift: number) =>
    Array.from({ length: lines }, (_, i) => {
      const t = i / (lines - 1);
      const y0 = from + t * 40;
      const y1 = to - lift * t;
      return `M0 ${y0} C 300 ${y0 - 30 + t * 50}, 520 ${240 - t * 30}, 760 ${220 + t * 20} S 1100 ${y1}, 1200 ${y1 - 10}`;
    });
  return (
    <svg
      viewBox="0 0 1200 420"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      aria-hidden="true"
      className={styles.lineWave}
    >
      <defs>
        <linearGradient id="landing-wave-a" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--accent-alpha)" stopOpacity="0" />
          <stop offset="0.35" stopColor="var(--accent-alpha)" />
          <stop offset="1" stopColor="var(--brand-alpha)" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="landing-wave-b" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--brand-alpha)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--brand-alpha)" />
          <stop offset="1" stopColor="var(--brand-alpha)" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g className={styles.lineWaveA} fill="none" stroke="url(#landing-wave-a)" strokeWidth="1">
        {strand(250, 300, 40).map((d) => (
          <path key={d} d={d} opacity={0.55} />
        ))}
      </g>
      <g className={styles.lineWaveB} fill="none" stroke="url(#landing-wave-b)" strokeWidth="1">
        {strand(330, 120, -120).map((d) => (
          <path key={d} d={d} opacity={0.5} />
        ))}
      </g>
    </svg>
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
  light,
  hover,
}: {
  section: LandingSectionPlan;
  resolveHref?: (href: string) => string;
  /** The page is light: the field keeps to the brand's pale tones, never its dark solids. */
  light?: boolean;
  /** The primary button's hover (`pixel`, `pulse`, `shine`…), as the plan's `style.ctaHover`. */
  hover?: ButtonHover;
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
        emphasis="aura"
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
          colors={
            light
              ? [
                  "page-background",
                  "brand-background-medium",
                  "accent-background-strong",
                  "brand-background-strong",
                  "accent-background-medium",
                ]
              : [
                  "page-background",
                  "brand-background-strong",
                  "--accent-alpha",
                  "--brand-alpha",
                  "accent-background-strong",
                ]
          }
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
              hover={hover}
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
