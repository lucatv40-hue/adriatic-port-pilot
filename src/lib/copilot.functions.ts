import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CopilotFacts } from "./copilot";

/** Briefing del Copilota: riassume i fatti della tratta con il Lovable AI Gateway. */
export const askCopilot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CopilotFacts.parse(d))
  .handler(async ({ data }): Promise<{ text: string | null; error: string | null }> => {
    const { streamResponse, GatewayError, PaymentRequiredError, RateLimitError } = await import("@lovable.dev/ai-gateway");
    const { COPILOT_INSTRUCTIONS } = await import("./copilot");
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        reasoning: { effort: "low" },
        instructions: COPILOT_INSTRUCTIONS,
        input: JSON.stringify(data),
      });
      let text = "";
      for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
      return { text: text.trim() || null, error: text.trim() ? null : "Il copilota non ha risposto." };
    } catch (e) {
      console.error("copilot", e);
      if (e instanceof PaymentRequiredError) return { text: null, error: "Copilota momentaneamente non disponibile (crediti AI esauriti)." };
      if (e instanceof RateLimitError) return { text: null, error: "Troppe richieste: riprova tra poco." };
      if (e instanceof GatewayError) return { text: null, error: "Copilota non disponibile, riprova." };
      throw e;
    }
  });
