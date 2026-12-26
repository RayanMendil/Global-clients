import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { isValidPlaceId, type Business, type SearchResult } from "@/data/business";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import {
  fetchGooglePlace,
  googleMapsConfigured,
  searchGooglePlaces,
  SourceError,
} from "./google-places.server";

const MAX_DETAILS = 20;
const DETAILS_CONCURRENCY = 4;

/** Indica solo si hay una fuente conectada; no llama a la fuente ni devuelve datos. */
export const getSourceStatus = createServerFn({ method: "GET" }).handler(async () => ({
  googleMaps: googleMapsConfigured(),
}));

const searchInput = z.object({
  profession: z.string().trim().min(1).max(60),
  place: z.string().trim().min(1).max(120),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  pageToken: z.string().min(1).max(4000).optional(),
});

/** Busca empresas reales. Exige sesión iniciada para que nadie ajeno consuma la cuota de la fuente. */
export const searchBusinesses = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => searchInput.parse(data))
  .handler(async ({ data }): Promise<SearchResult> => {
    if (!googleMapsConfigured()) return { status: "not_connected" };
    try {
      const result = await searchGooglePlaces(data);
      return { status: "ok", ...result };
    } catch (error) {
      if (!(error instanceof SourceError)) console.error(error);
      return {
        status: "error",
        message:
          error instanceof SourceError
            ? error.message
            : "No se ha podido consultar la fuente de datos. Inténtalo de nuevo.",
      };
    }
  });

const detailsInput = z.object({
  ids: z.array(z.string().refine(isValidPlaceId)).min(1).max(MAX_DETAILS),
});

/** Datos actuales de las empresas guardadas: de ellas solo se guarda el identificador. */
export const getBusinessesByIds = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => detailsInput.parse(data))
  .handler(async ({ data }): Promise<SearchResult> => {
    if (!googleMapsConfigured()) return { status: "not_connected" };
    try {
      const ids = [...new Set(data.ids)];
      const businesses: Business[] = [];
      for (let i = 0; i < ids.length; i += DETAILS_CONCURRENCY) {
        const batch = await Promise.all(
          ids.slice(i, i + DETAILS_CONCURRENCY).map((id) => fetchGooglePlace(id)),
        );
        for (const business of batch) if (business) businesses.push(business);
      }
      return { status: "ok", businesses, nextPageToken: null };
    } catch (error) {
      if (!(error instanceof SourceError)) console.error(error);
      return {
        status: "error",
        message:
          error instanceof SourceError
            ? error.message
            : "No se han podido cargar tus empresas guardadas. Inténtalo de nuevo.",
      };
    }
  });
