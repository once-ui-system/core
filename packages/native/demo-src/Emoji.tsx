import { useState } from "react";
import { Button, Column, EmojiPicker, Heading, Text } from "../src";

/** An icon for a new list: the picker inline, and in a sheet from a button. */
export function Emoji() {
  const [emoji, setEmoji] = useState("🌲");
  return (
    <Column fill background="page" padding="16" gap="16">
      <Heading textVariant="heading-strong-l">New list</Heading>
      <Text textVariant="display-default-m">{emoji}</Text>
      <EmojiPicker
        onSelect={setEmoji}
        trigger={<Button variant="secondary" label="Choose an icon" />}
      />
      <EmojiPicker
        onSelect={setEmoji}
        padding="12"
        radius="l"
        background="surface"
        border="neutral-alpha-weak"
      />
    </Column>
  );
}
