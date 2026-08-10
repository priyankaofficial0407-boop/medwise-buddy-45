import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const AssistantInput = z.object({
  conversationId: z.string().uuid().nullable(),
  message: z.string().trim().min(1).max(2000),
});

export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => AssistantInput.parse(input))
  .handler(async ({ data, context }) => {
    const { runAssistant } = await import("@/lib/assistant.server");
    return runAssistant(context.supabase, context.userId, data);
  });
