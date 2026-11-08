import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Bell, Check, Leaf } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { gardenQuery } from "@/lib/garden-data";
import { dueReminders, ReminderSchema, type ReminderSettings } from "@/lib/care-reminders";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/notifications")({
  loader: ({ context }) => context.queryClient.ensureQueryData(gardenQuery),
  head: () => ({ meta: [
    { title: "Care Reminders — SehlTech" }, { name: "description", content: "Daily care reminders for your personal garden." },
    { property: "og:title", content: "Care Reminders — SehlTech" }, { property: "og:description", content: "Manage daily plant-care reminders." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: NotificationsPage,
});
function NotificationsPage() {
  const { data } = useSuspenseQuery(gardenQuery);
  const client = useQueryClient();
  const [settings, setSettings] = useState(data.reminders);
  const [now, setNow] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setNow(new Date()); const timer = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(timer); }, []);
  useEffect(() => setSettings(data.reminders), [data.reminders]);
  const save = async (next: ReminderSettings) => {
    setBusy(true);
    try {
      const clean = ReminderSchema.parse(next);
      const { error } = await supabase.from("care_reminder_settings").upsert({ user_id: data.userId, ...clean });
      if (error) throw new Error("Could not save reminders. Please try again.");
      await client.invalidateQueries({ queryKey: ["garden"] }); toast.success("Reminders saved");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save reminders."); } finally { setBusy(false); }
  };
  const due = now && data.plants.length ? dueReminders(data.reminders, now) : [];
  return <main className="mx-auto max-w-3xl px-4 py-12">
    <Bell className="h-9 w-9 text-primary" /><h1 className="mt-4 text-4xl font-semibold">Care reminders</h1>
    <p className="mt-3 text-sm text-muted-foreground">In-app reminders · Your device’s local time · Available while SehlTech is open</p>
    <section className="mt-8 border-y py-6"><div className="flex items-center justify-between gap-4"><h2 className="text-xl font-semibold">Daily garden check-in</h2><Switch aria-label="Enable daily reminders" checked={settings.enabled} onCheckedChange={(enabled) => setSettings({ ...settings, enabled })} /></div>
      <div className="mt-5 flex gap-2" role="group" aria-label="Daily reminder frequency">{([1, 2] as const).map((frequency) => <Button key={frequency} variant={settings.frequency === frequency ? "default" : "outline"} onClick={() => setSettings({ ...settings, frequency })}>{frequency === 1 ? "Once a day" : "Twice a day"}</Button>)}</div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm">First reminder<Input className="mt-2" type="time" value={settings.morning_time} onChange={(e) => setSettings({ ...settings, morning_time: e.target.value })} /></label>{settings.frequency === 2 && <label className="text-sm">Second reminder<Input className="mt-2" type="time" value={settings.evening_time} onChange={(e) => setSettings({ ...settings, evening_time: e.target.value })} /></label>}</div>
      <Button className="mt-5" disabled={busy} onClick={() => save(settings)}>{busy ? "Saving…" : "Save reminders"}</Button>
    </section>
    <section className="mt-8"><h2 className="text-xl font-semibold">Notifications</h2>{due.length === 0 ? <p className="mt-4 text-muted-foreground">{data.plants.length === 0 ? "Add a plant to My Garden to start care check-ins." : data.reminders.enabled ? "You’re all caught up. Your next check-in will appear here." : "Daily reminders are off."}</p> : due.map((slot) => <article key={slot.id} className="mt-4 rounded-lg border bg-card p-5"><div className="flex items-center gap-3"><Leaf className="h-5 w-5 text-primary" /><h3 className="font-semibold">Your garden check-in · {slot.time}</h3></div><p className="mt-3 text-sm text-muted-foreground">Check soil before watering, look for new leaf damage, and review each plant’s care notes.</p><p className="mt-3 break-words text-sm">{data.plants.map((p) => p.name).join(" · ")}</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" asChild><Link to="/garden">My Garden</Link></Button><Button disabled={busy} onClick={() => save({ ...data.reminders, completed_slots: [...data.reminders.completed_slots.slice(-50), slot.id] })}><Check className="h-4 w-4" />Mark done</Button></div></article>)}</section>
  </main>;
}