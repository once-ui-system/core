import { Children, type ReactNode } from "react";
import { Card } from "./Card";
import { Column, type FlexProps, Row } from "./Flex";
import { Grid, type GridProps, type GridSize } from "./Grid";
import { Icon, type IconName } from "./Icon";
import { Skeleton } from "./Skeleton";
import { Text } from "./Text";

/** The change since the last period: "+12%", "−3 since Monday". */
export interface StatTileDelta {
  label: string;
  /** Which way it went. Draws an arrow; leave it out for none. */
  direction?: "up" | "down";
  /**
   * Whether the change is good news: `success`, `danger`, `warning` or
   * `neutral` (default). Separate from the direction, since fewer late jobs
   * is good.
   */
  tone?: "success" | "danger" | "warning" | "neutral";
}

export interface StatTileProps extends Omit<FlexProps, "children"> {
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
  /** A small chart under the value. */
  chart?: ReactNode;
  /** Makes the whole tile pressable, opening the URL with `Linking`. */
  href?: string;
  /** Makes the whole tile pressable (core's `onClick` works too). */
  onPress?: () => void;
  onClick?: () => void;
  /** Draws a placeholder for the value while it loads. */
  loading?: boolean;
  /** `m` (default) for key figures; `s` for a dense strip: tighter and smaller. */
  size?: "s" | "m";
}

/**
 * Core's `StatTile`: one number that matters, with its label and context.
 * With `href` or `onPress` the tile is pressable; without, a plain panel.
 * Lay several out with `StatTiles`.
 */
export function StatTile({
  label,
  value,
  icon,
  hint,
  delta,
  chart,
  href,
  onPress,
  onClick,
  loading = false,
  size = "m",
  ...rest
}: StatTileProps) {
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
        {icon && <Icon name={icon} size="xs" onBackground="neutral-weak" />}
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
              style={{ fontVariant: ["tabular-nums"] }}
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

  if (href || onPress || onClick) {
    return (
      <Card
        href={href}
        onPress={onPress}
        onClick={onClick}
        fillWidth
        direction="column"
        {...frame}
        border="neutral-alpha-medium"
        {...rest}
      >
        {body}
      </Card>
    );
  }

  return (
    <Column fillWidth {...frame} border="neutral-alpha-medium" background="surface" {...rest}>
      {body}
    </Column>
  );
}

export interface StatTilesProps extends Omit<GridProps, "columns"> {
  /** Tiles side by side. Defaults to the number of tiles, up to 4. */
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  children: ReactNode;
}

/**
 * Core's `StatTiles`: a strip of StatTiles. As many across as `columns` on a wide
 * screen, at most three on a tablet and two on a phone, as in core.
 */
export function StatTiles({ columns, children, gap = "12", ...rest }: StatTilesProps) {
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
}
