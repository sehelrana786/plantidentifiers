import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { createGateway, AI_MODEL, REASONING_OPTIONS } from "@/lib/ai.server";
import { getLovableAiGatewayRunId, withLovableAiGatewayRunIdHeader } from "@/lib/ai-run-id.server";

async function verify(request: Request) {
  const auth = request.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return null;
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data } = await sb.auth.getUser(token);
  return data.user ?? null;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await verify(request);
        if (!user) return new Response("Unauthorized", { status: 401 });
        const body = (await request.json()) as { messages?: UIMessage[] };
        const messages = Array.isArray(body.messages) ? body.messages.slice(-30) : [];
        if (messages.length === 0) return new Response("Bad request", { status: 400 });
        const { provider, runIdFetch } = createGateway(getLovableAiGatewayRunId(request));
        const result = streamText({
          model: provider.responses(AI_MODEL),
          system:
            "You are SehlTech Assistant, a friendly expert botanist. Answer questions about plants, care tips, propagation, pests and disease remedies. Be concise, practical and use short markdown lists. Politely decline unrelated topics.",
          messages: await convertToModelMessages(messages),
          abortSignal: request.signal,
          providerOptions: REASONING_OPTIONS as never,
        });
        return withLovableAiGatewayRunIdHeader(result.toUIMessageStreamResponse(), runIdFetch);
      },
    },
  },
});
