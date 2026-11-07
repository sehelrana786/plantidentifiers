import { z } from "zod";

const SafetyRiskSchema = z.object({
  risk: z.enum(["toxic", "non_toxic", "unknown"]),
  details: z.string(),
});
const CareMetricSchema = z.object({
  level: z.number().int().min(1).max(5),
  label: z.string(),
  guidance: z.string(),
});

export const BaseScanSchema = z.object({
  plant_name: z.string(),
  scientific_name: z.string(),
  plant_type: z.string(),
  family: z.string(),
  origin: z.string(),
  botanical_details: z.string(),
  is_healthy: z.boolean(),
  disease_name: z.string().nullable(),
  symptoms: z.string().nullable(),
  treatment: z.array(z.string()),
  care_tips: z.array(z.string()),
  confidence: z.number().min(0).max(100),
});

const UpgradeFields = {
  toxicity: z.object({ cats: SafetyRiskSchema, dogs: SafetyRiskSchema, humans: SafetyRiskSchema }),
  urgency: z.enum(["low", "moderate", "high"]),
  urgency_reason: z.string(),
  contagious: z.boolean(),
  quarantine_guidance: z.string().nullable(),
  triage_24h: z.array(z.string()),
  care_vitals: z.object({
    light: CareMetricSchema,
    watering: CareMetricSchema,
    humidity: CareMetricSchema,
    difficulty: CareMetricSchema,
  }).nullable(),
  seasonal_care: z.array(z.object({ season: z.string(), guidance: z.string() })),
};

// Required fields on AI output; older saved scans keep their original findings.
export const ScanResultSchema = BaseScanSchema.extend(UpgradeFields);
export const SavedScanSchema = BaseScanSchema.extend(z.object(UpgradeFields).partial().shape);
export type ScanResult = z.infer<typeof SavedScanSchema>;

export const ScanContextSchema = z.object({
  plant_name: z.string().max(200),
  symptoms: z.string().max(2000).nullable(),
  disease: z.string().max(200).nullable(),
  findings: z.string().max(12000),
});
export type ScanContext = z.infer<typeof ScanContextSchema>;

export function buildScanContext(r: ScanResult, scannedAt?: string): ScanContext {
  return {
    plant_name: r.plant_name.slice(0, 200),
    symptoms: r.symptoms?.slice(0, 2000) ?? null,
    disease: r.disease_name?.slice(0, 200) ?? null,
    findings: JSON.stringify({
      scanned_at: scannedAt ?? null,
      scientific_name: r.scientific_name,
      confidence: r.confidence,
      is_healthy: r.is_healthy,
      treatment: r.treatment,
      care_tips: r.care_tips,
      toxicity: r.toxicity ?? "Not assessed in this scan",
      urgency: r.urgency ?? "Not assessed in this scan",
      urgency_reason: r.urgency_reason,
      contagious: r.contagious,
      quarantine_guidance: r.quarantine_guidance,
      triage_24h: r.triage_24h,
      care_vitals: r.care_vitals,
      seasonal_care: r.seasonal_care,
    }).slice(0, 12000),
  };
}