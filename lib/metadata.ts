import type { Metadata } from "next";
import { site } from "./site";

/** Social preview made by `pnpm images` from the square portrait. */
export const socialImage = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "Gabriel Gatbonton, with the headline: I came to build software. I stayed to design the cloud it runs on.",
} as const;

type PageMetadata = {
  /** Omit on the home page, which uses the site title. */
  title?: string;
  description: string;
  /** Root-relative path with a trailing slash, e.g. /about/ */
  path: `/${string}`;
};

/**
 * Canonical, Open Graph and Twitter tags for one page.
 * Every page calls this because Next.js replaces nested fields such as
 * `openGraph` instead of merging them with the layout's.
 */
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  const url = new URL(path, site.url).href;
  const socialTitle = title ?? `${site.name} · ${site.role}`;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: socialTitle,
      description,
      url,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
