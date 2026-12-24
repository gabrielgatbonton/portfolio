"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { LIMITS, type ContactResponse } from "@/contact-api/src/limits";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string; fields: string[]; offerEmail: boolean };

const fieldLabels: Record<string, string> = { name: "name", email: "email", message: "message" };

const linkClass = "text-accent underline underline-offset-[3px]";

const inputClass =
  "mt-1.5 block w-full rounded-md border border-field-border bg-background px-3 py-2 text-foreground " +
  "aria-[invalid=true]:border-red-700 dark:aria-[invalid=true]:border-red-400";

// False in the static HTML, true once React has hydrated. Until then the form
// can't submit, so it never falls back to a native GET with the message in the URL.
const noSubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

/** Anything that isn't our JSON (an HTML error page, a proxy error) counts as a failure. */
async function readResponse(response: Response): Promise<ContactResponse | null> {
  if (!response.headers.get("content-type")?.includes("application/json")) return null;
  try {
    const body: unknown = await response.json();
    return typeof body === "object" && body !== null && "ok" in body ? (body as ContactResponse) : null;
  } catch {
    return null;
  }
}

function errorStatus(status: number, body: ContactResponse | null): Status {
  const error = body && !body.ok ? body : null;

  if (error?.error === "too-fast") {
    return {
      kind: "error",
      message: "That was quicker than I expected. Please wait a few seconds, then send it again.",
      fields: [],
      offerEmail: false,
    };
  }
  if (error?.error === "invalid" && error.fields?.length) {
    const names = error.fields.map((field) => fieldLabels[field] ?? field).join(", ");
    return { kind: "error", message: `Please check: ${names}.`, fields: error.fields, offerEmail: false };
  }
  if (error?.error === "too-large") {
    return { kind: "error", message: "Your message is too long.", fields: ["message"], offerEmail: false };
  }
  if (status === 429) {
    return {
      kind: "error",
      message: "A lot of messages are coming in right now. Please try again in a minute.",
      fields: [],
      offerEmail: true,
    };
  }
  return {
    kind: "error",
    message: "Something went wrong and your message wasn't sent.",
    fields: [],
    offerEmail: true,
  };
}

export function ContactForm({ email }: { email: string }) {
  const hydrated = useHydrated();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(0);
  const result = useRef<HTMLParagraphElement>(null);

  // Time on the page starts when the form becomes usable.
  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  // Move focus to the outcome so screen readers announce it.
  useEffect(() => {
    if (status.kind === "sent" || status.kind === "error") result.current?.focus();
  }, [status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ kind: "sending" });

    let next: Status;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
          elapsedMs: Math.round(performance.now() - startedAt.current),
        }),
      });
      const body = await readResponse(response);
      if (response.ok && body?.ok) {
        form.reset();
        startedAt.current = performance.now();
        next = { kind: "sent" };
      } else {
        next = errorStatus(response.status, body);
      }
    } catch {
      next = errorStatus(0, null);
    }
    setStatus(next);
  }

  const invalid = (field: string) => status.kind === "error" && status.fields.includes(field);
  const sending = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} className="relative space-y-5" aria-describedby="contact-note">
      <noscript>
        <p className="text-muted">
          The form needs JavaScript. You can email me at <a href={`mailto:${email}`} className={linkClass}>
            {email}
          </a> instead.
        </p>
      </noscript>

      <div>
        <label htmlFor="contact-name" className="font-medium">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={LIMITS.name}
          aria-invalid={invalid("name")}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="font-medium">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          aria-invalid={invalid("email")}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="font-medium">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={7}
          required
          maxLength={LIMITS.message}
          aria-invalid={invalid("message")}
          aria-describedby="contact-message-hint"
          className={inputClass}
        />
        <p id="contact-message-hint" className="mt-1.5 text-sm text-muted">
          Up to {LIMITS.message.toLocaleString("en-US")} characters.
        </p>
      </div>

      {/* Honeypot: off screen and hidden from assistive tech. People leave it empty. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <button
          type="submit"
          disabled={!hydrated || sending}
          className="rounded-md bg-accent px-4 py-2 font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
        <p id="contact-note" className="mt-3 text-sm text-muted">
          Your message comes straight to my inbox. I&apos;ll reply to the email address you give.
        </p>
      </div>

      {status.kind === "sent" ? (
        <p ref={result} tabIndex={-1} role="status" className="rounded-md bg-accent-soft p-3">
          Thanks, your message is on its way. I&apos;ll get back to you by email.
        </p>
      ) : null}
      {status.kind === "error" ? (
        <p ref={result} tabIndex={-1} role="alert" className="rounded-md border border-red-700 p-3 dark:border-red-400">
          {status.message}
          {status.offerEmail ? (
            <>
              {" "}
              You can email me at <a href={`mailto:${email}`} className={linkClass}>
            {email}
          </a> instead.
            </>
          ) : null}
        </p>
      ) : null}
    </form>
  );
}
