import { describe, expect, it } from "vitest";
import { MAX_BODY_BYTES } from "./limits";
import { readBody } from "./request";

function event(body: string | undefined, options: { contentType?: string; base64?: boolean } = {}) {
  const headers: Record<string, string> = {};
  if (options.contentType !== undefined) headers["content-type"] = options.contentType;
  return {
    body,
    isBase64Encoded: options.base64 ?? false,
    headers,
  };
}

describe("readBody", () => {
  it("parses a JSON body", () => {
    expect(readBody(event('{"a":1}', { contentType: "application/json" }))).toEqual({
      kind: "ok",
      body: { a: 1 },
    });
  });

  it("accepts a charset on the content type", () => {
    expect(readBody(event("{}", { contentType: "application/json; charset=utf-8" })).kind).toBe("ok");
  });

  it("decodes a base64 body", () => {
    const body = Buffer.from('{"name":"José"}', "utf8").toString("base64");
    expect(readBody(event(body, { contentType: "application/json", base64: true }))).toEqual({
      kind: "ok",
      body: { name: "José" },
    });
  });

  it.each([undefined, "text/plain", "application/x-www-form-urlencoded"])(
    "rejects a content type of %j",
    (contentType) => {
      expect(readBody(event("{}", { contentType }))).toEqual({
        kind: "error",
        status: 415,
        error: "unsupported-media-type",
      });
    },
  );

  it("rejects a body over the size limit", () => {
    const body = JSON.stringify({ message: "a".repeat(MAX_BODY_BYTES) });
    expect(readBody(event(body, { contentType: "application/json" }))).toEqual({
      kind: "error",
      status: 413,
      error: "too-large",
    });
  });

  it("counts bytes, not characters", () => {
    const body = JSON.stringify({ message: "é".repeat(MAX_BODY_BYTES / 2) });
    expect(body.length).toBeLessThan(MAX_BODY_BYTES * 2);
    expect(readBody(event(body, { contentType: "application/json" }))).toMatchObject({ status: 413 });
  });

  it.each([undefined, "", "{not json"])("rejects a body of %j", (body) => {
    expect(readBody(event(body, { contentType: "application/json" }))).toEqual({
      kind: "error",
      status: 400,
      error: "bad-json",
    });
  });
});
