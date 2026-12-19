import { useState } from "react";
import { ColorPicker, Column, Heading, Text } from "../src";

/** A brand colour setting: the ColorPicker in a panel, with the alpha track. */
export function Colors() {
  const [color, setColor] = useState("#2f6f5e");
  return (
    <Column fill background="page" padding="16" gap="16">
      <Column gap="4">
        <Heading textVariant="heading-strong-l">Fjell · Brand colour</Heading>
        <Text onBackground="neutral-weak">{color}</Text>
      </Column>
      <Column background="surface" border="neutral-alpha-weak" radius="l" padding="16">
        <ColorPicker
          value={color}
          onValueChange={setColor}
          supportAlpha
          swatches={["#2f6f5e", "#e2b04a", "#c2563a", "#1d2b3a"]}
        />
      </Column>
    </Column>
  );
}
