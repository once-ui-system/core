"use client";

import type React from "react";
import { type ReactNode, useMemo } from "react";
import { Column } from "../../components/Column.js";
import { ElementType } from "../../components/ElementType.js";
import { Heading } from "../../components/Heading.js";
import { Row } from "../../components/Row.js";
import { Skeleton } from "../../components/Skeleton.js";
import { Text } from "../../components/Text.js";
import { cssColor } from "../../internal/cssColor.js";
import type { ColorValue } from "../../types.js";
import type { DataPoint, SeriesKey, ValueFormat } from "./interfaces.js";
import { makeValueFormatter } from "./utils/chartSeries.js";

export interface BreakdownListProps<T extends object = DataPoint>
  extends Omit<React.ComponentProps<typeof Column>, "title" | "children" | "prefix"> {
  /** One row per item, drawn largest first unless `sort` is false. */
  data: readonly T[];
  /** The row key of each item's amount. Defaults to `"value"`. */
  dataKey?: SeriesKey<T>;
  /** The row key that names each item. Defaults to `"label"`. */
  nameKey?: SeriesKey<T>;
  title?: ReactNode;
  /** Column headings over the names and the values: `["Page", "Visitors"]`. */
  headings?: readonly [ReactNode, ReactNode];
  /** How amounts are written. */
  valueFormat?: ValueFormat;
  /** The BCP 47 locale numbers are written in. Defaults to `"en-US"`. */
  locale?: string;
  /**
   * What a bar is measured against: `max` (default) makes the largest item a
   * full bar; `total` makes each bar its share of the whole.
   */
  scale?: "max" | "total";
  /** Writes each item's share of the total beside its amount ("42%"). */
  showShare?: boolean;
  /** The bars' colour. Defaults to a faint brand tint. */
  color?: ColorValue;
  /** Largest first. Default true; false keeps the order given. */
  sort?: boolean;
  /**
   * Show this many items and fold the rest into one row, named by
   * `otherLabel`. Left out, every item is a row.
   */
  limit?: number;
  /** The folded row's name. Default `"Other"`. */
  otherLabel?: string;
  /** Before the name: a favicon, a flag, an icon. */
  prefix?: (row: T) => ReactNode;
  /** Makes a row a link: to the filtered view, the page it names. */
  href?: (row: T) => string | undefined;
  loading?: boolean;
  /** Shown when there are no rows. Default `"No data yet"`. */
  emptyState?: ReactNode;
}

const amount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

/**
 * A ranked list of parts of a whole: each row a name and an amount, with a
 * bar behind it as long as its share. Top pages, referrers, countries,
 * spending by category. It reads as a list, not a chart: every amount is
 * written, so the bar is never the only cue.
 */
const BreakdownList = <T extends object = DataPoint>({
  data,
  dataKey = "value" as SeriesKey<T>,
  nameKey = "label" as SeriesKey<T>,
  title,
  headings,
  valueFormat,
  locale,
  scale = "max",
  showShare = false,
  color,
  sort = true,
  limit,
  otherLabel: otherLabelProp,
  prefix,
  href,
  loading = false,
  emptyState = "No data yet",
  ...column
}: BreakdownListProps<T>) => {
  const otherLabel = otherLabelProp ?? "Other";
  const format = useMemo(() => makeValueFormatter(valueFormat, locale), [valueFormat, locale]);
  const percent = useMemo(() => makeValueFormatter("percent", locale), [locale]);

  const rows = useMemo(() => {
    const all = data.map((row) => {
      const record = row as Record<string, unknown>;
      return {
        row: row as T | null,
        name: String(record[nameKey] ?? ""),
        value: amount(record[dataKey]),
      };
    });
    if (sort) all.sort((a, b) => b.value - a.value);
    if (limit === undefined || all.length <= limit) return all;
    const rest = all.slice(limit);
    return [
      ...all.slice(0, limit),
      { row: null, name: otherLabel, value: rest.reduce((sum, r) => sum + r.value, 0) },
    ];
  }, [data, dataKey, nameKey, sort, limit, otherLabel]);

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(0, ...rows.map((row) => row.value));
  const against = scale === "total" ? total : max;
  const bar = color
    ? `color-mix(in oklch, ${cssColor(color, "data-")} 24%, transparent)`
    : "var(--brand-alpha-weak)";

  return (
    <Column fillWidth gap="12" {...column}>
      {title && (
        <Heading as="h3" textVariant="heading-strong-s">
          {title}
        </Heading>
      )}
      {headings && (
        <Row fillWidth horizontal="between" paddingX="8" aria-hidden="true">
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {headings[0]}
          </Text>
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {headings[1]}
          </Text>
        </Row>
      )}
      {loading ? (
        <Column gap="4" fillWidth aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              shape="line"
              height={32}
              aria-label={i === 0 ? "Loading" : undefined}
            />
          ))}
        </Column>
      ) : rows.length === 0 ? (
        <Row paddingX="8">
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            {emptyState}
          </Text>
        </Row>
      ) : (
        <Column as="ol" gap="4" fillWidth>
          {rows.map(({ row, name, value }) => {
            const width = against > 0 ? (value / against) * 100 : 0;
            const link = row && href ? href(row) : undefined;
            const share = total > 0 ? percent(value / total) : undefined;
            const content = (
              <Row
                fillWidth
                horizontal="between"
                vertical="center"
                gap="12"
                paddingX="8"
                paddingY="8"
                radius="s"
                overflow="hidden"
              >
                <Row
                  position="absolute"
                  top="0"
                  left="0"
                  fillHeight
                  radius="s"
                  aria-hidden="true"
                  style={{ width: `${width}%`, background: bar }}
                />
                <Row gap="8" vertical="center" minWidth={0}>
                  {row && prefix?.(row)}
                  <Text textVariant="label-default-s" onBackground="neutral-strong" truncate>
                    {name}
                  </Text>
                </Row>
                <Row gap="8" vertical="center" style={{ flexShrink: 0 }}>
                  <Text
                    textVariant="label-strong-s"
                    onBackground="neutral-strong"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {format(value)}
                  </Text>
                  {showShare && share && (
                    <Text
                      textVariant="label-default-xs"
                      onBackground="neutral-weak"
                      style={{
                        fontVariantNumeric: "tabular-nums",
                        minWidth: "3.5em",
                        textAlign: "end",
                      }}
                    >
                      {share}
                    </Text>
                  )}
                </Row>
              </Row>
            );
            return (
              <Row as="li" key={`${name}-${row ? "" : "other"}`} fillWidth>
                {link ? (
                  <ElementType href={link} className="text-decoration-none fill-width">
                    {content}
                  </ElementType>
                ) : (
                  content
                )}
              </Row>
            );
          })}
        </Column>
      )}
    </Column>
  );
};

BreakdownList.displayName = "BreakdownList";

export { BreakdownList };
