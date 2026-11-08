import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_REMINDERS, ReminderSchema } from "./care-reminders";

export const gardenQuery = queryOptions({
  queryKey: ["garden"],
  queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Please sign in to view your garden.");
    const [plants, reminders] = await Promise.all([
      supabase.from("garden_plants").select("*").order("created_at", { ascending: false }),
      supabase.from("care_reminder_settings").select("*").eq("user_id", auth.user.id).maybeSingle(),
    ]);
    if (plants.error || reminders.error) throw new Error("Your garden could not load. Please try again.");
    return { userId: auth.user.id, plants: plants.data ?? [], reminders: ReminderSchema.parse(reminders.data ?? DEFAULT_REMINDERS) };
  },
});