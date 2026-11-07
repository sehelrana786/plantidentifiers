export function aiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const e = error as { statusCode?: number; responseBody?: string };
    if (e.statusCode && [400, 401, 402, 403, 404, 429].includes(e.statusCode)) {
      try {
        const body = JSON.parse(e.responseBody ?? "{}") as { message?: unknown; error?: { message?: unknown } };
        const message = body.error?.message ?? body.message;
        if (typeof message === "string" && message.length < 1000) return message;
      } catch { /* Fall back to safe actionable status messages. */ }
      if (e.statusCode === 402) return "AI credits are exhausted. The workspace owner needs to add AI credits before trying again.";
      if (e.statusCode === 403) return "AI access is blocked. The workspace owner needs to restore access before trying again.";
      if (e.statusCode === 401) return "AI configuration needs attention from the workspace owner.";
      if (e.statusCode === 404) return "The selected AI service is unavailable.";
      if (e.statusCode === 429) return "Too many requests. Please wait before trying again.";
    }
  }
  return "The AI could not complete this request. Please try again later.";
}