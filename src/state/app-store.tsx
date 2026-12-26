import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { findPlace, type Place } from "@/data/cities";
import { generateDemoProspects, sortByOpportunity, type Prospect } from "@/data/demo-prospects";

export type SearchPlace = { label: string; place: Place | null };

export type Site = {
  id: string;
  prospectId: string;
  businessName: string;
  profession: string;
  place: string;
  status: "Borrador";
  createdLabel: string;
  demo: true;
};

export type Settings = {
  name: string;
  company: string;
  email: string;
  prioritizeNoWebsite: boolean;
  resultsPerSearch: number;
};

type AppStore = {
  profession: string;
  searchPlace: SearchPlace | null;
  prospects: Prospect[];
  favoriteIds: string[];
  sites: Site[];
  settings: Settings;
  runSearch: (profession: string, place: SearchPlace) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  createSite: (prospect: Prospect) => boolean;
  removeSite: (id: string) => void;
  updateSettings: (settings: Settings) => void;
};

const AppStoreContext = createContext<AppStore | null>(null);

const INITIAL_PROFESSION = "Electricista";
const INITIAL_PLACE_ID = "ciudad-madrid-espana";

function buildProspects(profession: string, placeLabel: string, settings: Settings): Prospect[] {
  const list = generateDemoProspects(profession, placeLabel, settings.resultsPerSearch);
  return settings.prioritizeNoWebsite ? sortByOpportunity(list) : list;
}

function siteFor(prospect: Prospect, createdLabel: string): Site {
  return {
    id: `sitio-${prospect.id}`,
    prospectId: prospect.id,
    businessName: prospect.name,
    profession: prospect.profession,
    place: prospect.place,
    status: "Borrador",
    createdLabel,
    demo: true,
  };
}

const DEFAULT_SETTINGS: Settings = {
  name: "",
  company: "",
  email: "",
  prioritizeNoWebsite: true,
  resultsPerSearch: 12,
};

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [profession, setProfession] = useState(INITIAL_PROFESSION);
  const [searchPlace, setSearchPlace] = useState<SearchPlace | null>(() => {
    const place = findPlace(INITIAL_PLACE_ID) ?? null;
    return place ? { label: place.label, place } : null;
  });
  const [prospects, setProspects] = useState<Prospect[]>(() =>
    buildProspects(INITIAL_PROFESSION, "Madrid, España", DEFAULT_SETTINGS),
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    prospects.slice(0, 2).map((p) => p.id),
  );
  const [sites, setSites] = useState<Site[]>(() => {
    const first = prospects[0];
    return first ? [siteFor(first, "Ejemplo inicial")] : [];
  });
  // Empresas ya vistas, para que favoritos y sitios sigan mostrándose tras una búsqueda nueva.
  const [known, setKnown] = useState<Record<string, Prospect>>(() =>
    Object.fromEntries(prospects.map((p) => [p.id, p])),
  );

  const runSearch = useCallback(
    (nextProfession: string, place: SearchPlace) => {
      const list = buildProspects(nextProfession, place.label, settings);
      setProfession(nextProfession);
      setSearchPlace(place);
      setProspects(list);
      setKnown((prev) => ({ ...prev, ...Object.fromEntries(list.map((p) => [p.id, p])) }));
    },
    [settings],
  );

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const createSite = useCallback(
    (prospect: Prospect) => {
      const id = `sitio-${prospect.id}`;
      if (sites.some((site) => site.id === id)) return false;
      const createdLabel = new Date().toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      setSites((prev) => [siteFor(prospect, createdLabel), ...prev]);
      return true;
    },
    [sites],
  );

  const removeSite = useCallback((id: string) => {
    setSites((prev) => prev.filter((site) => site.id !== id));
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      profession,
      searchPlace,
      prospects,
      favoriteIds,
      sites,
      settings,
      runSearch,
      toggleFavorite,
      isFavorite: (id) => favoriteIds.includes(id),
      createSite,
      removeSite,
      updateSettings: setSettings,
    }),
    [profession, searchPlace, prospects, favoriteIds, sites, settings, runSearch, toggleFavorite, createSite, removeSite],
  );

  return (
    <AppStoreContext.Provider value={value}>
      <KnownContext.Provider value={known}>{children}</KnownContext.Provider>
    </AppStoreContext.Provider>
  );
}

const KnownContext = createContext<Record<string, Prospect>>({});

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore debe usarse dentro de AppStoreProvider");
  return store;
}

/** Empresas guardadas como favoritas, aunque sean de búsquedas anteriores. */
export function useFavoriteProspects(): Prospect[] {
  const { favoriteIds } = useAppStore();
  const known = useContext(KnownContext);
  return favoriteIds.flatMap((id) => {
    const prospect = known[id];
    return prospect ? [prospect] : [];
  });
}

/** Todas las empresas vistas en esta sesión (búsqueda actual y anteriores). */
export function useKnownProspects(): Prospect[] {
  const known = useContext(KnownContext);
  return Object.values(known);
}
