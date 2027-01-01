import { Button, Column, Heading, Row, StyleScope, Text } from "@once-ui-system/core";

const IVORY = { dark: "#F6E7C4" };
const Sample = ({ id }: { id: string }) => (
  <Column data-testid={id} gap="12" padding="24" background="page" radius="l" border>
    <Heading variant="heading-strong-l">A quiet room by the lake</Heading>
    <span data-plain>Text with no colour of its own</span>
    <Text onBackground="neutral-strong">Strong</Text>
    <Text onBackground="neutral-weak">Weak</Text>
    <Row gap="8">
      <Button label="Book a stay" />
      <Button variant="secondary" label="See the rooms" />
    </Row>
  </Column>
);

/** `ink`: the strongest text colour and the contrast button, from a StyleScope. */
export default function InkProof() {
  return (
    <Column fillWidth gap="16" padding="32">
      <StyleScope config={{ theme: "dark", solid: "contrast" }}>
        <Sample id="default" />
      </StyleScope>
      <StyleScope config={{ theme: "dark", solid: "contrast", ink: IVORY }}>
        <Sample id="dark" />
        <StyleScope config={{ theme: "light" }}>
          <Sample id="light-in-dark" />
        </StyleScope>
      </StyleScope>
      <StyleScope config={{ theme: "light", solid: "contrast", ink: { light: "#1B2A4A" } }}>
        <Sample id="light" />
      </StyleScope>
      <StyleScope config={{ solid: "color", ink: IVORY, theme: "dark" }}>
        <Sample id="dark-color-solid" />
      </StyleScope>
      <StyleScope config={{ ink: { dark: "#F6E7C4", light: "#1B2A4A" } }}>
        <Sample id="follows-page" />
      </StyleScope>
    </Column>
  );
}
