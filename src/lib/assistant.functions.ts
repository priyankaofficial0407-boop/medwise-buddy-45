import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sanitizeMultiline } from "@/lib/sanitize";

const AssistantInput = z.object({
  conversationId: z.string().uuid().nullable(),
  message: z
    .string()
    .trim()
    .min(1)
    .max(2000)
    .transform((value) => sanitizeMultiline(value, 2000))
    .refine((value) => value.length > 0, "Message cannot be empty"),
});

export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => AssistantInput.parse(input))
  .handler(async ({ data, context }) => {
    const { runAssistant } = await import("@/lib/assistant.server");
    const result = await runAssistant(context.supabase, context.userId, data);
    if (result.rateLimited) setResponseStatus(429);
    return result;
  });
