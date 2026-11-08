import { describe, expect, it } from "vitest";
import { DEFAULT_REMINDERS, dueReminders, ReminderSchema } from "@/lib/care-reminders";

describe("Daily care reminder rules", () => {
  const now = new Date(2026, 10, 8, 20, 0);
  it("schedules exactly one check-in when once daily is selected", () => {
    expect(dueReminders({ ...DEFAULT_REMINDERS, enabled: true, frequency: 1 }, now)).toHaveLength(1);
  });
  it("schedules exactly two check-ins when twice daily is selected", () => {
    expect(dueReminders({ ...DEFAULT_REMINDERS, enabled: true, frequency: 2 }, now)).toHaveLength(2);
  });
  it("rejects frequencies outside once or twice per day", () => {
    expect(ReminderSchema.safeParse({ ...DEFAULT_REMINDERS, frequency: 3 }).success).toBe(false);
  });
  it("does not issue reminders when disabled", () => { expect(dueReminders(DEFAULT_REMINDERS, now)).toEqual([]); });
  it("does not repeat a completed daily slot", () => {
    expect(dueReminders({ ...DEFAULT_REMINDERS, enabled: true, completed_slots: ["2026-11-08:0"] }, now)).toEqual([]);
  });
  it("waits for the chosen local time", () => {
    expect(dueReminders({ ...DEFAULT_REMINDERS, enabled: true }, new Date(2026, 10, 8, 8, 59))).toEqual([]);
  });
});