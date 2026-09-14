import type { DemoFieldErrors, DemoRequest, DemoResponse } from "./forms/demo-request";
import { HONEYPOT } from "./forms/honeypot";

export const CONTACT_EMAIL = "connect@fidar.ai";

export type { DemoRequest };

export type SubmitResult =
  | { ok: true; via: "api" | "mailto" }
  | { ok: false; error: string; errors?: DemoFieldErrors };

function mailto(data: DemoRequest) {
  const body = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company}`,
    `Role: ${data.role}`,
    `Interested in: ${data.interest}`,
    "",
    data.message,
  ].join("\n");

  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Demo request — ${data.company || data.name}`)}&body=${encodeURIComponent(body)}`;
}

export async function submitDemo(data: DemoRequest, honeypot = ""): Promise<SubmitResult> {
  // zod stays on the server to keep it out of the page bundle; the inputs' own required/type checks run first
  try {
    const res = await fetch("/api/demo/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, [HONEYPOT]: honeypot }),
    });

    // a static host (no API route) answers 404/405, so hand the enquiry to the mail client instead of losing it
    if (res.status === 404 || res.status === 405) {
      mailto(data);
      return { ok: true, via: "mailto" };
    }

    const body = (await res.json().catch(() => null)) as DemoResponse | null;
    if (body?.ok) return { ok: true, via: "api" };

    const errors = body && !body.ok ? body.errors : undefined;
    const firstField = errors && Object.values(errors)[0];
    return {
      ok: false,
      error: firstField || `${body?.message ?? "We couldn’t send that just now."} Please try again or email ${CONTACT_EMAIL}.`,
      errors,
    };
  } catch {
    return { ok: false, error: `Network error. Please try again or email ${CONTACT_EMAIL}.` };
  }
}
