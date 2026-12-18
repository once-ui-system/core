import { Carousel, Column, Heading, Text } from "../src";

// Flat artwork so the demo needs no network: three dusk scenes for Fjell Vans.
const scene = (sky: string, hill: string, sun: string) =>
  `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="${sky}"/><circle cx="118" cy="34" r="14" fill="${sun}"/><path d="M0 70 L40 42 L70 62 L104 36 L160 72 V90 H0Z" fill="${hill}"/></svg>`,
  )}`;

const PHOTOS = [
  { slide: scene("#2b3a55", "#141c2b", "#f2b25c"), alt: "Van parked by the fjord at dusk" },
  { slide: scene("#5b3a55", "#24162b", "#f28c5c"), alt: "Camp on the ridge" },
  { slide: scene("#24524a", "#0f2420", "#e8d27a"), alt: "Forest road at sunrise" },
];

/** A rental's photos: a Carousel with bars, and one with thumbnails. */
export function Gallery() {
  return (
    <Column fill background="page" padding="16" gap="24">
      <Column gap="4">
        <Heading textVariant="heading-strong-l">Fjell Vans · Nomad</Heading>
        <Text onBackground="neutral-weak">Sleeps 2 · from 95 € a night</Text>
      </Column>
      <Carousel items={PHOTOS} />
      <Carousel items={PHOTOS} indicator="thumbnail" controls defaultIndex={1} />
    </Column>
  );
}
