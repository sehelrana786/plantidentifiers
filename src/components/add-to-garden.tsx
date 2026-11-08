import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Sprout } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { ScanResult } from "@/lib/scan-schema";

export function AddToGarden({ result, scanId }: { result: ScanResult; scanId?: string }) {
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  return <Button variant="outline" disabled={busy || result.confidence === 0} onClick={async () => {
    setBusy(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Please sign in to save a plant.");
      const { error } = await supabase.from("garden_plants").insert({ user_id: data.user.id, scan_id: scanId ?? null, name: result.plant_name.slice(0, 200), result });
      if (error?.code === "23505") { toast.info("This scan is already in My Garden."); return; }
      if (error) throw new Error("Could not save your plant. Please try again.");
      await client.invalidateQueries({ queryKey: ["garden"] });
      toast.success("Added to My Garden");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save your plant."); }
    finally { setBusy(false); }
  }}><Sprout className="h-4 w-4" />{busy ? "Saving…" : "Add to My Garden"}</Button>;
}