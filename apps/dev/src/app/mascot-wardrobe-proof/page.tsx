"use client";

import { Column, Grid, Heading, Mascot, Text, WARDROBE } from "@once-ui-system/core";

const looks = [
  { color: "#ff7a1a", roundness: 0.2, aspect: 1.1 },
  { color: "#5ab8ff", roundness: 1, aspect: 1 },
  { color: "#3fbf6f", roundness: 0.6, aspect: 1.3 },
] as const;

export default function Page() {
  return (
    <Column padding="32" gap="32" background="page">
      <Heading variant="heading-strong-l">Mascot trade wardrobe</Heading>
      <Grid columns="6" gap="16" m={{ columns: "3" }}>
        {WARDROBE.map((piece, index) => {
          const look = looks[index % looks.length];
          return (
            <Column
              key={piece}
              horizontal="center"
              gap="8"
              padding="12"
              radius="l"
              border="neutral-alpha-weak"
              data-piece={piece}
            >
              <Mascot
                accessory={piece}
                accessoryMark="HS"
                seed={piece}
                canonical={false}
                {...look}
                lookAt="center"
                style={{ width: 120, height: 120 }}
              />
              <Text variant="label-default-s">{piece}</Text>
            </Column>
          );
        })}
      </Grid>
      <Heading variant="heading-strong-m">Brand picks</Heading>
      <Grid columns="3" gap="16" data-brand>
        <Mascot
          accessory={["cap", "box"]}
          accessoryMark="HS"
          accessoryColor={{ cap: "#ff7a1a", box: "#c98b4f" }}
          color="#ff7a1a"
          roundness={0.15}
          lookAt="center"
          style={{ width: 200, height: 200 }}
        />
        <Mascot
          accessory={["chefHat", "apron", "cup"]}
          accessoryMark="FJ"
          accessoryColor={{ apron: "#2b6cb0", cup: "#2b6cb0" }}
          color="#f6c453"
          lookAt="center"
          style={{ width: 200, height: 200 }}
        />
        <Mascot
          accessory={["glasses", "laptop", "badge"]}
          accessoryMark="E"
          color="#7c5cff"
          roundness={0.5}
          lookAt="center"
          style={{ width: 200, height: 200 }}
        />
      </Grid>
    </Column>
  );
}
