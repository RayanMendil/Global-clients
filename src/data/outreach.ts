import { z } from "zod";

export const OUTREACH_LANGUAGES = [
  "Español",
  "Inglés",
  "Francés",
  "Alemán",
  "Italiano",
  "Portugués",
] as const;

const optionalText = (max: number) => z.string().trim().max(max).nullable();

export const outreachInput = z.object({
  tool: z.enum(["mensaje", "propuesta"]),
  language: z.enum(OUTREACH_LANGUAGES),
  /** Lo que ofrece quien escribe; sin esto la IA tendría que inventarlo. */
  offer: z.string().trim().min(3).max(400),
  senderName: z.string().trim().max(80),
  business: z.object({
    name: z.string().trim().min(1).max(200),
    sourceLabel: z.string().trim().min(1).max(60),
    address: optionalText(300),
    website: optionalText(500),
    phone: optionalText(40),
    category: optionalText(120),
  }),
});

export type OutreachInput = z.infer<typeof outreachInput>;
export type OutreachTool = OutreachInput["tool"];

export type OutreachResult = { status: "ok"; text: string } | { status: "error"; message: string };
