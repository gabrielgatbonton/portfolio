import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // Static export only: the site is served from S3 behind CloudFront.
  output: "export",
  // Emit /path/index.html so the CloudFront viewer-request rewrite stays simple.
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  options: {
    // String names so the plugins work under Turbopack.
    // remark-mdx-frontmatter turns YAML frontmatter into `export const frontmatter`.
    remarkPlugins: ["remark-gfm", "remark-frontmatter", "remark-mdx-frontmatter"],
  },
});

export default withMDX(nextConfig);
