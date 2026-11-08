import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Upload, CheckCircle2, AlertTriangle, Loader2, Sprout } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { analyzePlant, type ScanResult } from "@/lib/scan.functions";
import { ConsultBotanist } from "@/components/consult-botanist";
import { ScanSafety, ScanVitals } from "@/components/scan-vitals";
import { AddToGarden } from "@/components/add-to-garden";

export const Route = createFileRoute("/_authenticated/scan")({
  head: () => ({
    meta: [
      { title: "Plant Scanner — SehlTech" },
      { name: "description", content: "Upload or capture a plant photo to identify it and diagnose disease." },
      { property: "og:title", content: "Plant Scanner — SehlTech" },
      { property: "og:description", content: "AI plant identification and disease diagnosis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScanPage,
});

async function toDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const max = 1280;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process this image.");
  context.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

function ScanPage() {
  const analyze = useServerFn(analyzePlant);
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanId, setScanId] = useState<string | undefined>();
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { toast.error("Please choose an image file."); return; }
    if (f.size > 15_000_000) { toast.error("Image is too large."); return; }
    try {
      const url = await toDataUrl(f);
      setImage(url);
      setResult(null);
      setScanId(undefined);
      setAnalysisError(null);
      setBusy(true);
      const r = await analyze({ data: { image: url } });
      setResult(r.result);
      setScanId(r.id ?? undefined);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Analysis unavailable. No diagnosis was made.";
      setAnalysisError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-semibold md:text-5xl">Plant & Disease Scanner</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Photograph a whole plant or an affected leaf. Good light and a close, sharp shot give the best results.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border bg-card p-5">
          <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-muted">
            {image ? (
              <img src={image} alt="Selected plant" className="h-full w-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <Sprout className="h-14 w-14 animate-float text-primary" />
                <span>No image selected</span>
              </div>
            )}
            {busy && (
              <>
                <div className="absolute inset-x-0 h-1 bg-gradient-brand shadow-glow animate-scanline" />
                <div className="absolute inset-0 grid place-items-center bg-background/40">
                  <span className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button className="rounded-full" disabled={busy} onClick={() => uploadRef.current?.click()}>
              <Upload className="mr-1 h-4 w-4" /> Upload
            </Button>
            <Button variant="outline" className="rounded-full" disabled={busy} onClick={() => cameraRef.current?.click()}>
              <Camera className="mr-1 h-4 w-4" /> Capture
            </Button>
          </div>
          <input ref={uploadRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        </div>

        <div>{analysisError ? <section role="alert" className="rounded-lg border border-destructive p-6"><h2 className="text-xl font-semibold">Scan unavailable</h2><p className="mt-3 text-sm text-muted-foreground">{analysisError}</p><p className="mt-3 text-sm">No diagnosis was made. Your saved plants are still available in My Garden.</p></section> : result ? <ResultCard r={result} scanId={scanId} /> : <Placeholder busy={busy} />}</div>
      </div>
    </div>
  );
}

function Placeholder({ busy }: { busy: boolean }) {
  return (
    <div className="grid h-full min-h-64 place-items-center rounded-3xl border border-dashed p-8 text-center text-muted-foreground">
      {busy ? "Our AI botanist is examining your plant…" : "Results will appear here after you scan a plant."}
    </div>
  );
}

export function ResultCard({ r, scannedAt, scanId }: { r: ScanResult; scannedAt?: string; scanId?: string }) {
  return (
    <div className="animate-rise space-y-5">
      <div className="rounded-3xl border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 break-words">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{r.plant_type}</p>
            <h2 className="mt-1 text-3xl font-semibold">{r.plant_name}</h2>
            <p className="italic text-muted-foreground">{r.scientific_name} · {r.family}</p>
          </div>
          <span className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground">{Math.round(r.confidence)}% match</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2"><ConsultBotanist result={r} scannedAt={scannedAt} />{scanId && <AddToGarden result={r} scanId={scanId} />}</div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Info label="Origin" value={r.origin} />
          <Info label="Botanical details" value={r.botanical_details} />
        </div>
      </div>

      <ScanSafety r={r} />
      <ScanVitals r={r} />

      <div className="rounded-3xl border bg-card p-6">
        <div className="flex items-center gap-2">
          {r.is_healthy ? <CheckCircle2 className="h-6 w-6 text-success" /> : <AlertTriangle className="h-6 w-6 text-destructive" />}
          <h3 className="text-xl font-semibold">{r.is_healthy ? "Looks healthy" : r.disease_name ?? "Issue detected"}</h3>
        </div>
        {r.symptoms && <p className="mt-3 text-sm text-muted-foreground">{r.symptoms}</p>}
        {r.treatment.length > 0 && <List title="Treatment" items={r.treatment} />}
        {r.care_tips.length > 0 && <List title="Care tips" items={r.care_tips} />}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
