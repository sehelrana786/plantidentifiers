import { Cat, Dog, UserRound, ShieldCheck, AlertTriangle, Sun, Droplets, CloudRain, Sprout } from "lucide-react";
import type { ScanResult } from "@/lib/scan-schema";

export function ScanSafety({ r }: { r: ScanResult }) {
  return (
    <section className="space-y-4 border-y py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">Safety & urgency</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.urgency === "high" ? "bg-destructive/15 text-destructive" : r.urgency === "moderate" ? "bg-chart-3/15 text-chart-3" : "bg-muted text-foreground"}`}>
          {r.urgency ? `${r.urgency.charAt(0).toUpperCase()}${r.urgency.slice(1)} urgency` : "Urgency not assessed"}
        </span>
      </div>
      {r.urgency_reason && <p className="text-sm text-muted-foreground">{r.urgency_reason}</p>}
      <div className="grid gap-3 sm:grid-cols-3">
        {([{ key: "cats", label: "Cats", icon: Cat }, { key: "dogs", label: "Dogs", icon: Dog }, { key: "humans", label: "Humans", icon: UserRound }] as const).map(({ key, label, icon: Icon }) => {
          const safety = r.toxicity?.[key];
          return <div key={key} className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-sm"><Icon className="h-4 w-4" /> {label}
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ${safety?.risk === "toxic" ? "bg-destructive/15 text-destructive" : safety?.risk === "non_toxic" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                {safety?.risk === "non_toxic" ? <ShieldCheck className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                {safety?.risk === "toxic" ? "Toxic" : safety?.risk === "non_toxic" ? "Non-toxic" : "Unknown"}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{safety?.details ?? "Not assessed in this saved scan. Do not assume safe."}</p>
          </div>;
        })}
      </div>
      {r.toxicity && <p className="text-xs text-muted-foreground">Photo identification is not a safety guarantee. For suspected ingestion, contact a veterinarian or poison service.</p>}
      {r.contagious && <div className="border-l-2 border-destructive pl-3"><p className="text-sm font-semibold text-destructive">Quarantine recommended</p><p className="mt-1 text-sm">{r.quarantine_guidance ?? "Separate from other plants while seeking advice."}</p></div>}
      {Boolean(r.triage_24h?.length) && <div><h4 className="font-semibold">Next 24 hours</h4><ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">{r.triage_24h?.map((step, i) => <li key={i}>{step}</li>)}</ol></div>}
    </section>
  );
}

export function ScanVitals({ r }: { r: ScanResult }) {
  const vitals = r.care_vitals;
  if (!vitals) return <p className="text-sm text-muted-foreground">Care vitals not assessed in this scan.</p>;
  return <section className="space-y-5 py-2">
    <div><h3 className="text-xl font-semibold">Care vitals</h3><p className="mt-1 text-xs text-muted-foreground">Recommended needs · not measured conditions</p></div>
    <div className="grid gap-5 sm:grid-cols-2">
      {([{ key: "light", label: "Light", icon: Sun, color: "bg-chart-3", ends: ["Low", "Direct sun"] }, { key: "watering", label: "Water / soil moisture", icon: Droplets, color: "bg-chart-2", ends: ["Dry between", "Keep moist"] }, { key: "humidity", label: "Humidity", icon: CloudRain, color: "bg-primary", ends: ["Low", "High"] }, { key: "difficulty", label: "Care difficulty", icon: Sprout, color: "bg-chart-4", ends: ["Easy", "Expert"] }] as const).map(({ key, label, icon: Icon, color, ends }) => {
        const metric = vitals[key];
        return <div key={key} className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold"><Icon className="h-4 w-4 text-muted-foreground" />{label}</div>
          <p className="mt-1 text-sm">{metric.label}</p>
          <div role="meter" aria-label={label} aria-valuemin={1} aria-valuemax={5} aria-valuenow={metric.level} aria-valuetext={metric.label} className="mt-2 grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map(n => <span key={n} className={`h-2 rounded-sm ${n <= metric.level ? color : "bg-muted"}`} />)}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>{ends[0]}</span><span>{ends[1]}</span></div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{metric.guidance}</p>
        </div>;
      })}
    </div>
    {Boolean(r.seasonal_care?.length) && <div className="border-t pt-4"><h4 className="font-semibold">Seasonal care</h4><div className="mt-3 space-y-3">{r.seasonal_care?.map((season, i) => <div key={i} className="border-l-2 border-primary pl-3"><p className="text-sm font-medium">{season.season}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{season.guidance}</p></div>)}</div></div>}
  </section>;
}