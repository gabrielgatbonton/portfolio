import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DECISION_TABLE_INTRO, DecisionTable } from "./DecisionTable";

const table = (
  <table>
    <thead>
      <tr>
        <th>Decision</th>
        <th>Chosen</th>
        <th>Not chosen</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Caching</td>
        <td>Short caches</td>
        <td>A shared cache</td>
      </tr>
    </tbody>
  </table>
);

describe("DecisionTable", () => {
  const html = renderToStaticMarkup(<DecisionTable>{table}</DecisionTable>);

  it("shows the intro line", () => {
    expect(html).toContain(DECISION_TABLE_INTRO.replace("'", "&#x27;").replace("'", "&#x27;"));
  });

  it("marks only the chosen body cell, with a screen reader label", () => {
    expect(html).toContain('<td class="chosen">');
    expect(html.match(/class="chosen"/g)).toHaveLength(1);
    expect(html).toMatch(/<td class="chosen">.*<span class="sr-only">Chosen: <\/span>Short caches<\/td>/);
    expect(html).toContain("<th>Chosen</th>");
  });
});
