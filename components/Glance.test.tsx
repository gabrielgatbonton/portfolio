import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Glance } from "./Glance";

const html = renderToStaticMarkup(
  <Glance
    glance={{
      start: "Three logins.",
      did: "Built one app.",
      results: [
        { label: "Logins", before: "3", after: "1" },
        { label: "Daily users", after: "about 20" },
      ],
      role: "Lead developer.",
    }}
  />,
);
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("Glance", () => {
  it("shows the starting point, what I did, the results and my role, in that order", () => {
    expect(text).toMatch(
      /At a glance.*Starting point Three logins\..*What I did Built one app\..*Results.*My role Lead developer\./,
    );
  });

  it("says before and after as text, not only with color or an arrow", () => {
    expect(text).toMatch(/Logins Before 3 .*After 1 /);
  });

  it("hides the arrow from screen readers", () => {
    expect(html).toMatch(/<span aria-hidden="true"[^>]*>→<\/span>/);
  });

  it("shows only the value when there is no before", () => {
    expect(text).toContain("Daily users about 20");
    expect(text.match(/Before/g)).toHaveLength(1);
  });
});
