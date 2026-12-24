import { readFileSync } from "node:fs";
import path from "node:path";
import { getPages } from "@/app/utils/utils";
import { baseURL, schema } from "@/resources";
import { catalog } from "@/resources/catalog";

const STATIC_MARKDOWN: Record<string, string> = {};

/**
 * `<ComponentGallery groups={[…]} />` draws tiles in the browser; an agent that
 * asks for Markdown would see only the tag. Write each tile as a link instead,
 * with the page's title and the tile's one line.
 */
function expandGalleries(content: string): string {
  const titles = new Map(
    getPages().map((doc) => [doc.slug, doc.navLabel || doc.metadata.title] as const),
  );
  return content.replace(
    /<ComponentGallery\s+groups=\{\[([^\]]*)\]\}\s*\/>/g,
    (_, list: string) => {
      const ids = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      return catalog
        .filter((group) => ids.includes(group.id))
        .flatMap((group) =>
          group.items
            .filter((item) => titles.has(item.slug))
            .map((item) => `- [${titles.get(item.slug)}](/${item.slug}): ${item.blurb}`),
        )
        .join("\n");
    },
  );
}

export function getMarkdownForPath(pathname: string): string | null {
  const normalized =
    pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;

  if (normalized === "/") {
    const llmsPath = path.join(process.cwd(), "public", "llms.txt");
    return readFileSync(llmsPath, "utf8");
  }

  if (STATIC_MARKDOWN[normalized]) {
    return STATIC_MARKDOWN[normalized];
  }

  const slug = normalized.slice(1);
  if (!slug) return null;

  const page = getPages().find((doc) => doc.slug === slug);
  if (!page) return null;

  const lines = [
    `# ${page.metadata.title}`,
    "",
    page.metadata.summary ? `> ${page.metadata.summary}` : null,
    page.metadata.updatedAt ? `Updated: ${page.metadata.updatedAt}` : null,
    "",
    expandGalleries(page.content).trim(),
  ].filter((line): line is string => line != null && line !== "");

  return `${lines.join("\n")}\n`;
}
