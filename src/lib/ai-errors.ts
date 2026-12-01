export function aiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const e = error as { statusCode?: number };
    if (e.statusCode === 429) return "The botanist is busy right now. Please try again shortly.";
  }
  // Provider bodies may reveal billing details; never pass them to visitors.
  return "The botanist is temporarily unavailable. Please try again later. You can still browse the plant care guide in Scanner.";
}