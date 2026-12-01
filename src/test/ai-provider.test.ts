import { afterEach, describe, expect, it, vi } from "vitest";
import { createOpenAI } from "@ai-sdk/openai";
import { AI_MODEL, createPlantAI } from "@/lib/ai.server";

vi.mock("@ai-sdk/openai", () => ({ createOpenAI: vi.fn(() => ({ responses: vi.fn() })) }));

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("Owner-funded OpenAI", () => {
  it("uses the owner's key directly at OpenAI, not Lovable credits", () => {
    vi.stubEnv("OPENAI_API_KEY", "test-only-openai-value");
    createPlantAI();
    expect(createOpenAI).toHaveBeenCalledWith({ apiKey: "test-only-openai-value", baseURL: "https://api.openai.com/v1" });
    expect(AI_MODEL).toBe("gpt-4.1-mini");
  });
  it("does not fall back to the Lovable key if the owner key is missing", () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("LOVABLE_API_KEY", "test-only-gateway-value");
    expect(() => createPlantAI()).toThrow("AI is not configured");
    expect(createOpenAI).not.toHaveBeenCalled();
  });
});