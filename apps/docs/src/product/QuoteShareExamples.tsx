"use client";

import { Column, QuoteShare, type QuoteShareAction, Text } from "@once-ui-system/core";

const actions: QuoteShareAction[] = [
  {
    label: "Send by email",
    icon: "send",
    href: ({ text, url }) =>
      `mailto:?subject=${encodeURIComponent("A quote for you")}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
  },
];

export function QuoteShareExample() {
  return (
    <>
      <Column id="quote-share-example" gap="16" maxWidth="xs" padding="24">
        <Text variant="body-default-l">
          A design system is a set of decisions that nobody has to make twice. The colour of a
          border, the space under a heading, the way a menu closes: each was argued over once, and
          then written down.
        </Text>
        <Text variant="body-default-l">
          What is left is the part that was always the point, which is what you wanted to say.
        </Text>
      </Column>
      <QuoteShare target="#quote-share-example" author="Once UI" actions={actions} />
    </>
  );
}
