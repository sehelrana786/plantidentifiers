import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Plus, Sprout, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { gardenQuery } from "@/lib/garden-data";
import { SavedScanSchema } from "@/lib/scan-schema";
import { supabase } from "@/integrations/supabase/client";
import { ConsultBotanist } from "@/components/consult-botanist";
import { ResultCard } from "./scan";

export const Route = createFileRoute("/_authenticated/garden")({
  loader: ({ context }) => context.queryClient.ensureQueryData(gardenQuery),
  head: () => ({ meta: [
    { title: "My Garden — SehlTech" }, { name: "description", content: "Your personal plants, care notes and saved botanical findings." },
    { property: "og:title", content: "My Garden — SehlTech" }, { property: "og:description", content: "Your personal plant library and care notes." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: GardenPage,
});

function GardenPage() {
  const { data } = useSuspenseQuery(gardenQuery);
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const refresh = () => client.invalidateQueries({ queryKey: ["garden"] });
  return <main className="mx-auto max-w-6xl px-4 py-12">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-primary">Your growing collection</p><h1 className="mt-2 text-4xl font-semibold">My Garden</h1></div><Button asChild variant="outline"><Link to="/notifications"><Bell className="h-4 w-4" />Care reminders</Link></Button></div>
    <form className="mt-8 grid gap-3 border-y py-6 sm:grid-cols-[1fr_2fr_auto]" onSubmit={async (e) => {
      e.preventDefault(); if (!name.trim() || busy) return; setBusy(true);
      try {
        const { error } = await supabase.from("garden_plants").insert({ user_id: data.userId, name: name.trim(), notes: notes.trim() });
        if (error) throw new Error("Could not add your plant.");
        setName(""); setNotes(""); await refresh(); toast.success("Plant added");
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not add your plant."); } finally { setBusy(false); }
    }}>
      <Input aria-label="Plant name" placeholder="Plant name" required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
      <Textarea aria-label="Care notes" placeholder="Care notes or location" maxLength={2000} rows={1} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <Button type="submit" disabled={busy || !name.trim()}><Plus className="h-4 w-4" />Add plant</Button>
    </form>
    {data.plants.length === 0 ? <div className="py-16 text-center"><Sprout className="mx-auto h-12 w-12 text-primary" /><h2 className="mt-4 text-xl font-semibold">A garden waiting to grow</h2><Button asChild className="mt-6"><Link to="/scan">Scan a plant</Link></Button></div> :
      <div className="mt-8 grid items-start gap-5 md:grid-cols-2">{data.plants.map((plant) => {
        const parsed = SavedScanSchema.safeParse(plant.result);
        return <article key={plant.id} className="min-w-0 rounded-lg border bg-card p-5">
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Sprout className="h-7 w-7 text-primary" /><h2 className="mt-3 break-words text-2xl font-semibold">{plant.name}</h2>{parsed.success && <p className="text-sm italic text-muted-foreground">{parsed.data.scientific_name}</p>}</div><Button variant="ghost" size="icon" aria-label={`Remove ${plant.name}`} onClick={async () => {
            if (!window.confirm(`Remove ${plant.name} from My Garden? Your scan history will remain.`)) return;
            const { error } = await supabase.from("garden_plants").delete().eq("id", plant.id);
            if (error) toast.error("Could not remove your plant."); else await refresh();
          }}><Trash2 className="h-4 w-4" /></Button></div>
          {plant.notes && <p className="mt-4 whitespace-pre-wrap break-words text-sm text-muted-foreground">{plant.notes}</p>}
          {parsed.success && <div className="mt-5 flex flex-wrap gap-2"><ConsultBotanist result={parsed.data} scannedAt={plant.created_at} /><Button variant="ghost" onClick={() => setOpen(open === plant.id ? null : plant.id)}>{open === plant.id ? "Hide findings" : "View findings"}</Button></div>}
          {open === plant.id && parsed.success && <div className="mt-5 border-t pt-5"><ResultCard r={parsed.data} scannedAt={plant.created_at} /></div>}
        </article>;
      })}</div>}
  </main>;
}