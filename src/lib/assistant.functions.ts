import { createServerFn } from "@tanstack/react-start";

import { outreachInput, type OutreachResult } from "@/data/outreach";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { writeOutreach } from "./assistant.server";

/** Escribe un mensaje o una propuesta con IA. Exige sesión para que nadie ajeno gaste el uso de IA. */
export const generateOutreach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => outreachInput.parse(data))
  .handler(async ({ data }): Promise<OutreachResult> => writeOutreach(data));
