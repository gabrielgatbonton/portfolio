// Shared by the Lambda and the contact form. No imports, so the form can use
// it without pulling Zod into the browser bundle.

/** Maximum lengths after trimming. 254 is the longest valid email address. */
export const LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
} as const;

/** Faster than this is probably a bot. Measured in the browser. */
export const MIN_ELAPSED_MS = 3000;

/** A full message is well under this, even in a multi-byte script. */
export const MAX_BODY_BYTES = 16 * 1024;

/** Fields the form sends. `website` is the honeypot: people leave it empty. */
export type ContactRequest = {
  name: string;
  email: string;
  message: string;
  website?: string;
  elapsedMs: number;
};

export type ContactErrorCode =
  | "invalid"
  | "too-fast"
  | "bad-json"
  | "too-large"
  | "unsupported-media-type"
  | "send-failed";

/** Every response body. The API never answers 403 or 404 (see infra/site/cloudfront.tf). */
export type ContactResponse =
  | { ok: true }
  | { ok: false; error: ContactErrorCode; fields?: string[] };
