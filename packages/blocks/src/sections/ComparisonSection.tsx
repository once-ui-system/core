import { Column, Row, Text } from "@once-ui-system/core";
import { LineChart } from "@once-ui-system/core/data";
import { comparisonLayouts } from "./layouts.js";
import { choice, rows, text } from "./props.js";
import { type SectionBaseProps, SectionHeader, SectionShell, sectionWidth } from "./shared.js";

export interface ComparisonSectionProps extends SectionBaseProps {
  /** The columns, one per line; the first is the product's own and stands out. */
  columns?: string | string[];
  /** One row per measure: what it is, a line under it, and a value per column split by `|`. */
  rows?: { label?: string; note?: string; values?: string }[];
  /** The chart's points: an x label and a number per column split by `|`. */
  points?: { label?: string; values?: string }[];
  /** What the chart's axis counts, such as "Days to close". */
  measure?: string;
  /** How the figures were taken, under the table. */
  footnote?: string;
}

const list = (value: unknown): string[] =>
  (Array.isArray(value) ? value.map(text) : text(value).split("\n"))
    .map((entry) => entry.trim())
    .filter(Boolean);

const cells = (value: unknown, count: number): string[] => {
  const parts = text(value)
    .split("|")
    .map((part) => part.trim());
  return Array.from({ length: count }, (_, index) => parts[index] || "—");
};

// The product beside its alternatives, measure by measure. `table` sets the
// figures in a ruled table with the product's column lit, `chart` draws the
// points as lines, `both` puts the chart under the table.
export function ComparisonSection(props: ComparisonSectionProps) {
  const layout = choice(props.layout, comparisonLayouts, "table");
  const width = sectionWidth(props.width);
  const columns = list(props.columns);
  const measures = rows(props.rows)
    .map((row, index) => ({
      key: `${index}-${text(row.label)}`,
      label: text(row.label),
      note: text(row.note),
      values: cells(row.values, columns.length),
    }))
    .filter((row) => row.label);
  const points = rows(props.points)
    .map((point) => {
      const values = cells(point.values, columns.length);
      return Object.fromEntries([
        ["label", text(point.label)],
        ...columns.map((column, index) => [column, Number.parseFloat(values[index] ?? "")]),
      ]) as Record<string, string | number>;
    })
    .filter((point) => point.label);
  const footnote = text(props.footnote);
  const showTable = layout !== "chart" && columns.length > 0 && measures.length > 0;
  const showChart = layout !== "table" && columns.length > 0 && points.length > 1;

  return (
    <SectionShell width={width} look={props} gap="40">
      <SectionHeader
        look={props}
        eyebrow={props.eyebrow}
        title={props.title}
        description={props.description}
      />
      {showTable ? (
        <Column fillWidth gap="16">
          <Column fillWidth border="neutral-alpha-medium" overflowX="auto" role="table">
            <Row fillWidth role="row" minWidth="40rem">
              <Column flex={2} padding="16" role="columnheader">
                <Text textVariant="label-default-s" onBackground="neutral-weak">
                  {text(props.measure)}
                </Text>
              </Column>
              {columns.map((column, index) => (
                <Column
                  key={column}
                  flex={1}
                  padding="16"
                  borderLeft="neutral-alpha-medium"
                  background={index === 0 ? "brand-alpha-medium" : undefined}
                  role="columnheader"
                >
                  <Text
                    textVariant={index === 0 ? "label-strong-m" : "label-default-m"}
                    onBackground={index === 0 ? "neutral-strong" : "neutral-medium"}
                  >
                    {column}
                  </Text>
                </Column>
              ))}
            </Row>
            {measures.map((row) => (
              <Row
                key={row.key}
                fillWidth
                role="row"
                minWidth="40rem"
                borderTop="neutral-alpha-medium"
              >
                <Column flex={2} gap="4" padding="16" role="rowheader">
                  <Text textVariant="label-strong-m">{row.label}</Text>
                  {row.note ? (
                    <Text textVariant="body-default-s" onBackground="neutral-weak">
                      {row.note}
                    </Text>
                  ) : null}
                </Column>
                {row.values.map((value, index) => (
                  <Column
                    key={`${columns[index]}-${value}`}
                    flex={1}
                    padding="16"
                    borderLeft="neutral-alpha-medium"
                    background={index === 0 ? "brand-alpha-weak" : undefined}
                    role="cell"
                  >
                    <Text
                      textVariant={index === 0 ? "body-strong-m" : "body-default-m"}
                      onBackground={index === 0 ? "neutral-strong" : "neutral-medium"}
                    >
                      {value}
                    </Text>
                  </Column>
                ))}
              </Row>
            ))}
          </Column>
          {footnote ? (
            <Text
              textVariant="body-default-xs"
              onBackground="neutral-weak"
              align="center"
              wrap="pretty"
            >
              {footnote}
            </Text>
          ) : null}
        </Column>
      ) : null}
      {showChart ? (
        <LineChart
          fillWidth
          height="24rem"
          title={text(props.measure) || undefined}
          data={points}
          xKey="label"
          series={columns.map((column) => ({ key: column }))}
          curve="linear"
          variant="outline"
          legend={{ display: true, position: "top-right" }}
        />
      ) : null}
    </SectionShell>
  );
}
