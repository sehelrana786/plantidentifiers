import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gardenQuery } from "@/lib/garden-data";
import { dueReminders } from "@/lib/care-reminders";

export function CareBell() {
  const { data } = useQuery(gardenQuery);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const timer = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(timer); }, []);
  const count = data && now && data.plants.length ? dueReminders(data.reminders, now).length : 0;
  return <Button asChild variant="ghost" size="icon"><Link to="/notifications" aria-label={`Care notifications${count ? `, ${count} due` : ""}`} title="Care notifications" className="relative"><Bell className="h-5 w-5" />{count > 0 && <span className="absolute right-0 top-0 grid h-4 w-4 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">{count}</span>}</Link></Button>;
}