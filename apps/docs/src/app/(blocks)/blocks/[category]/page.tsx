import { Meta, Schema } from "@once-ui-system/core";
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "@once-ui-system/core/next";
import type { Metadata } from "next";
import { baseURL } from "@/resources";
import { blockCategories, findCategoryGroupTitle, findCategoryMeta } from "../components/blockMeta";
import { BlocksClient } from "./client";

type Params = {
  params: Promise<{ category: string }>;
};

/** `quickStart` → `Quick Start`. */
const formatCategoryName = (name: string) =>
  name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase())
    .trim();

const describe = (category: string) =>
  category === "quickStart"
    ? "Start your next project with fully customizable, copy-paste sections and components."
    : `Implement beautiful ${formatCategoryName(category)} UI in minutes with copy-paste code. Built with Next.js and Once UI.`;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const metadata = Meta.generate({
    baseURL,
    title: `${formatCategoryName(category)} – Once UI Blocks`,
    description: describe(category),
    path: `/blocks/${category}`,
  });
  // The generated card's size, so link previews can lay it out before it loads.
  const openGraph = {
    ...metadata.openGraph,
    images: metadata.openGraph.images.map((image) => ({
      ...image,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    })),
  };
  return { ...metadata, openGraph, alternates: { canonical: metadata.openGraph.url } };
}

/** Every category the catalogue links to, so the whole surface is static. */
export async function generateStaticParams() {
  return blockCategories().map((category) => ({ category }));
}

export default async function BlocksPage({ params }: Params) {
  const { category } = await params;
  const meta = findCategoryMeta(category);
  const title = meta?.label ?? formatCategoryName(category);
  const groupTitle = findCategoryGroupTitle(category);
  return (
    <>
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={`${formatCategoryName(category)} – Once UI Blocks`}
        description={describe(category)}
        path={`/blocks/${category}`}
      />
      {/* The intro is drawn on the server, as the gallery's loading state, so
          the h1 and the category's description are in the HTML before the
          client-only gallery (with its own header) replaces it. */}
      <BlocksClient
        category={category}
        intro={{
          title,
          description: meta?.description ?? describe(category),
          breadcrumbs:
            category === "quickStart"
              ? undefined
              : [
                  { label: "Blocks", href: "/blocks/quickStart" },
                  ...(groupTitle ? [{ label: groupTitle }] : []),
                  { label: title },
                ],
        }}
      />
    </>
  );
}
