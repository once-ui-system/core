import {
  BarChart,
  BreakdownList,
  Column,
  Icon,
  LinearGauge,
  PieChart,
  RadialGauge,
  Row,
  Sparkline,
  StatTile,
  StatTiles,
  Text,
} from "../src";

const VISITS = [120, 180, 160, 240, 210, 360, 340];
const SPENDING = [
  { name: "Rent", value: 420000 },
  { name: "Coffee", value: 260000 },
  { name: "Staff", value: 610000 },
  { name: "Other", value: 90000 },
];
const PAGES = [
  { label: "Menu", value: 1240 },
  { label: "Opening hours and how to find us by tram", value: 860 },
  { label: "Events", value: 420 },
  { label: "Jobs", value: 60 },
  { label: "Press", value: 31 },
];
const HUF = { style: "currency", currency: "HUF", maximumFractionDigits: 0 } as const;

/** The small charts: Sparkline in tiles, BreakdownList and PieChart. */
export function Charts() {
  return (
    <Column fill background="page" padding="16" gap="16">
      <StatTiles>
        <StatTile
          label="Visits"
          value="340"
          chart={<Sparkline data={VISITS} variant="area" showLast />}
        />
        <StatTile
          label="Orders"
          value="28"
          chart={<Sparkline data={VISITS} variant="bar" color="emerald" showLast />}
        />
      </StatTiles>
      <Row fillWidth horizontal="between" vertical="center">
        <Text textVariant="label-default-s">Four curves</Text>
        <Row gap="12">
          {(["linear", "natural", "monotone", "step"] as const).map((curve) => (
            <Sparkline key={curve} data={VISITS} curve={curve} width={56} height={24} />
          ))}
        </Row>
      </Row>
      <Row fillWidth gap="16" vertical="end">
        <Column flex={1}>
          <RadialGauge value={72} unit="%" tone="success" aria-label="Tables booked" />
        </Column>
        <Column flex={1}>
          <RadialGauge
            value={40}
            width={300}
            height={160}
            angle={{ start: 0, sweep: 180 }}
            aria-label="Kitchen load"
          >
            <Text textVariant="label-default-s">Kitchen</Text>
          </RadialGauge>
        </Column>
      </Row>
      <LinearGauge value={64} tone="warning" labels="percentage" line={{ length: 24 }} />
      <BreakdownList
        title="Top pages"
        headings={["Page", "Visitors"]}
        data={PAGES}
        limit={3}
        showShare
        prefix={() => <Icon name="document" size="xs" onBackground="neutral-weak" />}
        onRowPress={() => {}}
      />
      <PieChart
        title="Spending"
        height="20rem"
        data={SPENDING}
        ring={{ inner: 55, outer: 90 }}
        valueFormat={HUF}
        locale="hu-HU"
      />
      <PieChart height="16rem" data={SPENDING} legend={{ display: false }} />
      <BarChart
        height="14rem"
        data={SPENDING}
        series={{ key: "value" }}
        valueFormat="compact"
        legend={{ display: false }}
      />
    </Column>
  );
}
