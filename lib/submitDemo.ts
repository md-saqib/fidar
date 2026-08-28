/**
 * Demo-request submission.
 *
 * The site is a static export, so there is no server to post to. This is a
 * swappable adapter: set NEXT_PUBLIC_FORM_ENDPOINT (Formspree, Web3Forms, or
 * any endpoint accepting a JSON POST) and submissions go there for real.
 * Without a key configured we fall back to composing a prefilled mail to the
 * team rather than silently dropping the enquiry on the floor.
 *
 * Swapping this for a first-party API route later means changing this file
 * only — no caller knows which path it took.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "";

export const CONTACT_EMAIL = "connect@fidar.ai";

export type DemoRequest = {
  name: string;
  email: string;
  company: string;
  role: string;
  interest: string;
  message: string;
};

export type SubmitResult = { ok: true; via: "endpoint" | "mailto" } | { ok: false; error: string };

export async function submitDemo(data: DemoRequest): Promise<SubmitResult> {
  if (!ENDPOINT) {
    // No endpoint configured — hand the enquiry to the user's mail client with
    // every field already filled in, so nothing they typed is lost.
    const body = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Company: ${data.company}`,
      `Role: ${data.role}`,
      `Interested in: ${data.interest}`,
      "",
      data.message,
    ].join("\n");

    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `Demo request — ${data.company || data.name}`,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = href;
    return { ok: true, via: "mailto" };
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) return { ok: false, error: `Request failed (${res.status}).` };
    return { ok: true, via: "endpoint" };
  } catch {
    return { ok: false, error: "Network error. Please email us instead." };
  }
}
