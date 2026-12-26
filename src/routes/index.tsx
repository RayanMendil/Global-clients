import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Loader2, Minus, Plus, RotateCcw, Search } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DemoNotice, DemoTag } from "@/components/demo-badge";
import { Globe, type GlobeApi } from "@/components/globe/globe";
import { PlaceCombobox } from "@/components/place-combobox";
import { FavoriteButton, WebStatusBadge } from "@/components/prospect-card";
import { Button } from "@/components/ui/button";
import { PROFESSION_SUGGESTIONS } from "@/data/professions";
import { useAppStore, type SearchPlace } from "@/state/app-store";

// La portada no declara og:image para que el alojamiento use la vista previa del proyecto.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Explorador — GLOBAL CLIENTS" },
      {
        name: "description",
        content:
          "Gira el globo terráqueo, escribe una profesión y una ciudad, y encuentra posibles clientes en cualquier lugar del mundo.",
      },
      { property: "og:title", content: "Explorador — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Busca posibles clientes por profesión y ciudad sobre un globo terráqueo 3D.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explorador,
});

const SEARCH_DELAY_MS = 900;

function Explorador() {
  const store = useAppStore();
  const [professionInput, setProfessionInput] = useState(store.profession);
  const [placeInput, setPlaceInput] = useState<SearchPlace | null>(store.searchPlace);
  const [searching, setSearching] = useState(false);
  const globeApi = useRef<GlobeApi | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const profession = professionInput.trim();
    if (!profession) {
      toast.error("Escribe una profesión", { description: "Por ejemplo: electricista o abogado." });
      return;
    }
    if (!placeInput) {
      toast.error("Elige una ciudad o un país");
      return;
    }
    setSearching(true);
    timer.current = window.setTimeout(() => {
      store.runSearch(profession, placeInput);
      setSearching(false);
      toast.success("Búsqueda de demostración lista", {
        description: `${profession} en ${placeInput.label}`,
      });
    }, SEARCH_DELAY_MS);
  };

  const focusPlace = (placeInput ?? store.searchPlace)?.place ?? null;
  const top = store.prospects.slice(0, 6);

  return (
    <div className="relative flex flex-col gap-5 p-4 sm:p-6 lg:h-dvh lg:gap-0 lg:overflow-hidden lg:p-0">
      <h1 className="sr-only">Explorador de clientes</h1>

      {/* Buscador */}
      <section
        aria-label="Buscador de clientes"
        className="z-20 lg:absolute lg:top-6 lg:left-1/2 lg:w-[min(56rem,calc(100%-3rem))] lg:-translate-x-1/2"
      >
        <form
          onSubmit={onSubmit}
          className="rounded-3xl border border-border bg-card/95 p-4 shadow-panel backdrop-blur-md sm:p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              Encuentra clientes en <span className="text-primary">cualquier lugar del mundo</span>
            </h2>
            <DemoTag />
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <label className="relative block">
              <span className="sr-only">Profesión</span>
              <Briefcase
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
                aria-hidden="true"
              />
              <input
                value={professionInput}
                onChange={(event) => setProfessionInput(event.target.value)}
                placeholder="Profesión: electricista, abogado…"
                autoComplete="off"
                maxLength={60}
                className="h-12 w-full rounded-xl border border-input bg-background pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              />
            </label>
            <PlaceCombobox value={placeInput} onChange={setPlaceInput} />
            <Button type="submit" variant="hero" size="xl" disabled={searching}>
              {searching ? <Loader2 className="animate-spin" /> : <Search />}
              {searching ? "Buscando…" : "Encontrar mis clientes"}
            </Button>
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" aria-label="Profesiones sugeridas">
            {PROFESSION_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setProfessionInput(suggestion)}
                className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Globo */}
      <section
        aria-label="Globo terráqueo"
        className="globe-backdrop relative h-[min(92vw,26rem)] overflow-hidden rounded-3xl border border-border lg:absolute lg:inset-0 lg:h-auto lg:rounded-none lg:border-0 lg:pt-44 lg:pr-[24rem]"
      >
        <Globe focus={focusPlace} apiRef={globeApi} />

        <div className="absolute bottom-4 left-4 flex flex-col gap-2 lg:bottom-6 lg:left-6">
          {[
            { label: "Ampliar", icon: Plus, action: () => globeApi.current?.zoomIn() },
            { label: "Reducir", icon: Minus, action: () => globeApi.current?.zoomOut() },
            { label: "Restablecer vista", icon: RotateCcw, action: () => globeApi.current?.reset() },
          ].map(({ label, icon: Icon, action }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={action}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-panel transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>

        <p className="pointer-events-none absolute right-4 bottom-4 hidden rounded-full bg-card/80 px-3 py-1.5 text-[11px] font-medium text-muted-foreground backdrop-blur-sm sm:block lg:right-auto lg:bottom-6 lg:left-20">
          Arrastra para girar · rueda o pellizco para ampliar
        </p>
      </section>

      {/* Resultados */}
      <section
        aria-label="Resultados de la búsqueda"
        className="z-10 flex flex-col rounded-3xl border border-border bg-card/95 shadow-panel backdrop-blur-md lg:absolute lg:top-52 lg:right-6 lg:bottom-6 lg:w-[22.5rem]"
      >
        <div className="border-b border-border p-4">
          <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">Prospectos</p>
          <h2 className="mt-1 truncate text-base font-bold text-foreground">
            {store.prospects.length} · {store.profession}
            {store.searchPlace ? ` en ${store.searchPlace.label}` : ""}
          </h2>
        </div>

        <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
          {top.map((prospect) => (
            <li
              key={prospect.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{prospect.name}</p>
                  <DemoTag />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <WebStatusBadge prospect={prospect} />
                  <span className="text-[11px] font-semibold text-primary">
                    Oportunidad {prospect.score}
                  </span>
                </div>
              </div>
              <FavoriteButton prospect={prospect} />
            </li>
          ))}
        </ul>

        <div className="space-y-3 border-t border-border p-4">
          <DemoNotice />
          <Button asChild className="w-full">
            <Link to="/prospectos">
              Ver todos los prospectos <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
