import { describe, expect, it } from "vitest";
import { pageMetadata, socialImage } from "./metadata";

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "About", description: "d", path: "/about/" });

  it("uses the 1200 x 630 social preview for Open Graph and Twitter", () => {
    expect(meta.openGraph?.images).toEqual([socialImage]);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: [socialImage] });
    expect(socialImage).toMatchObject({ width: 1200, height: 630 });
  });

  it("sets the canonical URL", () => {
    expect(meta.alternates?.canonical).toBe("https://gabrielgatbonton.com/about/");
  });
});
