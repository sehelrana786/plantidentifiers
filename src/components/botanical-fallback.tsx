import { useState } from "react";
import { Leaf, ShieldAlert } from "lucide-react";
import { PLANT_GUIDES, GENERAL_TRIAGE } from "@/lib/botanical-guide";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function BotanicalFallback() {
  const [plantId, setPlantId] = useState("unknown");
  const guide = PLANT_GUIDES.find((p) => p.id === plantId);
  return <section className="space-y-6 border-y py-6">
    <div><Leaf className="h-8 w-8 text-primary" /><h2 className="mt-3 text-2xl font-semibold">Plant care guide</h2><p className="mt-2 text-sm text-muted-foreground">Photo identification is temporarily unavailable. These reference notes are not a diagnosis of your photo.</p></div>
    <div><label id="plant-guide-label" className="mb-2 block text-sm font-semibold">Choose a plant you already know</label><Select value={plantId} onValueChange={setPlantId}><SelectTrigger aria-labelledby="plant-guide-label"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unknown">I’m not sure — general guidance</SelectItem>{PLANT_GUIDES.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
    {guide ? <><div><p className="text-xs uppercase text-primary">Selected by you · Reference care</p><h3 className="mt-2 text-xl font-semibold">{guide.name}</h3><p className="text-sm italic text-muted-foreground">{guide.scientific}</p></div><dl className="grid gap-4 sm:grid-cols-2">{[["Light", guide.light], ["Watering / soil", guide.water], ["Humidity", guide.humidity], ["Care difficulty", guide.difficulty]].map(([title, value]) => <div key={title}><dt className="font-semibold">{title}</dt><dd className="mt-1 text-sm text-muted-foreground">{value}</dd></div>)}</dl><div className="border-l-2 border-destructive pl-4"><h3 className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-4 w-4" />Pet & human safety</h3><p className="mt-2 text-sm">{guide.toxicity}</p><p className="mt-2 text-xs text-muted-foreground">Applies only if your plant identification is correct; it has not been verified from this photo.</p></div><div><h3 className="font-semibold">Seasonal care</h3><p className="mt-2 text-sm text-muted-foreground">{guide.season}</p></div></> : <div className="border-l-2 border-destructive pl-4"><h3 className="font-semibold">Identification & toxicity unknown</h3><p className="mt-2 text-sm">Keep the plant away from pets and children until its identity and safety are confirmed. Species-specific light, water and humidity needs have not been assessed.</p></div>}
    <div><h3 className="font-semibold">Next 24 hours · General checks</h3><p className="mt-2 text-xs text-muted-foreground">Disease, contagiousness and urgency have not been assessed from this photo.</p><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{GENERAL_TRIAGE.map((tip) => <li key={tip}>{tip}</li>)}</ul></div>
    <Button variant="outline" onClick={() => setPlantId("unknown")}>Reset plant selection</Button>
  </section>;
}