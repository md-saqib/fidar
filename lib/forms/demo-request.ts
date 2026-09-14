import { z } from "zod";

// parsed on both sides: inline messages in the browser, and a re-check in the route since a POST can come from anywhere
export const demoRequestSchema = z.object({
  name: z.string().trim().min(1, "Tell us who you are.").max(120, "That name is longer than we can store."),
  email: z
    .string()
    .trim()
    .min(1, "We need somewhere to reply.")
    .max(200, "That address is longer than we can store.")
    .pipe(z.email("That email doesn’t look right.")),
  company: z.string().trim().max(160, "That company name is longer than we can store."),
  role: z.string().trim().max(120, "That role is longer than we can store."),
  interest: z.string().trim().max(120),
  message: z.string().trim().max(4000, "Could you get this under 4,000 characters?"),
});

export type DemoRequest = z.infer<typeof demoRequestSchema>;

export type DemoFieldErrors = Partial<Record<keyof DemoRequest, string>>;

export { HONEYPOT } from "./honeypot";

export function fieldErrors(error: z.ZodError<DemoRequest>): DemoFieldErrors {
  const flat = z.flattenError(error);
  const out: DemoFieldErrors = {};
  for (const [key, messages] of Object.entries(flat.fieldErrors)) {
    const first = (messages as string[] | undefined)?.[0];
    if (first) out[key as keyof DemoRequest] = first;
  }
  return out;
}

export type DemoResponse = { ok: true } | { ok: false; message: string; errors?: DemoFieldErrors };
