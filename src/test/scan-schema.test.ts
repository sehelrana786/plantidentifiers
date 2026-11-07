import { describe, expect, it } from "vitest";
import { BaseScanSchema, SavedScanSchema, ScanResultSchema, ScanContextSchema, buildScanContext } from "@/lib/scan-schema";

const base = { plant_name: "Monstera", scientific_name: "Monstera deliciosa", plant_type: "Tropical", family: "Araceae", origin: "Central America", botanical_details: "Fenestrated leaves", is_healthy: false, disease_name: "Root stress", symptoms: "Yellow leaves", treatment: ["Check drainage"], care_tips: ["Bright indirect light"], confidence: 85 };
const metric = { level: 3, label: "Bright indirect", guidance: "Avoid harsh midday sun" };
const enhanced = { ...base, toxicity: { cats: { risk: "toxic", details: "Calcium oxalate" }, dogs: { risk: "toxic", details: "Calcium oxalate" }, humans: { risk: "toxic", details: "Do not ingest" } }, urgency: "moderate", urgency_reason: "Check roots promptly", contagious: false, quarantine_guidance: null, triage_24h: ["Check roots and drainage today"], care_vitals: { light: metric, watering: metric, humidity: metric, difficulty: metric }, seasonal_care: [{ season: "Growing season", guidance: "Adapt watering to growth" }] };

describe("Botanical scan rules", () => {
  it("requires independent toxicity assessments for cats, dogs and humans", () => {
    expect(ScanResultSchema.parse(enhanced).toxicity.cats.risk).toBe("toxic");
    for (const key of ["cats", "dogs", "humans"]) {
      const toxicity = { ...enhanced.toxicity } as Record<string, unknown>;
      delete toxicity[key];
      expect(ScanResultSchema.safeParse({ ...enhanced, toxicity }).success).toBe(false);
    }
  });
  it("allows only low, moderate and high urgency", () => {
    for (const urgency of ["low", "moderate", "high"]) expect(ScanResultSchema.safeParse({ ...enhanced, urgency }).success).toBe(true);
    expect(ScanResultSchema.safeParse({ ...enhanced, urgency: "urgent" }).success).toBe(false);
  });
  it("limits care meters to whole levels from 1 to 5", () => {
    for (const level of [0, 6, 2.5]) expect(ScanResultSchema.safeParse({ ...enhanced, care_vitals: { ...enhanced.care_vitals, light: { ...metric, level } } }).success).toBe(false);
  });
  it("does not invent safety findings for older saved scans", () => {
    const saved = SavedScanSchema.parse(base);
    expect(saved.toxicity).toBeUndefined();
    expect(saved.urgency).toBeUndefined();
    expect(ScanResultSchema.safeParse(base).success).toBe(false);
  });
  it("bridges plant name, symptoms, disease and recent findings into chat", () => {
    const r = SavedScanSchema.parse(enhanced);
    const context = buildScanContext(r, "2026-11-07T05:04:00Z");
    expect(context.plant_name).toBe("Monstera");
    expect(context.symptoms).toBe("Yellow leaves");
    expect(context.disease).toBe("Root stress");
    expect(JSON.parse(context.findings).scanned_at).toBe("2026-11-07T05:04:00Z");
    expect(JSON.parse(context.findings).triage_24h).toEqual(["Check roots and drainage today"]);
    expect(ScanContextSchema.safeParse(context).success).toBe(true);
    expect(ScanContextSchema.safeParse({ ...context, findings: "x".repeat(12001) }).success).toBe(false);
  });
  it("retains base diagnosis validation", () => {
    expect(BaseScanSchema.safeParse(base).success).toBe(true);
  });
});