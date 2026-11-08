import { expect, it } from "vitest";
import { PLANT_GUIDES } from "@/lib/botanical-guide";
it("does not label common toxic houseplants pet-safe", () => {
  for (const id of ["monstera", "snake-plant", "pothos"]) {
    const guide = PLANT_GUIDES.find((plant) => plant.id === id);
    expect(guide?.toxicity).toMatch(/Toxic to cats/);
  }
});