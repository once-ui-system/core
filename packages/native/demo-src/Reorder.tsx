import { useState } from "react";
import { Column, Heading, Icon, Row, Sortable, SortableHandle, SortableItem, Text } from "../src";

const SECTIONS = {
  breakfast: { name: "Breakfast", count: "8 items", icon: "coffee" },
  starters: { name: "Starters", count: "6 items", icon: "leaf" },
  mains: { name: "Mains", count: "11 items", icon: "food" },
  desserts: { name: "Desserts", count: "5 items", icon: "star" },
  drinks: { name: "Drinks", count: "14 items", icon: "sparkle" },
} as const;

type Id = keyof typeof SECTIONS;

/** A menu's sections in the order guests see them, reordered by their grips. */
export function Reorder() {
  const [rows, setRows] = useState<Id[]>(["breakfast", "starters", "mains", "desserts", "drinks"]);
  return (
    <Column fill background="page" padding="16" gap="16">
      <Column gap="4">
        <Heading textVariant="heading-strong-l">Halden & Co · Menu</Heading>
        <Text onBackground="neutral-weak">Drag a section to change the order guests see.</Text>
      </Column>
      <Sortable
        items={rows}
        handle
        label="Menu sections"
        onReorder={(next) => setRows(next as Id[])}
      >
        {rows.map((id) => {
          const section = SECTIONS[id];
          return (
            <SortableItem key={id} id={id} label={section.name}>
              <Row
                background="surface"
                border="neutral-alpha-weak"
                radius="l"
                paddingY="12"
                paddingLeft="16"
                paddingRight="8"
                gap="12"
                vertical="center"
              >
                <Icon name={section.icon} size="s" onBackground="neutral-weak" />
                <Column flex={1}>
                  <Text textVariant="label-strong-m">{section.name}</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {section.count}
                  </Text>
                </Column>
                <SortableHandle />
              </Row>
            </SortableItem>
          );
        })}
      </Sortable>
    </Column>
  );
}
