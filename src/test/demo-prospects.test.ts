import { describe, expect, it } from "vitest";

import { generateDemoProspects, opportunityScore } from "@/data/demo-prospects";

describe("empresas de demostración", () => {
  it("marca cada empresa generada como dato de demostración", () => {
    const prospects = generateDemoProspects("electricista", "Madrid, España", 12);
    expect(prospects).toHaveLength(12);
    expect(new Set(prospects.map((p) => p.name)).size).toBe(12);
    for (const prospect of prospects) {
      expect(prospect.demo).toBe(true);
      expect(prospect.email.endsWith(".demo")).toBe(true);
      expect(prospect.address).toContain("Dirección de ejemplo");
    }
  });

  it("devuelve la misma lista para la misma profesión y lugar", () => {
    const first = generateDemoProspects("Fontanero", "Lisboa, Portugal");
    const second = generateDemoProspects("Fontanero", "Lisboa, Portugal");
    expect(second.map((p) => p.name)).toEqual(first.map((p) => p.name));
  });

  it("puntúa más alto a una empresa sin sitio web", () => {
    expect(opportunityScore("sin-web", 4.5, 80)).toBeGreaterThan(
      opportunityScore("con-web", 4.5, 80),
    );
  });
});
