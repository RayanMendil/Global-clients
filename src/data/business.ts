/** Una empresa real tal y como la devuelve una fuente de datos. Nunca se rellenan campos que la fuente no da. */
export type Business = {
  id: string;
  source: "google_maps";
  sourceLabel: string;
  /** Enlace a la ficha pública de la empresa en la fuente. */
  sourceUrl: string | null;
  name: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  category: string | null;
  status: "operativa" | "cerrada-temporalmente" | "cerrada-permanentemente" | null;
};

export type SearchResult =
  | { status: "ok"; businesses: Business[]; nextPageToken: string | null }
  | { status: "not_connected" }
  | { status: "error"; message: string };

export const GOOGLE_MAPS_LABEL = "Google Maps";

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function httpUrl(value: unknown): string | null {
  const raw = text(value);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

const STATUS: Record<string, Business["status"]> = {
  OPERATIONAL: "operativa",
  CLOSED_TEMPORARILY: "cerrada-temporalmente",
  CLOSED_PERMANENTLY: "cerrada-permanentemente",
};

/** Convierte un lugar de Google Places en una empresa. Devuelve null si falta el identificador o el nombre. */
export function mapGooglePlace(raw: unknown): Business | null {
  if (!raw || typeof raw !== "object") return null;
  const place = raw as Record<string, unknown>;
  const id = text(place["id"]);
  const displayName = place["displayName"] as Record<string, unknown> | undefined;
  const name = text(displayName?.["text"]);
  if (!id || !name) return null;
  const category = place["primaryTypeDisplayName"] as Record<string, unknown> | undefined;
  return {
    id,
    source: "google_maps",
    sourceLabel: GOOGLE_MAPS_LABEL,
    sourceUrl: httpUrl(place["googleMapsUri"]),
    name,
    address: text(place["formattedAddress"]),
    website: httpUrl(place["websiteUri"]),
    phone: text(place["internationalPhoneNumber"]) ?? text(place["nationalPhoneNumber"]),
    category: text(category?.["text"]),
    status: STATUS[text(place["businessStatus"]) ?? ""] ?? null,
  };
}

export function buildTextQuery(profession: string, place: string): string {
  return `${profession.trim()} en ${place.trim()}`;
}

export function isValidPlaceId(id: string): boolean {
  return /^[A-Za-z0-9_-]{10,300}$/.test(id);
}
