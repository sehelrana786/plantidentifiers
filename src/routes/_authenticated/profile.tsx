import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Users, ScanLine, HeartPulse, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ResultCard } from "./scan";
import type { ScanResult } from "@/lib/scan.functions";
import { ConsultBotanist } from "@/components/consult-botanist";
import { AddToGarden } from "@/components/add-to-garden";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile — SehlTech" },
      { name: "description", content: "Your SehlTech profile, scan history and usage insights." },
      { property: "og:title", content: "Your Profile — SehlTech" },
      { property: "og:description", content: "Scan history and insights." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const [open, setOpen] = useState<string | null>(null);
  const { data, refetch } = useQuery({
    queryKey: ["profile-data"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Please sign in to view your profile.");
      const [profile, scans, stats] = await Promise.all([
        supabase.from("profiles").select("display_name, created_at").eq("id", u.user.id).maybeSingle(),
        supabase.from("scans").select("id, plant_name, is_healthy, result, created_at").order("created_at", { ascending: false }).limit(100),
        supabase.rpc("get_app_stats"),
      ]);
      return {
        email: u.user?.email ?? "",
        profile: profile.data,
        scans: scans.data ?? [],
        stats: (stats.data ?? { users: 0, scans: 0 }) as { users: number; scans: number },
      };
    },
  });

  const del = async (id: string) => {
    const { error } = await supabase.from("scans").delete().eq("id", id);
    if (error) { toast.error("Could not delete"); return; }
    refetch();
  };

  const scans = data?.scans ?? [];
  const healthy = scans.filter((s) => s.is_healthy).length;
  const name = data?.profile?.display_name || data?.email.split("@")[0] || "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-brand font-display text-2xl text-primary-foreground">
          {name.charAt(0).toUpperCase() || "?"}
        </div>
        <div>
          <h1 className="text-3xl font-semibold">{name}</h1>
          <p className="text-sm text-muted-foreground">{data?.email}</p>
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={ScanLine} label="Your scans" value={scans.length} />
        <Stat icon={HeartPulse} label="Healthy plants" value={scans.length ? `${Math.round((healthy / scans.length) * 100)}%` : "—"} />
        <Stat icon={Users} label="Active users" value={data?.stats.users ?? 0} />
        <Stat icon={ScanLine} label="Total scans (all users)" value={data?.stats.scans ?? 0} />
      </div>

      <h2 className="mt-14 text-2xl font-semibold">Scan history</h2>
      {scans.length === 0 ? (
        <p className="mt-4 text-muted-foreground">No scans yet. Head to the Scanner to identify your first plant.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {scans.map((s) => (
            <div key={s.id} className="rounded-3xl border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <Button variant="ghost" className="h-auto min-w-0 flex-1 flex-col items-start whitespace-normal text-left" onClick={() => setOpen(open === s.id ? null : s.id)}>
                  <p className="font-semibold">{s.plant_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(s.created_at).toLocaleString()} · {s.is_healthy ? "Healthy" : "Needs attention"}
                  </p>
                </Button>
                <ConsultBotanist result={s.result as unknown as ScanResult} scannedAt={s.created_at} />
                <AddToGarden result={s.result as unknown as ScanResult} scanId={s.id} />
                <Button variant="ghost" size="icon" aria-label="Delete scan" onClick={() => del(s.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {open === s.id && (
                <div className="border-t p-4">
                  <ResultCard r={s.result as unknown as ScanResult} scannedAt={s.created_at} scanId={s.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string | number }) {
  return (
    <div className="rounded-3xl border bg-card p-5">
      <Icon className="h-5 w-5 text-primary" />
      <p className="mt-4 font-display text-3xl font-semibold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
