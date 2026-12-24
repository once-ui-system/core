/** @type {import('next').NextConfig} */
import withMDX from "@next/mdx";
import {
  movedPageRedirects,
  prefixMoveRedirects,
  retiredPageRedirects,
  retiredSectionRedirects,
} from "./src/resources/redirects.js";
import { basePath, versionRewrites } from "./src/resources/versions.data.js";

const withMDXConfig = withMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

const nextConfig = {
  // A version other than the stable one is served under its path on the
  // stable site (docs.once-ui.com/beta) once that site mounts it with the
  // rewrites below; until then it is at the root of its own origin, with no
  // basePath. See src/resources/versions.data.js.
  basePath: basePath || undefined,
  env: { NEXT_PUBLIC_DOCS_BASE_PATH: basePath },
  async rewrites() {
    return { beforeFiles: versionRewrites() };
  },
  // Exclude workspace source files and cache from build output
  outputFileTracingExcludes: {
    "*": [
      ".next/cache/**/*",
      "../../packages/core/src/**/*",
      "../../packages/core/node_modules/**/*",
      "../../packages/core/.next/**/*",
      "../../packages/core/scripts/**/*",
      "../../packages/core/tsconfig*.json",
      "../../packages/fx/src/**/*",
      "../../packages/fx/node_modules/**/*",
      "../../packages/blocks/src/**/*",
      "../../packages/blocks/node_modules/**/*",
      "../../packages/**/*.md",
    ],
  },
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: [
    "next-mdx-remote",
    "@once-ui-system/core",
    "@once-ui-system/fx",
    "@once-ui-system/blocks",
  ],
  experimental: {
    serverMinification: true,
    serverActions: {
      bodySizeLimit: "2mb",
    },
    // Optimize package imports for react-icons
    optimizePackageImports: ["react-icons"],
  },
  // Configure image optimization
  images: {
    // Vercel bills every (source, width, format) the optimizer has not cached
    // as a transformation plus a cache write. Next's default re-transforms
    // each one after 4 hours and offers 15 widths. Our sources never change
    // under the same URL (uploads get new names, public files ride a new
    // deploy; a stale one can be cleared with `vercel cache invalidate
    // --srcimg`), so a month-long cache and ten widths are safe, as on Aveiro.
    minimumCacheTTL: 2678400, // 31 days
    deviceSizes: [640, 828, 1200, 1920, 2560],
    imageSizes: [32, 64, 128, 256, 384],
    ...(basePath && {
      loader: "custom",
      loaderFile: "./src/resources/imageLoader.js",
    }),
    formats: ["image/avif", "image/webp"],
    // Next 16 only accepts a local src without a query string unless this is
    // set, and setting it replaces that default, so the first entry restates
    // it. The second lets the live OgCard demos load their images through the
    // OG proxy route (`/api/og/proxy?url=…`), which next/image otherwise
    // refuses.
    localPatterns: [{ pathname: "**", search: "" }, { pathname: "/api/og/proxy" }],
    // Only the remote images the docs show. Any https host would let anyone
    // make the optimizer fetch and decode their file. OG demos go through
    // the local /api/og/proxy pattern above.
    remotePatterns: [
      // Noto emoji used by the Reactions demos.
      { protocol: "https", hostname: "fonts.gstatic.com", pathname: "/s/e/notoemoji/**" },
    ],
  },

  // Logos and images in public/ change rarely and keep their names, so let
  // browsers and the CDN reuse them for a day and revalidate in the background
  // for a week instead of the default no-cache on every page view.
  async headers() {
    const cache = [
      { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
    ];
    return [
      { source: "/trademarks/:path*", headers: cache },
      { source: "/images/:path*", headers: cache },
    ];
  },

  // Add redirects from /docs/slug to /slug
  async redirects() {
    return [
      // Pages that moved within the docs. See src/resources/redirects.js.
      ...movedPageRedirects,
      // Whole sections that moved. See prefixMoves.
      ...prefixMoveRedirects,
      // Pages retired in favour of an off-site canonical source.
      ...retiredPageRedirects,
      // Retired product quick-starts. See retiredSections.
      ...retiredSectionRedirects,
      {
        source: "/docs/:slug*",
        destination: "/:slug*",
        permanent: true,
      },
    ];
  },
};

export default withMDXConfig(nextConfig);
