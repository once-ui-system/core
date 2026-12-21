import { Button, Column, Heading, Row, StyleScope, Tag, Text } from "../src";

function Venue({ name, place, seed }: { name: string; place: string; seed: string }) {
  return (
    <StyleScope
      config={{ brandSeed: seed, solid: "color" }}
      background="surface"
      border="neutral-alpha-weak"
      radius="l"
      padding="16"
      gap="12"
    >
      <Row horizontal="between" vertical="center">
        <Heading textVariant="heading-strong-m">{name}</Heading>
        <Tag tone="brand">Open</Tag>
      </Row>
      <Text onBackground="neutral-weak">{place}</Text>
      <Button variant="primary" fillWidth>
        Book a table
      </Button>
    </StyleScope>
  );
}

/** Each venue keeps its own brand on one screen, and a hero takes the opposite theme. */
export function Scopes() {
  return (
    <Column fill background="page" padding="16" gap="16">
      <StyleScope config={{ theme: "invert" }} background="page" radius="l" padding="20" gap="8">
        <Text textVariant="label-default-s" onBackground="brand-medium">
          This weekend
        </Text>
        <Heading textVariant="heading-strong-l">Three places worth the trip</Heading>
      </StyleScope>
      <Venue name="Fjell" place="Bergen · cabins and vans" seed="#0b6e4f" />
      <Venue name="Ember" place="Budapest · wood-fired kitchen" seed="#d4552b" />
      <Venue name="Halden & Co" place="Oslo · coffee and bakery" seed="#3a5bd9" />
    </Column>
  );
}
