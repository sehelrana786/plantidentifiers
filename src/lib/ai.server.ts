import { createOpenAI } from "@ai-sdk/openai";

export const AI_MODEL = "gpt-4.1-mini";

// Called only inside authenticated server handlers; never expose the owner key.
export function createPlantAI() {
  const apiKey = process.env['OPENAI_API_KEY'];
  if (!apiKey) throw new Error("AI is not configured");
  const provider = createOpenAI({
    baseURL: "https://api.openai.com/v1",
    apiKey,
  });
  return { provider };
}
