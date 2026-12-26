import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Place } from "@/data/cities";
import type { Business } from "@/data/business";
import { supabase } from "@/integrations/supabase/client";
import { getBusinessesByIds, getSourceStatus, searchBusinesses } from "@/lib/businesses.functions";
import { useAuth } from "@/state/auth";

export type SearchPlace = { label: string; place: Place | null };

export type SearchState = {
  status: "idle" | "loading" | "ok" | "not_connected" | "error";
  profession: string;
  place: SearchPlace | null;
  businesses: Business[];
  nextPageToken: string | null;
  loadingMore: boolean;
  message: string | null;
};

/** Borrador de sitio web para una empresa. Solo vive mientras la página está abierta. */
export type Site = {
  id: string;
  businessId: string;
  businessName: string;
  category: string | null;
  address: string | null;
  createdLabel: string;
};

type AppStore = {
  search: SearchState;
  /** null mientras se comprueba; false si no hay ninguna fuente de datos conectada. */
  sourceConnected: boolean | null;
  favoriteIds: string[];
  sites: Site[];
  runSearch: (profession: string, place: SearchPlace) => Promise<void>;
  loadMore: () => Promise<void>;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (business: Business) => Promise<"added" | "removed" | "signed_out" | "failed">;
  createSite: (business: Business) => boolean;
  removeSite: (id: string) => void;
};

const EMPTY_SEARCH: SearchState = {
  status: "idle",
  profession: "",
  place: null,
  businesses: [],
  nextPageToken: null,
  loadingMore: false,
  message: null,
};

const SESSION_EXPIRED = "Tu sesión ha caducado. Vuelve a iniciar sesión para buscar.";

const AppStoreContext = createContext<AppStore | null>(null);
const KnownContext = createContext<Record<string, Business>>({});

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const queryClient = useQueryClient();
  const search = useServerFn(searchBusinesses);
  const fetchStatus = useServerFn(getSourceStatus);

  const [state, setState] = useState<SearchState>(EMPTY_SEARCH);
  const [sites, setSites] = useState<Site[]>([]);
  // Empresas vistas en esta sesión (no se guardan en ningún sitio).
  const [known, setKnown] = useState<Record<string, Business>>({});
  const requestId = useRef(0);

  // Al cerrar sesión o cambiar de cuenta no debe quedar nada de la anterior en pantalla.
  useEffect(() => {
    requestId.current += 1;
    setState(EMPTY_SEARCH);
    setSites([]);
    setKnown({});
  }, [userId]);

  const statusQuery = useQuery({
    queryKey: ["source-status"],
    queryFn: () => fetchStatus(),
    staleTime: 5 * 60_000,
  });

  const favoritesKey = useMemo(() => ["favorites", userId] as const, [userId]);
  const favoritesQuery = useQuery({
    queryKey: favoritesKey,
    enabled: userId !== null,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("place_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((row) => row.place_id);
    },
  });
  const favoriteIds = useMemo(
    () => (userId ? (favoritesQuery.data ?? []) : []),
    [userId, favoritesQuery.data],
  );

  const remember = useCallback((list: Business[]) => {
    if (list.length === 0) return;
    setKnown((prev) => ({ ...prev, ...Object.fromEntries(list.map((b) => [b.id, b])) }));
  }, []);

  const request = useCallback(
    async (profession: string, place: SearchPlace, pageToken: string | null) => {
      const coords =
        place.place?.kind === "ciudad" ? { lat: place.place.lat, lng: place.place.lng } : {};
      return search({
        data: { profession, place: place.label, ...coords, ...(pageToken ? { pageToken } : {}) },
      });
    },
    [search],
  );

  const runSearch = useCallback(
    async (profession: string, place: SearchPlace) => {
      const id = ++requestId.current;
      setState({ ...EMPTY_SEARCH, status: "loading", profession, place });
      try {
        const result = await request(profession, place, null);
        if (id !== requestId.current) return;
        if (result.status === "ok") {
          remember(result.businesses);
          setState({
            ...EMPTY_SEARCH,
            status: "ok",
            profession,
            place,
            businesses: result.businesses,
            nextPageToken: result.nextPageToken,
          });
        } else if (result.status === "not_connected") {
          void queryClient.invalidateQueries({ queryKey: ["source-status"] });
          setState({ ...EMPTY_SEARCH, status: "not_connected", profession, place });
        } else {
          setState({ ...EMPTY_SEARCH, status: "error", profession, place, message: result.message });
        }
      } catch (error) {
        if (id !== requestId.current) return;
        console.error(error);
        setState({ ...EMPTY_SEARCH, status: "error", profession, place, message: SESSION_EXPIRED });
      }
    },
    [request, remember, queryClient],
  );

  const loadMore = useCallback(async () => {
    const { status, place, profession, nextPageToken, loadingMore } = state;
    if (status !== "ok" || !place || !nextPageToken || loadingMore) return;
    const id = requestId.current;
    setState((prev) => ({ ...prev, loadingMore: true, message: null }));
    try {
      const result = await request(profession, place, nextPageToken);
      if (id !== requestId.current) return;
      if (result.status === "ok") {
        remember(result.businesses);
        setState((prev) => {
          const seen = new Set(prev.businesses.map((b) => b.id));
          return {
            ...prev,
            loadingMore: false,
            businesses: [...prev.businesses, ...result.businesses.filter((b) => !seen.has(b.id))],
            nextPageToken: result.nextPageToken,
          };
        });
      } else {
        setState((prev) => ({
          ...prev,
          loadingMore: false,
          message:
            result.status === "error" ? result.message : "La fuente de datos ya no está conectada.",
        }));
      }
    } catch (error) {
      if (id !== requestId.current) return;
      console.error(error);
      setState((prev) => ({ ...prev, loadingMore: false, message: SESSION_EXPIRED }));
    }
  }, [state, request, remember]);

  const favoriteMutation = useMutation({
    mutationFn: async ({ business, add }: { business: Business; add: boolean }) => {
      if (add) {
        const { error } = await supabase
          .from("favorites")
          .upsert(
            { place_id: business.id, source: business.source },
            { onConflict: "user_id,source,place_id", ignoreDuplicates: true },
          );
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("place_id", business.id)
          .eq("source", business.source);
        if (error) throw error;
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoritesKey }),
  });

  const toggleFavorite = useCallback<AppStore["toggleFavorite"]>(
    async (business) => {
      if (!userId) return "signed_out";
      const add = !favoriteIds.includes(business.id);
      remember([business]);
      try {
        await favoriteMutation.mutateAsync({ business, add });
        return add ? "added" : "removed";
      } catch (error) {
        console.error(error);
        return "failed";
      }
    },
    [userId, favoriteIds, favoriteMutation, remember],
  );

  const createSite = useCallback(
    (business: Business) => {
      const id = `sitio-${business.id}`;
      if (sites.some((site) => site.id === id)) return false;
      remember([business]);
      const createdLabel = new Date().toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      setSites((prev) => [
        {
          id,
          businessId: business.id,
          businessName: business.name,
          category: business.category,
          address: business.address,
          createdLabel,
        },
        ...prev,
      ]);
      return true;
    },
    [sites, remember],
  );

  const removeSite = useCallback((id: string) => {
    setSites((prev) => prev.filter((site) => site.id !== id));
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      search: state,
      sourceConnected: statusQuery.data ? statusQuery.data.googleMaps : null,
      favoriteIds,
      sites,
      runSearch,
      loadMore,
      isFavorite: (id) => favoriteIds.includes(id),
      toggleFavorite,
      createSite,
      removeSite,
    }),
    [state, statusQuery.data, favoriteIds, sites, runSearch, loadMore, toggleFavorite, createSite, removeSite],
  );

  return (
    <AppStoreContext.Provider value={value}>
      <KnownContext.Provider value={known}>{children}</KnownContext.Provider>
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore debe usarse dentro de AppStoreProvider");
  return store;
}

/** Empresas vistas en esta sesión: resultados de búsqueda y favoritas ya cargadas. */
export function useKnownBusinesses(): Business[] {
  return Object.values(useContext(KnownContext));
}

const MAX_FAVORITES_SHOWN = 20;

/**
 * Empresas favoritas con sus datos actuales. De cada favorita solo se guarda el identificador,
 * así que los datos que no estén ya en pantalla se vuelven a pedir a la fuente.
 */
export function useFavoriteBusinesses() {
  const { favoriteIds } = useAppStore();
  const known = useContext(KnownContext);
  const fetchDetails = useServerFn(getBusinessesByIds);

  const shownIds = favoriteIds.slice(0, MAX_FAVORITES_SHOWN);
  const missing = shownIds.filter((id) => !known[id]);
  const detailsQuery = useQuery({
    queryKey: ["favorite-details", missing],
    enabled: missing.length > 0,
    staleTime: Infinity,
    queryFn: () => fetchDetails({ data: { ids: missing } }),
  });

  const fetched = detailsQuery.data?.status === "ok" ? detailsQuery.data.businesses : [];
  const byId = new Map<string, Business>(fetched.map((b) => [b.id, b]));
  const businesses = shownIds.flatMap((id) => {
    const business = known[id] ?? byId.get(id);
    return business ? [business] : [];
  });

  return {
    businesses,
    total: favoriteIds.length,
    hidden: favoriteIds.length - shownIds.length,
    loading: missing.length > 0 && detailsQuery.isLoading,
    error:
      detailsQuery.data?.status === "error"
        ? detailsQuery.data.message
        : detailsQuery.data?.status === "not_connected"
          ? "La fuente de datos no está conectada, así que no se pueden mostrar los datos de tus favoritas."
          : detailsQuery.isError
            ? "No se han podido cargar tus empresas guardadas."
            : null,
  };
}
