import { describe, expect, it } from "vitest";
import { LIMITS, MIN_ELAPSED_MS } from "./limits";
import { validate } from "./schema";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hello, I'd like to talk about a project.",
  website: "",
  elapsedMs: 12_000,
};

function withField(field: string, value: unknown) {
  return { ...valid, [field]: value };
}

function without(field: string) {
  return Object.fromEntries(Object.entries(valid).filter(([key]) => key !== field));
}

describe("validate", () => {
  it("accepts a valid submission and trims text fields", () => {
    const result = validate({ ...valid, name: "  Ada  ", email: " ada@example.com ", message: " Hi \n" });
    expect(result).toEqual({
      kind: "ok",
      data: { name: "Ada", email: "ada@example.com", message: "Hi" },
    });
  });

  it("accepts a submission without the honeypot field", () => {
    expect(validate(without("website")).kind).toBe("ok");
  });

  it("keeps line breaks in the message", () => {
    const result = validate(withField("message", "Line one\nLine two"));
    expect(result).toMatchObject({ kind: "ok", data: { message: "Line one\nLine two" } });
  });

  describe("required fields", () => {
    it.each(["name", "email", "message"])("rejects a missing %s", (field) => {
      expect(validate(without(field))).toEqual({ kind: "invalid", fields: [field] });
    });

    it.each(["name", "message"])("rejects a %s that is only whitespace", (field) => {
      expect(validate(withField(field, "   \n "))).toEqual({ kind: "invalid", fields: [field] });
    });

    it("rejects a missing elapsedMs", () => {
      expect(validate(without("elapsedMs"))).toEqual({ kind: "invalid", fields: ["elapsedMs"] });
    });

    it("lists every invalid field once", () => {
      expect(validate({ ...valid, name: "", email: "nope", message: "" })).toEqual({
        kind: "invalid",
        fields: ["name", "email", "message"],
      });
    });
  });

  describe("email", () => {
    it.each(["not-an-email", "a@", "@example.com", "a b@example.com", "ada@example"])(
      "rejects %s",
      (email) => {
        expect(validate(withField("email", email))).toEqual({ kind: "invalid", fields: ["email"] });
      },
    );

    it("rejects an address longer than the limit", () => {
      const email = `${"a".repeat(LIMITS.email - "@example.com".length + 1)}@example.com`;
      expect(validate(withField("email", email))).toEqual({ kind: "invalid", fields: ["email"] });
    });
  });

  describe("lengths", () => {
    it("accepts a name at the limit and rejects one over it", () => {
      expect(validate(withField("name", "a".repeat(LIMITS.name))).kind).toBe("ok");
      expect(validate(withField("name", "a".repeat(LIMITS.name + 1)))).toEqual({
        kind: "invalid",
        fields: ["name"],
      });
    });

    it("accepts a message at the limit and rejects one over it", () => {
      expect(validate(withField("message", "a".repeat(LIMITS.message))).kind).toBe("ok");
      expect(validate(withField("message", "a".repeat(LIMITS.message + 1)))).toEqual({
        kind: "invalid",
        fields: ["message"],
      });
    });

    it("measures length after trimming", () => {
      expect(validate(withField("name", ` ${"a".repeat(LIMITS.name)} `)).kind).toBe("ok");
    });
  });

  describe("name", () => {
    it.each(["Ada\r\nBcc: x@example.com", "Ada\nLovelace", "Ada\u0000"])(
      "rejects control characters (%j)",
      (name) => {
        expect(validate(withField("name", name))).toEqual({ kind: "invalid", fields: ["name"] });
      },
    );

    it("accepts non-Latin names", () => {
      expect(validate(withField("name", "José Rizal 李")).kind).toBe("ok");
    });
  });

  describe("honeypot", () => {
    it("flags a filled honeypot as spam", () => {
      expect(validate(withField("website", "https://spam.example"))).toEqual({ kind: "spam" });
    });

    it("flags spam before checking other fields", () => {
      expect(validate({ website: "x", name: "" })).toEqual({ kind: "spam" });
    });

    it("rejects a honeypot that isn't a string", () => {
      expect(validate(withField("website", 1))).toEqual({ kind: "invalid", fields: ["website"] });
    });
  });

  describe("elapsedMs", () => {
    it("flags a submission under the minimum as too fast", () => {
      expect(validate(withField("elapsedMs", MIN_ELAPSED_MS - 1))).toEqual({ kind: "too-fast" });
      expect(validate(withField("elapsedMs", 0))).toEqual({ kind: "too-fast" });
    });

    it("accepts a submission at the minimum", () => {
      expect(validate(withField("elapsedMs", MIN_ELAPSED_MS)).kind).toBe("ok");
    });

    it("accepts a very long time on the page", () => {
      expect(validate(withField("elapsedMs", 7 * 24 * 60 * 60 * 1000)).kind).toBe("ok");
    });

    it.each([-1, 1.5, "5000", null, Number.POSITIVE_INFINITY])("rejects %j", (elapsedMs) => {
      expect(validate(withField("elapsedMs", elapsedMs))).toEqual({
        kind: "invalid",
        fields: ["elapsedMs"],
      });
    });

    it("reports invalid fields before too fast", () => {
      expect(validate({ ...valid, email: "nope", elapsedMs: 10 })).toEqual({
        kind: "invalid",
        fields: ["email"],
      });
    });
  });

  describe("shape", () => {
    it.each([null, undefined, "text", 42, []])("rejects a body of %j", (body) => {
      expect(validate(body)).toEqual({ kind: "invalid", fields: [] });
    });

    it("rejects unknown fields", () => {
      expect(validate({ ...valid, cc: "x@example.com" })).toEqual({ kind: "invalid", fields: [] });
    });

    it.each(["name", "email", "message"])("rejects a non-string %s", (field) => {
      expect(validate(withField(field, 123))).toEqual({ kind: "invalid", fields: [field] });
    });
  });
});
