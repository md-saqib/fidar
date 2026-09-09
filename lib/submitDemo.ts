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
