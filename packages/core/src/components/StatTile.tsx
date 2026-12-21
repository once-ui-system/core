"use client";

import type React from "react";
import { Children, type ReactNode } from "react";
import type { IconName } from "../icons.js";
import type { GridSize } from "../types.js";
import classNames from "../utils/cx.js";
import { Card } from "./Card.js";
import { Column } from "./Column.js";
import { Grid } from "./Grid.js";
import { Icon } from "./Icon.js";
import { Row } from "./Row.js";
import { Skeleton } from "./Skeleton.js";
import styles from "./StatTile.module.scss";
import { Text } from "./Text.js";

/** The change since the last period: "+12%", "−3 since Monday". */
interface StatTileDelta {
  label: string;
  /** Which way it went. Draws an arrow; leave it out for none. */
  direction?: "up" | "down";
  /**
   * Whether the change is good news: `success` (green), `danger` (red) or
   * `neutral`. Separate from the direction, since fewer late jobs is good.
   * Defaults to `neutral`.
   */
  tone?: "success" | "danger" | "warning" | "neutral";
}

interface StatTileProps extends Omit<React.ComponentProps<typeof Column>, "children"> {
  /** What is counted: "Open jobs", "Revenue this week". */
  label: ReactNode;
  /** The number, already formatted for the locale ("1,284", "€12.4k", "94%"). */
  value: ReactNode;
  /** An icon beside the label. */
  icon?: IconName;
  /** A line of context under the value: "of 1,500 seats", "updated 2 min ago". */
  hint?: ReactNode;
  /** The change since the last period, beside the value. */
  delta?: StatTileDelta;
  /** A small chart under the value, such as a `Sparkline`. */
  chart?: ReactNode;
  /**
   * Flags the figure that needs attention: `danger` for overdue or failing,
   * `warning` for at risk, `success` for a goal met, `brand` for the one
   * figure the page is about. Draws a line in the tone's colour down the
   * tile's left edge and colours the figure, so one tile in a strip stands
   * out instead of four looking the same. Under `data-emphasis="solid"` a
   * `danger` tile adds a faint wash of red, never a solid fill; the others keep the line, so several
   * flags never turn the page into a Christmas tree. Leave it out on the rest.
   */
  tone?: "danger" | "warning" | "success" | "brand";
  /** Makes the whole tile a link to the screen it sums up. */
  href?: string;
  /** Draws a placeholder for the value while it loads. */
  loading?: boolean;
  /**
   * `m` (default) for a dashboard's key figures; `s` for a dense strip of
   * many: tighter padding and a smaller value.
   */
  size?: "s" | "m";
}

/**
 * One number that matters, with its label and context: the strip of key
 * figures at the top of a dashboard or a console. With `href` the tile is a
 * link to the screen it sums up; without one it is a plain panel, so it does
 * not look clickable. Lay several out in a `Grid` or a wrapping `Row`.
 */
const StatTile = ({
  label,
  value,
  icon,
  hint,
  delta,
  chart,
  tone,
  href,
  loading = false,
  size = "m",
  className,
  ...rest
}: StatTileProps) => {
  const deltaTone = delta?.tone ?? "neutral";
  const small = size === "s";
  const frame = {
    gap: small ? "8" : "12",
    padding: small ? "12" : "20",
    radius: small ? "m" : "l",
  } as const;
  const body = (
    <>
      <Row fillWidth horizontal="between" vertical="center" gap="8">
        <Text
          textVariant={small ? "label-default-xs" : "label-default-s"}
          onBackground="neutral-weak"
        >
          {label}
        </Text>
        {icon && (
          <Icon name={icon} size="xs" onBackground={tone ? `${tone}-medium` : "neutral-weak"} />
        )}
      </Row>
      <Column gap="4" fillWidth>
        <Row gap="8" vertical="end" wrap>
          {loading ? (
            <Skeleton
              shape="line"
              width={small ? 64 : 96}
              height={small ? 24 : 32}
              aria-label="Loading"
            />
          ) : (
            <Text
              textVariant={small ? "heading-strong-l" : "display-strong-xs"}
              onBackground={tone ? `${tone}-medium` : undefined}
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {value}
            </Text>
          )}
          {delta && !loading && (
            <Row gap="2" vertical="center" paddingBottom={small ? "2" : "4"}>
              {delta.direction && (
                <Icon
                  name={delta.direction === "up" ? "arrowUp" : "arrowDown"}
                  size="xs"
                  onBackground={`${deltaTone}-medium`}
                  aria-hidden
                />
              )}
              <Text textVariant="label-strong-s" onBackground={`${deltaTone}-medium`}>
                {delta.label}
              </Text>
            </Row>
          )}
        </Row>
        {hint && (
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {hint}
          </Text>
        )}
      </Column>
      {chart}
    </>
  );

  if (href) {
    return (
      <Card
        href={href}
        fillWidth
        direction="column"
        {...frame}
        border="neutral-alpha-medium"
        data-tone={tone}
        className={classNames(styles.tile, className)}
        {...(rest as Omit<React.ComponentProps<typeof Card>, "children">)}
      >
        {body}
      </Card>
    );
  }

  return (
    <Column
      fillWidth
      {...frame}
      border="neutral-alpha-medium"
      background="surface"
      data-tone={tone}
      className={classNames(styles.tile, className)}
      {...rest}
    >
      {body}
    </Column>
  );
};

StatTile.displayName = "StatTile";

interface StatTilesProps extends Omit<React.ComponentProps<typeof Grid>, "columns"> {
  /** Tiles side by side on a wide screen. Defaults to the number of tiles, up to 4. */
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  children: ReactNode;
}

/**
 * A strip of StatTiles: as many across as `columns` on a wide screen, at most
 * three on a tablet and two on a phone, so a number never wraps mid-figure.
 */
const StatTiles = ({ columns, children, gap = "12", ...rest }: StatTilesProps) => {
  const count = Children.toArray(children).filter(Boolean).length;
  const wide = columns ?? Math.max(1, Math.min(4, count));
  const tablet = Math.min(wide, 3);
  const phone = Math.min(wide, 2);
  const size = (n: number) => String(n) as GridSize;
  return (
    <Grid
      fillWidth
      columns={size(wide)}
      gap={gap}
      m={tablet < wide ? { columns: size(tablet) } : undefined}
      s={phone < tablet ? { columns: size(phone) } : undefined}
      {...rest}
    >
      {children}
    </Grid>
  );
};

StatTiles.displayName = "StatTiles";

export type { StatTileDelta, StatTileProps, StatTilesProps };
export { StatTile, StatTiles };
