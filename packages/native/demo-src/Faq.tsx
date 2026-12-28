import { AccordionGroup, Column, Heading, Text } from "../src";

const ITEMS = [
  { title: "Can I bring my own rope?", content: "Yes, once staff have checked it at the desk." },
  {
    title: "How do I move a booking to another day?",
    content: "Open it from your bookings and pick a new time, up to two hours before it starts.",
    defaultOpen: true,
  },
  { title: "Is there parking?", content: "Twelve spaces behind the hall, free for climbers." },
  { title: "Do you rent shoes?", content: "Every size from 34 to 48." },
];

/** AccordionGroup in its four looks. */
export function Faq() {
  return (
    <Column fill background="page" padding="16" gap="24">
      {(["split", "cards", "lines", "outline"] as const).map((variant) => (
        <Column key={variant} fillWidth gap="8">
          <Heading textVariant="heading-strong-m">{variant}</Heading>
          <AccordionGroup items={ITEMS} variant={variant} />
        </Column>
      ))}
      <Text textVariant="body-default-s">End</Text>
    </Column>
  );
}
