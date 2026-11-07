import { describe, expect, it } from "vitest";
import { aiErrorMessage } from "@/lib/ai-errors";
describe("AI failure messages", () => {
  it("preserves the credit remedy instead of suggesting a clearer image", () => {
    expect(aiErrorMessage({ statusCode: 402, responseBody: JSON.stringify({ message: "Add AI credits to continue." }) })).toBe("Add AI credits to continue.");
  });
  it("shows a safe remedy when a credit response has no message", () => {
    expect(aiErrorMessage({ statusCode: 402 })).toContain("add AI credits");
  });
});