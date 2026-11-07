import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Send, Leaf, Square, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { ScanContextSchema, type ScanContext } from "@/lib/scan-schema";
import ReactMarkdown from "react-markdown";

export const Route = createFileRoute("/_authenticated/chat")({
  validateSearch: (search: Record<string, unknown>): { consultation?: string } => {
    const value = search["consultation"];
    return typeof value === "string" && /^[a-f0-9-]{36}$/.test(value) ? { consultation: value } : {};
  },
  head: () => ({
    meta: [
      { title: "AI Botanist Assistant — SehlTech" },
      { name: "description", content: "Chat with an AI botanist about plant care, pests and disease remedies." },
      { property: "og:title", content: "AI Botanist Assistant — SehlTech" },
      { property: "og:description", content: "Ask anything about plants." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = ["Why are my monstera leaves turning yellow?", "How often should I water a snake plant?", "Organic remedy for powdery mildew?"];

function ChatPage() {
  const { consultation } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [scanContext, setScanContext] = useState<ScanContext | null>(null);
  const [contextError, setContextError] = useState(false);
  const [input, setInput] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, stop, error, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      headers: async (): Promise<Record<string, string>> => {
        const { data } = await supabase.auth.getSession();
        return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
      },
    }),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    let active = true;
    setScanContext(null);
    setContextError(false);
    setMessages([]);
    if (!consultation) return;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active || !data.session) return;
      try {
        const raw = sessionStorage.getItem(`botanist:${data.session.user.id}:${consultation}`);
        const parsed = ScanContextSchema.safeParse(raw ? JSON.parse(raw) : null);
        if (parsed.success) setScanContext(parsed.data);
        else setContextError(true);
      } catch { setContextError(true); }
    });
    return () => { active = false; };
  }, [consultation, setMessages]);

  const clearContext = () => {
    stop();
    setMessages([]);
    setScanContext(null);
    setInput("");
    void navigate({ search: {}, replace: true });
  };

  useEffect(() => {
    const container = endRef.current?.parentElement;
    if (container && messages.length) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    if (!busy) taRef.current?.focus({ preventScroll: true });
  }, [messages, busy]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy || (consultation && !scanContext)) return;
    sendMessage({ text: t.slice(0, 4000) }, { body: { scanContext } });
    setInput("");
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-6.5rem)] min-h-[32rem] max-w-3xl flex-col px-4 py-6 sm:h-[calc(100dvh-4rem)]">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Sehl, your AI botanist</h1>
            <p className="text-xs text-muted-foreground">Care tips, diagnosis follow-ups and remedies</p>
          </div>
        </div>
        {(messages.length > 0 || scanContext) && (
          <Button variant="ghost" size="sm" onClick={clearContext}>
            <RotateCcw className="mr-1 h-4 w-4" /> New chat
          </Button>
        )}
      </div>

      {scanContext && <section className="mt-5 shrink-0 border-y py-4">
        <div className="flex items-center justify-between gap-3"><h2 className="min-w-0 break-words text-lg font-semibold">{scanContext.plant_name}</h2><Button variant="ghost" size="icon" aria-label="Remove scan context" onClick={clearContext}><X /></Button></div>
        <p className="mt-1 text-xs text-primary">Scan findings attached</p>
        <p className="mt-2 line-clamp-2 text-sm">{scanContext.disease ?? "No disease reported"}</p>
        {scanContext.symptoms && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{scanContext.symptoms}</p>}
      </section>}
      {contextError && <p role="alert" className="mt-4 text-sm text-destructive">This scan context is unavailable. Reopen Consult Botanist from your scan history.</p>}

      <div className="mt-6 min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="grid gap-2 pt-10">
            <p className="mb-2 text-center text-muted-foreground">Try asking:</p>
            {SUGGESTIONS.map((s) => (
              <Button variant="outline" key={s} onClick={() => send(s)} className="h-auto whitespace-normal rounded-2xl px-4 py-3 text-left text-sm">
                {s}
              </Button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex"}>
            <div className={m.role === "user" ? "max-w-[85%] rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground" : "max-w-[90%] whitespace-pre-wrap text-sm leading-relaxed"}>
              {m.parts.map((p, i) => (p.type === "text" ? m.role === "user" ? <span key={i}>{p.text}</span> : <div key={i} className="break-words [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_h2]:mt-4 [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_a]:text-primary [&_a]:underline"><ReactMarkdown>{p.text}</ReactMarkdown></div> : null))}
            </div>
          </div>
        ))}
        {status === "submitted" && (
          <div className="flex gap-1.5 py-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-4 flex shrink-0 items-end gap-2 rounded-3xl border bg-card p-2"
      >
        <Textarea
          ref={taRef}
          autoFocus
          value={input}
          maxLength={4000}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask about any plant…"
          className="min-h-11 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
          rows={1}
        />
            {busy ? (
          <Button type="button" size="icon" className="shrink-0 rounded-full" onClick={() => stop()} aria-label="Stop">
            <Square className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" size="icon" className="shrink-0 rounded-full" disabled={!input.trim() || Boolean(consultation && !scanContext)} aria-label="Send">
            <Send className="h-4 w-4" />
          </Button>
        )}
      </form>
    </div>
  );
}
