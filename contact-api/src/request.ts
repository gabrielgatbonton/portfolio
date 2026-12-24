import { MAX_BODY_BYTES, type ContactErrorCode } from "./limits";

/** The parts of an API Gateway HTTP API (payload 2.0) event this function reads. */
export type HttpApiEvent = {
  body?: string;
  isBase64Encoded: boolean;
  /** HTTP APIs lower-case header names. */
  headers: Record<string, string | undefined>;
};

export type ReadResult =
  | { kind: "ok"; body: unknown }
  | { kind: "error"; status: 400 | 413 | 415; error: ContactErrorCode };

export function readBody(event: HttpApiEvent): ReadResult {
  const contentType = event.headers["content-type"]?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return { kind: "error", status: 415, error: "unsupported-media-type" };
  }

  const raw = Buffer.from(event.body ?? "", event.isBase64Encoded ? "base64" : "utf8");
  if (raw.byteLength > MAX_BODY_BYTES) {
    return { kind: "error", status: 413, error: "too-large" };
  }

  try {
    return { kind: "ok", body: JSON.parse(raw.toString("utf8")) };
  } catch {
    return { kind: "error", status: 400, error: "bad-json" };
  }
}
