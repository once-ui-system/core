import type { ReactNode } from "react";
import { Linking, Pressable, View } from "react-native";
import { useWords } from "../../labels/useLabels";
import { useTheme } from "../../theme/ThemeProvider";
import { Column, type FlexProps, Row } from "../Flex";
import { Skeleton } from "../Skeleton";
import { Heading, Text } from "../Text";
import { useDataColor } from "./colors";
import type { DataPoint, SeriesKey, ValueFormat } from "./interfaces";
import { makeValueFormatter } from "./valueFormat";

export interface BreakdownListProps<T extends object = DataPoint>
  extends Omit<FlexProps, "children"> {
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
  color?: string;
  /** Largest first. Default true; false keeps the order given. */
  sort?: boolean;
  /**
   * Show this many items and fold the rest into one row, named by
   * `otherLabel`. Left out, every item is a row.
   */
  limit?: number;
  /** The folded row's name. Default `"Other"`. */
  otherLabel?: string;
  /** Before the name: a flag, an icon. */
  prefix?: (row: T) => ReactNode;
  /** Opens this URL outside the app when a row is pressed. */
  href?: (row: T) => string | undefined;
  /** Pressing a row: to the filtered view, the screen it names. Wins over `href`. */
  onRowPress?: (row: T) => void;
  loading?: boolean;
  /** Shown when there are no rows. Default `"No data yet"`. */
  emptyState?: ReactNode;
}

const amount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

/**
 * Core's `BreakdownList`: a ranked list of parts of a whole, each row a name
 * and an amount with a bar behind it as long as its share. Every amount is
 * written, so the bar is never the only cue.
 */
export function BreakdownList<T extends object = DataPoint>({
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
  onRowPress,
  loading = false,
  emptyState: emptyStateProp,
  ...column
}: BreakdownListProps<T>) {
  const words = useWords("charts");
  const otherLabel = otherLabelProp ?? words.other;
  const emptyState = emptyStateProp === undefined ? words.noData : emptyStateProp;
  const theme = useTheme();
  const toColor = useDataColor();
  const format = makeValueFormatter(valueFormat, locale);
  const percent = makeValueFormatter("percent", locale);

  let rows = data.map((row) => {
    const record = row as Record<string, unknown>;
    return {
      row: row as T | null,
      name: String(record[nameKey] ?? ""),
      value: amount(record[dataKey]),
    };
  });
  if (sort) rows.sort((a, b) => b.value - a.value);
  if (limit !== undefined && rows.length > limit) {
    const rest = rows.slice(limit).reduce((sum, r) => sum + r.value, 0);
    rows = [...rows.slice(0, limit), { row: null, name: otherLabel, value: rest }];
  }
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(0, ...rows.map((row) => row.value));
  const against = scale === "total" ? total : max;
  const digits = { fontVariant: ["tabular-nums" as const] };

  return (
    <Column fillWidth gap="12" {...column}>
      {title && <Heading textVariant="heading-strong-s">{title}</Heading>}
      {headings && (
        <Row
          fillWidth
          horizontal="between"
          paddingX="8"
          aria-hidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {headings[0]}
          </Text>
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {headings[1]}
          </Text>
        </Row>
      )}
      {loading ? (
        <Column gap="4" fillWidth aria-busy>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} shape="line" height="32" />
          ))}
        </Column>
      ) : rows.length === 0 ? (
        <Row paddingX="8">
          {typeof emptyState === "string" ? (
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {emptyState}
            </Text>
          ) : (
            emptyState
          )}
        </Row>
      ) : (
        <Column gap="4" fillWidth>
          {rows.map(({ row, name, value }, i) => {
            const link = row && href ? href(row) : undefined;
            const press =
              row && onRowPress
                ? () => onRowPress(row)
                : link
                  ? () => void Linking.openURL(link).catch(() => {})
                  : undefined;
            const share = showShare && total > 0 ? percent(value / total) : undefined;
            const content = (
              <>
                <View
                  testID={`bar-${i}`}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: `${against > 0 ? (value / against) * 100 : 0}%`,
                    borderRadius: theme.radius("s"),
                    ...(color
                      ? { backgroundColor: toColor(color), opacity: 0.24 }
                      : { backgroundColor: theme.color("brand-alpha-weak") }),
                  }}
                />
                <Row fillWidth horizontal="between" vertical="center" gap="12" padding="8">
                  <Row flex={1} gap="8" vertical="center" minWidth={0}>
                    {row && prefix?.(row)}
                    <Text
                      textVariant="label-default-s"
                      onBackground="neutral-strong"
                      truncate
                      style={{ flexShrink: 1 }}
                    >
                      {name}
                    </Text>
                  </Row>
                  <Row gap="8" vertical="center">
                    <Text textVariant="label-strong-s" onBackground="neutral-strong" style={digits}>
                      {format(value)}
                    </Text>
                    {share && (
                      <Text
                        textVariant="label-default-xs"
                        onBackground="neutral-weak"
                        align="right"
                        style={{ ...digits, minWidth: theme.space("40") }}
                      >
                        {share}
                      </Text>
                    )}
                  </Row>
                </Row>
              </>
            );
            const label = [name, format(value), share].filter(Boolean).join(", ");
            const box = {
              width: "100%",
              borderRadius: theme.radius("s"),
              overflow: "hidden",
            } as const;
            return press ? (
              <Pressable
                // biome-ignore lint/suspicious/noArrayIndexKey: two items may share a name
                key={`${name}-${i}`}
                accessibilityRole={onRowPress ? "button" : "link"}
                accessibilityLabel={label}
                onPress={press}
                style={({ pressed }) => [box, pressed && { opacity: 0.7 }]}
              >
                {content}
              </Pressable>
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: two items may share a name
              <View key={`${name}-${i}`} accessible accessibilityLabel={label} style={box}>
                {content}
              </View>
            );
          })}
        </Column>
      )}
    </Column>
  );
}
