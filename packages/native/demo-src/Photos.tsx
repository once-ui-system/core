import { useState } from "react";
import { Column, Grid, Heading, Media, PhotoViewer, Text } from "../src";

// Flat artwork so the demo needs no network: dusk scenes for Fjell Vans.
const scene = (sky: string, hill: string, sun: string) =>
  `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="${sky}"/><circle cx="118" cy="40" r="14" fill="${sun}"/><path d="M0 90 L40 56 L70 80 L104 48 L160 94 V120 H0Z" fill="${hill}"/></svg>`,
  )}`;

const PHOTOS = [
  {
    src: scene("#2b3a55", "#141c2b", "#f2b25c"),
    alt: "Van parked by the fjord at dusk",
    title: "Nomad at the fjord",
    caption: "Sleeps 2 · solar roof · from 95 € a night",
  },
  {
    src: scene("#5b3a55", "#24162b", "#f28c5c"),
    alt: "Camp on the ridge",
    title: "Camp on the ridge",
    caption: "Awning out, table for two",
  },
  {
    src: scene("#24524a", "#0f2420", "#e8d27a"),
    alt: "Forest road at sunrise",
    title: "Forest road",
    caption: "Pickup in Bergen",
  },
  { src: scene("#3d4a6b", "#1b2236", "#f0c27a"), alt: "Lake at night", title: "Lake at night" },
];

/** A rental's photo grid; a tap opens the PhotoViewer. `open` starts it open. */
export function Photos({ open }: { open?: boolean }) {
  const [index, setIndex] = useState<number | null>(open ? 0 : null);
  return (
    <Column fill background="page" padding="16" gap="16">
      <Column gap="4">
        <Heading textVariant="heading-strong-l">Fjell Vans · Nomad</Heading>
        <Text onBackground="neutral-weak">4 photos</Text>
      </Column>
      <Grid columns={2} gap="8">
        {PHOTOS.map((photo, i) => (
          <Media
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            aspectRatio="4 / 3"
            radius="m"
            onPress={() => setIndex(i)}
          />
        ))}
      </Grid>
      {index !== null && (
        <PhotoViewer items={PHOTOS} defaultIndex={index} onClose={() => setIndex(null)} />
      )}
    </Column>
  );
}
