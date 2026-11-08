import { z } from "zod";

export const ReminderSchema = z.object({
  enabled: z.boolean(),
  frequency: z.union([z.literal(1), z.literal(2)]),
  morning_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  evening_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  completed_slots: z.array(z.string()).max(100),
});
export type ReminderSettings = z.infer<typeof ReminderSchema>;
export const DEFAULT_REMINDERS: ReminderSettings = { enabled: false, frequency: 1, morning_time: "09:00", evening_time: "18:00", completed_slots: [] };

export function dueReminders(settings: ReminderSettings, now: Date) {
  if (!settings.enabled) return [];
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const minute = now.getHours() * 60 + now.getMinutes();
  const times = settings.frequency === 2 ? [settings.morning_time, settings.evening_time] : [settings.morning_time];
  return times.flatMap((time, index) => {
    const h = Number(time.slice(0, 2));
    const m = Number(time.slice(3, 5));
    const id = `${day}:${index}`;
    return minute >= h * 60 + m && !settings.completed_slots.includes(id) ? [{ id, time }] : [];
  });
}