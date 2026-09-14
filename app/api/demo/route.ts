import { NextResponse } from "next/server";
import { Resend } from "resend";

import { demoRequestSchema, fieldErrors, HONEYPOT, type DemoRequest, type DemoResponse } from "@/lib/forms/demo-request";

export const runtime = "nodejs";

// RESEND_FROM must be on a domain verified in Resend; onboarding@resend.dev only delivers to the account owner
const TO = process.env.DEMO_INBOX ?? "connect@fidar.ai";
const FROM = process.env.RESEND_FROM ?? "Fidar <onboarding@resend.dev>";

const escape = (value: string) => value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function reply(body: DemoResponse, status: number) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return reply({ ok: false, message: "That request wasn’t readable." }, 400);
  }

  // a bot that filled the hidden field is told it worked, so it learns nothing
  const honey = (payload as Record<string, unknown> | null)?.[HONEYPOT];
  if (typeof honey === "string" && honey.trim()) return reply({ ok: true }, 200);

  const parsed = demoRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return reply({ ok: false, message: "Some details still need fixing.", errors: fieldErrors(parsed.error) }, 422);
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[demo] RESEND_API_KEY is not set; request was not sent.");
    return reply({ ok: false, message: "We couldn’t send that just now." }, 503);
  }

  const d = parsed.data;
  const { error } = await new Resend(key).emails.send({
    from: FROM,
    to: TO,
    replyTo: d.email,
    subject: `Demo request — ${d.company || d.name}`,
    text: asText(d),
    html: asHtml(d),
  });

  if (error) {
    console.error("[demo] Resend rejected the send:", error);
    return reply({ ok: false, message: "We couldn’t send that just now." }, 502);
  }

  return reply({ ok: true }, 200);
}

const ROWS = [
  ["Name", (d: DemoRequest) => d.name],
  ["Work email", (d: DemoRequest) => d.email],
  ["Company", (d: DemoRequest) => d.company || "—"],
  ["Role", (d: DemoRequest) => d.role || "—"],
  ["Interested in", (d: DemoRequest) => d.interest || "—"],
] as const;

function asText(d: DemoRequest) {
  return [...ROWS.map(([label, read]) => `${label}: ${read(d)}`), "", "What are you trying to solve?", d.message || "—"].join("\n");
}

function asHtml(d: DemoRequest) {
  const rows = ROWS.map(
    ([label, read]) =>
      `<tr>
         <td style="padding:6px 16px 6px 0;color:#6b7280;font-size:13px;white-space:nowrap">${label}</td>
         <td style="padding:6px 0;color:#111827;font-size:14px">${escape(read(d))}</td>
       </tr>`,
  ).join("");

  return `<div style="font-family:ui-sans-serif,system-ui,sans-serif;line-height:1.5">
      <p style="margin:0 0 16px;font-size:13px;color:#6b7280">New demo request from fidar.ai</p>
      <table style="border-collapse:collapse;margin-bottom:20px">${rows}</table>
      <p style="margin:0 0 6px;font-size:13px;color:#6b7280">What are you trying to solve?</p>
      <p style="margin:0;font-size:14px;color:#111827;white-space:pre-wrap">${escape(d.message || "—")}</p>
    </div>`;
}
