import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const ScanResultSchema = z.object({
  plant_name: z.string(),
  scientific_name: z.string(),
  plant_type: z.string(),
  family: z.string(),
  origin: z.string(),
  botanical_details: z.string(),
  is_healthy: z.boolean(),
  disease_name: z.string().nullable(),
  symptoms: z.string().nullable(),
  treatment: z.array(z.string()),
  care_tips: z.array(z.string()),
  confidence: z.number(),
});
export type ScanResult = z.infer<typeof ScanResultSchema>;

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
    const { streamText, Output } = await import("ai");
    const { createGateway, AI_MODEL, REASONING_OPTIONS } = await import("./ai.server");
    const { provider } = createGateway();
    const result = streamText({
      model: provider.responses(AI_MODEL),
      system:
        "You are SehlTech, an expert botanist and plant pathologist. Identify the plant in the image and assess its health. If the image contains no plant, set plant_name to 'No plant detected', confidence 0, and leave other fields brief. confidence is 0-100. Write in professional English.",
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
    });
    let parsed: ScanResult;
    try {
      parsed = (await result.output) as ScanResult;
    } catch (e) {
      console.error("scan failed", e);
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("402")) throw new Error("AI credits are exhausted. Please try again later.");
      if (msg.includes("429")) throw new Error("Too many requests. Please wait a moment and retry.");
      throw new Error("The AI could not analyze this image. Please try a clearer photo.");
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
    return { id: row?.id ?? null, result: parsed };
  });
