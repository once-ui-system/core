import fs from "node:fs";
import path from "node:path";
import { Card, Column, Grid, Icon, Media, Row, Tag, Text } from "@once-ui-system/core";
import frontMatter from "front-matter";
import { type CatalogGroup, catalog, thumbStem } from "@/resources/catalog";

const CONTENT = path.join(process.cwd(), "src", "content");
const THUMBS = path.join(process.cwd(), "public", "images", "docs", "catalog");

interface PageFacts {
  title: string;
  navTag?: string;
}

function factsOf(slug: string): PageFacts | null {
  const file = path.join(CONTENT, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { attributes } = frontMatter(fs.readFileSync(file, "utf8")) as {
    attributes: Record<string, string | undefined>;
  };
  return {
    title: attributes.navLabel || attributes.title || slug.split("/").pop() || slug,
    navTag: attributes.navTag,
  };
}

const hasThumb = (stem: string) => fs.existsSync(path.join(THUMBS, `${stem}-dark.jpg`));

function Thumbnail({ slug, title, sizes }: { slug: string; title: string; sizes: string }) {
  const stem = thumbStem(slug);
  if (!hasThumb(stem)) {
    return (
      <Row fillWidth aspectRatio="16 / 10" center background="neutral-alpha-weak" radius="m">
        <Icon name={"components"} size="l" onBackground="neutral-weak" />
      </Row>
    );
  }
  return (
    <Column fillWidth radius="m" overflow="hidden" border>
      {(["dark", "light"] as const).map((theme) => (
        <Column key={theme} fillWidth showIn={theme}>
          <Media
            src={`/images/docs/catalog/${stem}-${theme}.jpg`}
            alt={`${title} preview`}
            aspectRatio="16 / 10"
            sizes={sizes}
          />
        </Column>
      ))}
    </Column>
  );
}

/** One tile: the rendered preview, then the name, its tag and the blurb. */
function Tile({ slug, blurb, sizes }: { slug: string; blurb: string; sizes: string }) {
  const facts = factsOf(slug);
  if (!facts) return null;
  return (
    <Card
      href={`/${slug}`}
      direction="column"
      radius="l"
      padding="4"
      gap="4"
      fillWidth
      background="surface"
      border
    >
      <Thumbnail slug={slug} title={facts.title} sizes={sizes} />
      <Column fillWidth gap="2" paddingX="12" paddingTop="8" paddingBottom="12">
        <Row gap="8" vertical="center">
          <Text textVariant="label-strong-m" onBackground="neutral-strong">
            {facts.title}
          </Text>
          {facts.navTag && facts.navTag !== "Update" && (
            <Tag size="s" tone={facts.navTag === "Preview" ? "info" : "brand"}>
              {facts.navTag}
            </Tag>
          )}
        </Row>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {blurb}
        </Text>
      </Column>
    </Card>
  );
}

function Group({ group }: { group: CatalogGroup }) {
  if (group.featured) {
    // The group that shows what ships: its lead across the row, the rest two
    // to a row, from thumbnails rendered at twice the size.
    const [lead, ...rest] = group.items;
    return (
      <Column fillWidth gap="12">
        {lead && <Tile {...lead} sizes="(max-width: 768px) 100vw, 720px" />}
        <Grid fillWidth columns="2" gap="12" s={{ columns: "1" }}>
          {rest.map((item) => (
            <Tile key={item.slug} {...item} sizes="(max-width: 768px) 100vw, 360px" />
          ))}
        </Grid>
      </Column>
    );
  }
  return (
    <Grid fillWidth columns="3" gap="12" m={{ columns: "2" }} s={{ columns: "1" }}>
      {group.items.map((item) => (
        <Tile key={item.slug} {...item} sizes="(max-width: 768px) 50vw, 320px" />
      ))}
    </Grid>
  );
}

/**
 * Catalog groups as tile grids, one tile per page with its rendered preview.
 * The page around it writes the headings, so they reach the page outline.
 */
export function ComponentGallery({ groups }: { groups: string[] }) {
  return (
    <Column fillWidth gap="24" marginTop="8" marginBottom="24">
      {catalog
        .filter((group) => groups.includes(group.id))
        .map((group) => (
          <Group key={group.id} group={group} />
        ))}
    </Column>
  );
}
