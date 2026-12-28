import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ToolList } from "./ToolList";

describe("ToolList", () => {
  const html = renderToStaticMarkup(
    <ToolList tools={[{ name: "React", icon: "react" }, { name: "AWS" }]} />,
  );
  const [react, aws] = html.match(/<li.*?<\/li>/g) ?? [];

  it("shows a decorative single-color icon beside a visible name", () => {
    expect(react).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(react).toMatch(/<svg[^>]*fill="currentColor"/);
    expect(react).toMatch(/<path d="M/);
    expect(react).not.toContain("<title>");
    expect(react).toMatch(/<\/svg>React<\/li>/);
  });

  it("shows the name alone when a tool has no icon", () => {
    expect(aws).not.toContain("<svg");
    expect(aws).toContain("AWS");
  });
});
