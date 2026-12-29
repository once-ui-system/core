import { Column, HoverCard, Icon, IconButton, Row, Text, Tooltip } from "@once-ui-system/core";

// Long text in every bubble, with its trigger at each edge of the screen: it
// wraps at a readable width and stays inside the window. `?kind=` picks the
// bubble, `?side=` the side it asks for.
const long =
  "Fjell books each supplier's charges to the product they belong to. Shared lines, such as plans and seats, are split by each product's usage that month. Usage of other projects stays with the workspace.";
const short = "Copy link";
const spots = ["top", "center", "bottom"].flatMap((y) =>
  ["left", "center", "right"].map((x) => ({ id: `${y}-${x}`, x, y })),
);
type Side = "top" | "bottom" | "left" | "right";

const Bubble = ({ kind, side, id }: { kind: string; side: Side; id: string }) => {
  if (kind === "icon") {
    return <Icon name="info" tooltip={long} tooltipPosition={side} data-spot={id} />;
  }
  if (kind === "tooltip") return <Tooltip content={long} placement={side} data-tip={id} />;
  if (kind === "card" || kind === "cursor") {
    return (
      <HoverCard
        placement={kind === "cursor" ? "cursor" : side}
        trigger={<IconButton icon="info" variant="secondary" aria-label={id} />}
      >
        <Column background="surface" border radius="m" padding="12" data-card>
          <Text textVariant="body-default-s">{long}</Text>
        </Column>
      </HoverCard>
    );
  }
  return (
    <IconButton
      icon="info"
      variant="secondary"
      aria-label={id}
      tooltip={kind === "short" ? short : long}
      tooltipPosition={side}
    />
  );
};

export default async function TooltipLongTextProof({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; side?: Side }>;
}) {
  const { kind = "button", side = "top" } = await searchParams;
  return (
    <Column position="fixed" top="0" left="0" fill padding="8" vertical="between" background="page">
      {["top", "center", "bottom"].map((y) => (
        <Row key={y} fillWidth horizontal="between">
          {spots
            .filter((spot) => spot.y === y)
            .map((spot) => (
              <Row key={spot.id} data-at={spot.id}>
                <Bubble kind={kind} side={side} id={spot.id} />
              </Row>
            ))}
        </Row>
      ))}
    </Column>
  );
}
