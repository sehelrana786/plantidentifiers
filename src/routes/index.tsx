import { createFileRoute, Link } from "@tanstack/react-router";
import { ScanLine, ShieldCheck, Globe2, MessageCircle, Stethoscope, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-leaves.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SehlTech — AI Plant Identification & Disease Diagnosis" },
      { name: "description", content: "Scan any plant or leaf to identify it, discover its origin, detect disease and get treatment advice from an AI botanist." },
      { property: "og:title", content: "SehlTech — AI Plant Identification" },
      { property: "og:description", content: "Identify plants, diagnose diseases and chat with an AI botanist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: ScanLine, title: "Instant plant scanning", body: "Upload or capture a photo and get the plant's name, type and family in seconds." },
  { icon: Stethoscope, title: "Disease detection", body: "Spot infections on leaves and stems with clear symptoms and treatment steps." },
  { icon: Globe2, title: "Origin & botany", body: "Learn where a species comes from and the details that make it unique." },
  { icon: MessageCircle, title: "AI botanist chat", body: "Ask follow-up questions about care, watering, pests and remedies." },
];

function Index() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img src={hero} alt="Dew-covered monstera and fern leaves" width={1600} height={1008} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-28 md:pt-40">
          <p className="animate-rise mb-5 inline-flex items-center gap-2 rounded-full border bg-card/50 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-hero-foreground backdrop-blur">
            AI-powered botany
          </p>
          <h1 className="animate-rise max-w-3xl text-5xl font-semibold leading-[1.05] text-hero-foreground md:text-7xl" style={{ animationDelay: "80ms" }}>
            Know every plant. <span className="text-gradient">Heal every leaf.</span>
          </h1>
          <p className="animate-rise mt-6 max-w-xl text-lg text-hero-foreground/80" style={{ animationDelay: "160ms" }}>
            SehlTech identifies plants from a single photo, reveals their origin, detects disease and guides you to recovery.
          </p>
          <div className="animate-rise mt-10 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <Button asChild size="lg" className="rounded-full shadow-glow">
              <Link to="/scan">
                Scan a plant <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full bg-card/40 backdrop-blur">
              <Link to="/chat">Ask the botanist</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="max-w-xl text-3xl font-semibold md:text-4xl">Everything your garden needs, in one scan.</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="animate-rise rounded-3xl border bg-card p-6 transition-transform hover:-translate-y-1" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-card p-8 md:flex-row md:items-center md:p-12">
          <div className="flex items-start gap-4">
            <ShieldCheck className="mt-1 h-8 w-8 text-primary" />
            <div>
              <h2 className="text-2xl font-semibold">Private by design</h2>
              <p className="mt-2 max-w-lg text-muted-foreground">Your scans and history are tied to your account and visible only to you, protected by encrypted connections and strict access rules.</p>
            </div>
          </div>
          <Button asChild size="lg" className="rounded-full">
            <Link to="/auth">Create free account</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
