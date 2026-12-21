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

function Thumbnail({ slug, title }: { slug: string; title: string }) {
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
            sizes="(max-width: 768px) 50vw, 320px"
          />
        </Column>
      ))}
    </Column>
  );
}

function Group({ group }: { group: CatalogGroup }) {
  return (
    <Grid fillWidth columns="3" gap="12" m={{ columns: "2" }} s={{ columns: "1" }}>
      {group.items.map(({ slug, blurb }) => {
        const facts = factsOf(slug);
        if (!facts) return null;
        return (
          <Card
            key={slug}
            href={`/${slug}`}
            direction="column"
            radius="l"
            padding="4"
            gap="4"
            fillWidth
            background="surface"
            border
          >
            <Thumbnail slug={slug} title={facts.title} />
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
      })}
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
