import { useState } from "react";
import { Column, Combobox, Heading, TagInput } from "../src";

const DISHES = [
  { value: "flat-white", label: "Flat white", description: "Coffee" },
  { value: "flapjack", label: "Flapjack", description: "Bakery" },
  { value: "focaccia", label: "Focaccia", description: "Bakery" },
  { value: "filter", label: "Filter coffee", description: "Coffee" },
];

/** A menu item editor: a Combobox with suggestions open, and allergen tags. */
export function Inputs() {
  const [dish, setDish] = useState("F");
  return (
    <Column fill background="page" padding="16" gap="16">
      <Heading textVariant="heading-strong-l">New menu item</Heading>
      <Combobox label="Name" options={DISHES} value={dish} onValueChange={setDish} defaultOpen />
      <TagInput label="Allergens" defaultValue={["Gluten", "Milk", "Nuts"]} />
    </Column>
  );
}
