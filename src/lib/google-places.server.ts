import { buildTextQuery, mapGooglePlace, type Business } from "@/data/business";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

// Solo datos públicos de la empresa; nada de reseñas, fotos ni datos de personas.
const FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "websiteUri",
  "googleMapsUri",
  "businessStatus",
  "primaryTypeDisplayName",
];
const SEARCH_MASK = `${FIELDS.map((field) => `places.${field}`).join(",")},nextPageToken`;
const DETAILS_MASK = FIELDS.join(",");

export const PAGE_SIZE = 20;
const CITY_BIAS_RADIUS_M = 30_000;

/** Error con un mensaje pensado para mostrarse a la persona usuaria. */
export class SourceError extends Error {}

export function googleMapsConfigured(): boolean {
  return Boolean(process.env["LOVABLE_API_KEY"] && process.env["GOOGLE_MAPS_API_KEY"]);
}

function gatewayHeaders(fieldMask: string): Record<string, string> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["GOOGLE_MAPS_API_KEY"];
  if (!lovableKey || !connectionKey) throw new SourceError("La fuente de datos no está conectada.");
  return {
    Authorization: `Bearer ${lovableKey}`,
    "X-Connection-Api-Key": connectionKey,
    "Content-Type": "application/json",
    "X-Goog-FieldMask": fieldMask,
  };
}

async function failure(response: Response): Promise<SourceError> {
  const body = await response.text();
  console.error(`Google Maps request failed [${response.status}]: ${body}`);
  if (response.status === 403) {
    let reason: string | undefined;
    try {
      const details: Array<{ reason?: string }> = JSON.parse(body)?.error?.details ?? [];
      reason = details.find((d) => d.reason)?.reason;
    } catch {
      reason = undefined;
    }
    if (reason === "API_KEY_HTTP_REFERRER_BLOCKED") {
      return new SourceError(
        "La clave de Google Maps está restringida por sitio web. En Google Cloud Console, cambia las restricciones de la clave de servidor a «Ninguna» o «Direcciones IP».",
      );
    }
    if (reason === "API_KEY_SERVICE_BLOCKED") {
      return new SourceError(
        "La clave de Google Maps no permite buscar lugares. En Google Cloud Console, añade «Places API (New)» a las API permitidas de la clave de servidor.",
      );
    }
    return new SourceError("Google Maps ha denegado la búsqueda (403). Revisa la conexión de Google Maps.");
  }
  if (response.status === 429) {
    return new SourceError("Se ha alcanzado el límite de búsquedas de Google Maps. Inténtalo más tarde.");
  }
  return new SourceError(`Google Maps no ha podido responder (error ${response.status}).`);
}

export async function searchGooglePlaces(input: {
  profession: string;
  place: string;
  lat?: number | undefined;
  lng?: number | undefined;
  pageToken?: string | undefined;
}): Promise<{ businesses: Business[]; nextPageToken: string | null }> {
  const body: Record<string, unknown> = {
    textQuery: buildTextQuery(input.profession, input.place),
    languageCode: "es",
    pageSize: PAGE_SIZE,
  };
  if (input.lat !== undefined && input.lng !== undefined) {
    body["locationBias"] = {
      circle: { center: { latitude: input.lat, longitude: input.lng }, radius: CITY_BIAS_RADIUS_M },
    };
  }
  if (input.pageToken) body["pageToken"] = input.pageToken;

  const response = await fetch(`${GATEWAY_URL}/places/v1/places:searchText`, {
    method: "POST",
    headers: gatewayHeaders(SEARCH_MASK),
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await failure(response);

  const json = (await response.json()) as { places?: unknown[]; nextPageToken?: unknown };
  const businesses = (json.places ?? []).flatMap((raw) => {
    const business = mapGooglePlace(raw);
    return business ? [business] : [];
  });
  return {
    businesses,
    nextPageToken: typeof json.nextPageToken === "string" ? json.nextPageToken : null,
  };
}

/** Datos actuales de una empresa por su identificador. Devuelve null si ya no existe en la fuente. */
export async function fetchGooglePlace(id: string): Promise<Business | null> {
  const response = await fetch(
    `${GATEWAY_URL}/places/v1/places/${encodeURIComponent(id)}?languageCode=es`,
    { headers: gatewayHeaders(DETAILS_MASK) },
  );
  if (response.status === 404 || response.status === 400) {
    await response.text();
    return null;
  }
  if (!response.ok) throw await failure(response);
  return mapGooglePlace(await response.json());
}
