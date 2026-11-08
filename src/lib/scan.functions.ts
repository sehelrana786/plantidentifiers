import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ScanResultSchema } from "./scan-schema";
export { ScanResultSchema } from "./scan-schema";
export type { ScanResult } from "./scan-schema";

const Input = z.object({
  image: z
    .string()
    .max(8_000_000, "Image is too large (max ~6MB)")
    .regex(/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/, "Unsupported image format"),
});

export const analyzePlant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }) => {
    try {
    const { streamText, Output } = await import("ai");
    const { createGateway, AI_MODEL, REASONING_OPTIONS } = await import("./ai.server");
    const { provider } = createGateway();
    let streamError: unknown;
    const result = streamText({
      model: provider.responses(AI_MODEL),
      system:
        `You are SehlTech, a senior botanical taxonomist and plant pathologist. Identify the plant and assess visible health in professional English. Inspect leaf morphology, margins, venation, lesions, sporulation, pests, chlorosis versus necrosis. Distinguish likely biotic infections from abiotic stress such as overwatering, sun damage, or nutrient deficiency. State uncertainty; a photo cannot confirm a laboratory diagnosis or measure the current environment.
For toxicity, assess cats, dogs, and humans independently using toxic/non_toxic/unknown and explain exposure risk. Never infer safety from a healthy appearance or uncertain identification; use unknown when unsure. Recommend contacting a veterinarian or poison service for suspected ingestion, not home remedies.
Assign urgency low for routine monitoring, moderate for prompt care, high for severe decline or rapidly spreading damage. Explain the reason. Mark contagious only when suspected pests or infection could spread, and supply practical quarantine guidance; otherwise quarantine_guidance is null. Provide actionable immediate steps for the next 24 hours in triage_24h whenever disease or severe stress is present. Do not recommend indiscriminate pesticides or unsafe chemical mixtures.
care_vitals are recommended species needs, NOT readings inferred from the photo. Each metric has a level from 1 to 5, a short label and specific guidance: light 1=low light, 2=medium indirect, 3=bright indirect, 4=partial direct sun, 5=full direct sun (include lux or safe sun duration if appropriate); watering 1=allow soil to dry fully to 5=consistently moist (include soil-check depth, drainage and avoid rigid schedules); humidity 1=low to 5=very high (include a percentage range); difficulty 1=easy to 5=expert. Account for illness in guidance. Provide seasonal_care highlights for growing and dormant seasons, with hemisphere/climate caveats; do not assume the user's location.
If no plant is visible, set plant_name='No plant detected', confidence=0, all toxicity risks=unknown, urgency=low, contagious=false, quarantine_guidance=null, triage_24h=[], care_vitals=null and seasonal_care=[]. confidence is 0-100.`,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Identify this plant, its origin and botanical details, and diagnose any disease with treatment." },
            { type: "image", image: data.image },
          ],
        },
      ],
      output: Output.object({ schema: ScanResultSchema }),
      providerOptions: REASONING_OPTIONS as never,
      onError: ({ error }) => { streamError = error; },
    });
    let parsed: z.infer<typeof ScanResultSchema>;
    try {
      parsed = ScanResultSchema.parse(await result.output);
    } catch (e) {
      console.error("scan analysis unavailable", { status: typeof streamError === "object" && streamError !== null && "statusCode" in streamError ? streamError.statusCode : "unknown" });
      return { status: "unavailable" as const, id: null, result: null };
    }
    const { data: row, error } = await context.supabase
      .from("scans")
      .insert({
        user_id: context.userId,
        plant_name: parsed.plant_name.slice(0, 200),
        is_healthy: parsed.is_healthy,
        result: parsed,
      })
      .select("id")
      .single();
    if (error) console.error("save scan failed", error);
    return { status: "complete" as const, id: row?.id ?? null, result: parsed };
    } catch {
      return { status: "unavailable" as const, id: null, result: null };
    }
  });
