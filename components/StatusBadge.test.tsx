import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STATUSES } from "@/lib/content-schema";
import { StatusBadge, StatusKey } from "./StatusBadge";

const textOf = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

describe("StatusBadge", () => {
  it("always shows the word, not only a color", () => {
    const words = STATUSES.map((s) => textOf(renderToStaticMarkup(<StatusBadge status={s} />)));
    expect(words).toEqual(["Live", "Built", "In testing", "To build"]);
  });
});

describe("StatusKey", () => {
  const html = renderToStaticMarkup(<StatusKey />);

  it("explains the three statuses in use", () => {
    expect(textOf(html)).toBe(
      "Live: in use today. In testing: being tried out, not in production. Built: finished, not deployed yet.",
    );
  });

  it("gives each one its matching decorative dot", () => {
    const dots = html.match(/<span aria-hidden="true"[^>]*>/g) ?? [];
    expect(dots.map((d) => d.match(/bg-status-([a-z]+)/)?.[1])).toEqual(["live", "testing", "built"]);
  });
});

describe("status colors", () => {
  const css = fs.readFileSync("app/globals.css", "utf8");
  // The first :root block is light mode, the second is dark mode.
  const themes = [...css.matchAll(/:root \{([^}]*)\}/g)].map((m) => m[1]);

  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  it.each([
    ["light", 0],
    ["dark", 1],
  ] as const)("has at least 4.5:1 text contrast in %s mode", (_name, index) => {
    const token = (name: string) => {
      const hex = themes[index]?.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1];
      expect(hex, `--${name}`).toBeDefined();
      return hex!;
    };
    for (const status of ["live", "testing", "built"]) {
      const ratio = contrast(token(`status-${status}`), token(`status-${status}-soft`));
      expect(ratio, status).toBeGreaterThanOrEqual(4.5);
    }
  });
});
