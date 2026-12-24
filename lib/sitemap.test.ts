import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";

const ORIGIN = "https://gabrielgatbonton.com";

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("lists every page in app/ and every case study, with trailing slashes", () => {
    const pages = fs
      .readdirSync(path.join(process.cwd(), "app"), { recursive: true, encoding: "utf8" })
      .filter((file) => path.basename(file) === "page.tsx")
      .map((file) => path.dirname(file).replaceAll(path.sep, "/"))
      .filter((dir) => !dir.includes("["))
      .map((dir) => (dir === "." ? `${ORIGIN}/` : `${ORIGIN}/${dir}/`));
    const studies = fs
      .readdirSync(path.join(process.cwd(), "content/case-studies"))
      .map((file) => `${ORIGIN}/case-studies/${path.basename(file, ".mdx")}/`);

    expect([...urls].sort()).toEqual([...pages, ...studies].sort());
  });
});
