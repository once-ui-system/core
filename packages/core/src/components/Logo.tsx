"use client";

import type React from "react";
import { useContext, useEffect } from "react";
import { useAdapters } from "../contexts/AdapterProvider.js";
import { useToast } from "../contexts/ToastProvider.js";
import type { IconName } from "../icons.js";
import type { LeafProps } from "../interfaces.js";
import { SidebarRailContext } from "../internal/sidebarRail.js";
import type { SpacingToken, Tone, TShirtSizes } from "../types.js";
import classNames from "../utils/cx.js";
import { leafLayout, takeLeafProps } from "../utils/leafLayout.js";
import { sanitizeHref } from "../utils/safe-html.js";
import { Column } from "./Column.js";
import { Dropdown } from "./Dropdown.js";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import { Line } from "./Line.js";
import { Option } from "./Option.js";
import { VisuallyHidden } from "./VisuallyHidden.js";

const sizeMap: Record<string, SpacingToken> = {
  xs: "20",
  s: "24",
  m: "32",
  l: "40",
  xl: "48",
};

/**
 * A single asset, or one per theme.
 *
 * Passing `{ light, dark }` renders both and lets CSS pick, so one `<Logo>`
 * covers both themes. Before this you had to render the component twice —
 * once with `light`, once with `dark` — which meant eight elements for four
 * client logos in a row, and two places to keep in sync for every change.
 */
type LogoSource = string | { light: string; dark: string };

/**
 * The marks a boolean `monogram` draws from, on a 24-unit grid. Solid shapes
 * that read at favicon size: a bare first letter before the name reads as a
 * typo ("AAcme"), a shape reads as a mark. Every one stays inside 2–22, so
 * they share one optical size.
 */
const monogramShapes = [
  // orbit: a disc with an off-centre hole
  "M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20Zm2.5 4.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9Z",
  // drop: a disc with one square corner
  "M2 2H12A10 10 0 1 1 2 12Z",
  // clover: four overlapping lobes
  "M12 2a5 5 0 0 1 5 5a5 5 0 0 1 0 10a5 5 0 0 1-10 0a5 5 0 0 1 0-10a5 5 0 0 1 5-5Z",
  // halves: a disc split down the middle
  "M11 2v20A10 10 0 0 1 11 2ZM13 2a10 10 0 0 1 0 20Z",
  // arch
  "M2 22V12a10 10 0 0 1 20 0v10h-6V12a4 4 0 0 0-8 0v10Z",
];

/**
 * Which shape a name gets: a hash of the name, so one product always draws
 * the same mark and two products in the same family rarely share one.
 */
const monogramShape = (text: string | undefined) => {
  let hash = 0;
  for (const char of (text ?? "").trim().toLowerCase()) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return monogramShapes[hash % monogramShapes.length];
};

interface LogoProps
  extends LeafProps,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LeafProps> {
  size?: TShirtSizes;
  icon?: LogoSource;
  wordmark?: LogoSource;
  /**
   * A text wordmark, for a brand with no wordmark file: the name set in the
   * heading font at the logo's height, after the icon if there is one.
   * `wordmark` stays an image source.
   */
  text?: string;
  /**
   * A built-in mark for a brand with no designed icon yet, favicon style: a
   * bare solid shape at the icon's height, in the strongest neutral text
   * colour (black in light mode, white in dark), with no tile behind it.
   * `true` picks one of a few geometric shapes from a hash of `text`, so a
   * name always gets the same mark. A string draws those characters instead,
   * as a heavy glyph in the heading font (one or two read best). Brand colour
   * and solid settings play no part. `icon` wins: with an icon set,
   * `monogram` is ignored. Beside `text` the mark is decorative
   * (`aria-hidden`), since the text names the logo.
   *
   * @example <Logo text="Acme" monogram href="/" />
   */
  monogram?: boolean | string;
  /**
   * A symbol from the icon set as the mark, in the monogram's place: a paw
   * for a vet app, a bolt for an energy one. Says more about the product
   * than a letter, and on a `tone` tile reads as an app icon. `icon` still
   * wins, as the brand's real mark.
   *
   * @example <Logo text="Pawly" symbol="paw" tone="brand" />
   */
  symbol?: IconName;
  /**
   * Draws the monogram as an app-icon tile in this palette: the tone's
   * strongest solid behind, its on-solid colour for the mark. The brand's
   * colour in the header without an icon file. Without it the monogram is
   * a bare mark in the text colour.
   *
   * @example <Logo text="Acme" monogram="A" tone="brand" />
   */
  tone?: Tone;
  href?: string;
  /**
   * Show this logo only in one theme. For a logo that changes with the
   * theme, pass `{ light, dark }` sources instead. 2.x: `dark` / `light`.
   */
  showIn?: "dark" | "light";
  brand?: { copy?: boolean; url?: string };
  /**
   * The logo's accessible name when it shows no `text`, usually the brand's
   * name. Defaults to "Trademark". Pass `alt=""` when something beside the
   * logo already names it, such as a link with its own label, so the logo
   * is announced as decoration.
   *
   * @example <Logo icon="/logo.svg" alt="Acme" href="/" />
   */
  alt?: string;
}

const Logo = ({
  ref,
  size = "m",
  href,
  icon,
  wordmark,
  text,
  monogram,
  symbol,
  tone,
  className,
  style,
  showIn,
  brand,
  fillWidth,
  alt: altProp,
  ...rest
}: LogoProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const [leaf, props] = takeLeafProps(rest);
  const layout = leafLayout(leaf);
  // An icon is the brand's real mark, so it replaces the monogram.
  const mark = icon || !monogram ? undefined : monogram;
  const letters = typeof mark === "string" ? mark.trim() : "";
  const symbolMark = icon ? undefined : symbol;
  const hasMark = mark === true || letters !== "" || Boolean(symbolMark);
  // In a Sidebar folded to its icon rail, a logo with a mark shows the mark
  // alone: the wordmark would slide under the rail's edge and peek out. The
  // name stays for screen readers.
  const railed = useContext(SidebarRailContext)?.iconsOnly ?? false;
  const markOnly = railed && (Boolean(icon) || hasMark);

  useEffect(() => {
    if (!icon && !wordmark && !text && !hasMark) {
      console.warn(
        "Both 'icon' and 'wordmark' props are set to false. The logo will not render any content.",
      );
    }
  }, [icon, wordmark, text, hasMark]);

  /**
   * One <img> for a plain source; for a per-theme source, both, each gated by
   * the same light-flex / dark-flex classes `showIn` uses.
   * Rendering both rather than reading the theme at runtime keeps the
   * component server-renderable and avoids a flash on first paint.
   */
  /**
   * The copy-to-clipboard actions need one concrete file. A per-theme source
   * has two, so they take the light asset — the one a brand page shows by
   * default and the one someone pasting a logo almost always wants.
   */
  const resolveSource = (source: LogoSource | undefined): string | undefined =>
    typeof source === "string" ? source : source?.light;

  // With a text wordmark the text names the logo, so the images beside it
  // are decorative. Without text the logo is named by `alt` ("Trademark"
  // when unset), and `alt=""` makes it decoration. The name sits on the
  // wrapper (link or box), so the images inside stay silent rather than
  // announcing it twice.
  const name = text ? undefined : (altProp ?? "Trademark") || undefined;
  const alt = "";

  const renderSource = (source: LogoSource | undefined) => {
    if (!source) return null;
    const imgStyle = {
      height: `var(--static-space-${sizeMap[size]})`,
      width: "auto",
    };
    if (typeof source === "string") {
      return <img style={imgStyle} alt={alt} src={source} />;
    }
    return (
      <>
        <img className="light-flex" style={imgStyle} alt={alt} src={source.light} />
        <img className="dark-flex" style={imgStyle} alt={alt} src={source.dark} />
      </>
    );
  };

  /**
   * Drawn inline (an SVG path, or text) in currentColor, so it follows the
   * theme with no asset and renders on the server.
   */
  const renderMonogram = () => {
    if (!hasMark) return null;
    const height = `var(--static-space-${sizeMap[size]})`;
    // Beside text the mark is decoration; alone it is the logo, named like
    // an image-only one.
    const a11y = name ? { role: "img", "aria-label": name } : { "aria-hidden": true as const };
    const box: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      height,
      minWidth: height,
      color: "var(--neutral-on-background-strong)",
      ...(tone && {
        color: `var(--${tone}-on-solid-strong)`,
        background: `var(--${tone}-solid-strong)`,
        borderRadius: `calc(${height} * 0.28)`,
      }),
    };
    // On a tile the mark sits inside it, so it is drawn smaller.
    const inset = tone ? 0.62 : 1;
    if (symbolMark) {
      return (
        <span {...a11y} data-monogram="symbol" style={box}>
          <Icon name={symbolMark} decorative style={{ fontSize: `calc(${height} * ${inset})` }} />
        </span>
      );
    }
    if (!letters) {
      return (
        <span {...a11y} data-monogram="shape" style={box}>
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            focusable="false"
            aria-hidden="true"
            style={{ width: `calc(${height} * ${inset})`, height: `calc(${height} * ${inset})` }}
          >
            <path fillRule="evenodd" d={monogramShape(text)} />
          </svg>
        </span>
      );
    }
    const count = Array.from(letters).length;
    // Cap height fills about three quarters of the slot for one character,
    // so the glyph reads as a mark set larger than the name beside it.
    const fontScale = count === 1 ? 1 : count === 2 ? 0.72 : 0.52;
    return (
      <span
        {...a11y}
        data-monogram="letters"
        className="font-heading"
        style={{
          ...box,
          fontSize: `calc(${height} * ${fontScale * inset})`,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          whiteSpace: "nowrap",
          userSelect: "none",
          // Centre on the cap height, not the line box: a line box carries
          // descender room, which sits capitals visibly low.
          ...({ textBox: "trim-both cap alphabetic" } as React.CSSProperties),
        }}
      >
        {letters}
      </span>
    );
  };

  const renderText = () => {
    if (!text) return null;
    const height = `var(--static-space-${sizeMap[size]})`;
    // The outer span is the slot (font-size = the logo's height), the inner
    // one the name at three quarters of it: em, not calc(var()), which jsdom
    // cannot resolve when a test asks for the link's accessible name.
    return (
      <span
        style={{
          // inline-flex makes the name a flex item, so its line box is the
          // slot's line-height alone and the logo keeps its height.
          display: "inline-flex",
          fontSize: height,
          lineHeight: height,
          whiteSpace: "nowrap",
          marginLeft: icon || hasMark ? "0.25em" : undefined,
        }}
      >
        <span
          className="font-heading neutral-on-background-strong"
          style={{
            fontSize: "0.75em",
            fontWeight: "var(--font-weight-heading-strong)",
            letterSpacing: "-0.02em",
          }}
        >
          {text}
        </span>
      </span>
    );
  };

  const content = (
    <>
      {renderSource(icon)}
      {renderMonogram()}
      {markOnly ? null : renderSource(wordmark)}
      {markOnly ? text && <VisuallyHidden>{text}</VisuallyHidden> : renderText()}
    </>
  );

  const { addToast } = useToast();
  const { Link } = useAdapters();

  const copyIconToClipboard = async () => {
    if (!icon) {
      addToast({
        tone: "danger",
        message: "No icon available to copy",
      });
      return;
    }

    try {
      const response = await fetch(resolveSource(icon) as string);
      const svgText = await response.text();
      await navigator.clipboard.writeText(svgText);

      addToast({
        tone: "success",
        message: "Icon copied to clipboard as SVG",
      });
    } catch (error) {
      addToast({
        tone: "danger",
        message: "Failed to copy icon to clipboard",
      });
      console.error("Error copying icon:", error);
    }
  };

  const copyWordmarkToClipboard = async () => {
    if (!wordmark) {
      addToast({
        tone: "danger",
        message: "No wordmark available to copy",
      });
      return;
    }

    try {
      const response = await fetch(resolveSource(wordmark) as string);
      const svgText = await response.text();
      await navigator.clipboard.writeText(svgText);

      addToast({
        tone: "success",
        message: "Wordmark copied to clipboard as SVG",
      });
    } catch (error) {
      addToast({
        tone: "danger",
        message: "Failed to copy wordmark to clipboard",
      });
      console.error("Error copying wordmark:", error);
    }
  };

  const renderDropdownContent = () => {
    return (
      <Column fillWidth>
        <Column fillWidth padding="4" gap="4">
          {brand?.copy && icon && (
            <Option
              value="copy-icon"
              label="Copy icon as SVG"
              prefix={<Logo size="xs" icon={icon} style={{ opacity: 0.5 }} />}
              onClick={copyIconToClipboard}
            />
          )}
          {brand?.copy && wordmark && (
            <Option
              value="copy-wordmark"
              label="Copy wordmark as SVG"
              prefix={<Icon size="xs" onBackground="neutral-weak" name="wordmark" />}
              onClick={copyWordmarkToClipboard}
            />
          )}
        </Column>
        {brand?.url && (
          <>
            <Line />
            <Column fillWidth padding="4">
              <Option
                value="brand-guidelines"
                label="Visit brand guidelines"
                prefix={<Icon size="xs" onBackground="neutral-weak" name="arrowUpRight" />}
                href={brand.url}
              />
            </Column>
          </>
        )}
      </Column>
    );
  };

  const enableContext = brand && ((brand.copy && (icon || wordmark)) || brand.url);

  const safeHref = sanitizeHref(href);

  const renderLogo = () => {
    if (safeHref) {
      return (
        <Link
          className={classNames(
            "radius-l",
            "display-flex",
            "fit-height",
            showIn === "dark" && "dark-flex",
            showIn === "light" && "light-flex",
            fillWidth && "fill-width",
            ...layout.classes,
            className,
          )}
          style={{ ...layout.style, ...style }}
          href={safeHref}
          // With text, the visible name names the link (the mark beside it is
          // aria-hidden). A label would have to contain every visible
          // character, the monogram's letter included, or axe 4.14 reports
          // label-content-name-mismatch.
          aria-label={name}
          {...props}
        >
          {content}
        </Link>
      );
    } else {
      return (
        <Flex
          className={classNames(...layout.classes, className)}
          showIn={showIn}
          radius="l"
          fitHeight
          fillWidth={fillWidth}
          style={{ ...layout.style, ...style }}
          role={name ? "img" : undefined}
          aria-label={name}
        >
          {content}
        </Flex>
      );
    }
  };

  return enableContext ? (
    <Dropdown openOn="contextmenu" trigger={renderLogo()} placement="bottom-start">
      {renderDropdownContent()}
    </Dropdown>
  ) : (
    renderLogo()
  );
};

Logo.displayName = "Logo";

export { Logo };
