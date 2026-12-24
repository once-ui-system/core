import { blockCategories } from "@/app/(blocks)/blocks/components/blockMeta";
import { getPages } from "@/app/utils/utils";
import { baseURL } from "@/resources";

export default async function sitemap() {
  const contentPages = getPages(["src", "content"])
    .filter((post) => !post.metadata.noindex)
    .map((post) => ({
      url: `${baseURL}/${post.slug}`,
      lastModified: post.metadata.updatedAt || new Date().toISOString(),
    }));

  const staticPages = [{ url: baseURL, lastModified: new Date().toISOString() }];

  const blockPages = blockCategories().map((category) => ({
    url: `${baseURL}/blocks/${category}`,
    lastModified: new Date().toISOString(),
  }));

  return [...staticPages, ...contentPages, ...blockPages];
}
