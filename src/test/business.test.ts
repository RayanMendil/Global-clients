import { describe, expect, it } from "vitest";

import { buildTextQuery, isValidPlaceId, mapGooglePlace } from "@/data/business";

describe("empresas reales de la fuente", () => {
  it("copia nombre, dirección, web, teléfono y fuente cuando la fuente los da", () => {
    const business = mapGooglePlace({
      id: "ChIJabcdef123456",
      displayName: { text: "Fontanería Ejemplo" },
      formattedAddress: "Calle Mayor 1, Madrid",
      websiteUri: "https://example.com/",
      internationalPhoneNumber: "+34 910 000 000",
      googleMapsUri: "https://maps.google.com/?cid=1",
      businessStatus: "OPERATIONAL",
    });
    expect(business).toMatchObject({
      id: "ChIJabcdef123456",
      name: "Fontanería Ejemplo",
      address: "Calle Mayor 1, Madrid",
      website: "https://example.com/",
      phone: "+34 910 000 000",
      source: "google_maps",
      sourceLabel: "Google Maps",
      sourceUrl: "https://maps.google.com/?cid=1",
      status: "operativa",
    });
  });

  it("deja vacío lo que la fuente no publica, sin inventarlo", () => {
    const business = mapGooglePlace({ id: "ChIJabcdef123456", displayName: { text: "Taller Sur" } });
    expect(business?.address).toBeNull();
    expect(business?.website).toBeNull();
    expect(business?.phone).toBeNull();
    expect(business?.sourceUrl).toBeNull();
  });

  it("descarta resultados sin nombre o sin identificador", () => {
    expect(mapGooglePlace({ id: "ChIJabcdef123456" })).toBeNull();
    expect(mapGooglePlace({ displayName: { text: "Sin id" } })).toBeNull();
  });

  it("no acepta como enlace web algo que no sea http o https", () => {
    const business = mapGooglePlace({
      id: "ChIJabcdef123456",
      displayName: { text: "Taller" },
      websiteUri: "javascript:alert(1)",
    });
    expect(business?.website).toBeNull();
  });

  it("busca la profesión en el lugar indicado", () => {
    expect(buildTextQuery(" electricista ", "Madrid, España")).toBe("electricista en Madrid, España");
  });

  it("valida el identificador de empresa", () => {
    expect(isValidPlaceId("ChIJabcdef123456")).toBe(true);
    expect(isValidPlaceId("../otra/ruta")).toBe(false);
  });
});
