import { describe, expect, it } from "vitest";
import { aiErrorMessage } from "@/lib/ai-errors";
describe("AI failure messages", () => {
  it.each([401, 402, 403, 404, 500])("does not expose billing or provider details for status %s", (statusCode) => {
    const message = aiErrorMessage({ statusCode, responseBody: JSON.stringify({ message: "Add AI credits to continue." }) });
    expect(message).not.toMatch(/credits|billing|key|workspace/i);
    expect(message).toContain("plant care guide");
  });
  it("handles rate limits without billing demands", () => {
    expect(aiErrorMessage({ statusCode: 429 })).toBe("The botanist is busy right now. Please try again shortly.");
  });
});