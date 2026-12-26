import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Heart, Search } from "lucide-react";
import { z } from "zod";

import { DemoNotice } from "@/components/demo-badge";
import { PageHeader } from "@/components/page-header";
import { ProspectCard } from "@/components/prospect-card";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/data/cities";
import { cn } from "@/lib/utils";
import { useAppStore, useFavoriteProspects } from "@/state/app-store";

const searchSchema = z.object({
  vista: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/prospectos")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Prospectos — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Los posibles clientes encontrados en tu búsqueda y tus empresas favoritas guardadas.",
      },
      { property: "og:title", content: "Prospectos — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Posibles clientes encontrados y empresas favoritas guardadas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Prospectos,
});

function Prospectos() {
  const { vista, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const store = useAppStore();
  const favorites = useFavoriteProspects();

  const showFavorites = vista === "favoritos";
  const source = showFavorites ? favorites : store.prospects;
  const query = normalizeText(q ?? "");
  const visible = query ? source.filter((p) => normalizeText(p.name).includes(query)) : source;

  const tabs = [
    { id: "todos", label: "Encontrados", count: store.prospects.length },
    { id: "favoritos", label: "Favoritos", count: favorites.length },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Prospectos"
        title="Tus posibles clientes"
        description={
          store.searchPlace
            ? `Última búsqueda: ${store.profession} en ${store.searchPlace.label}.`
            : "Aquí aparecen las empresas encontradas en el Explorador."
        }
        actions={
          <Button asChild variant="outline">
            <Link to="/">
              <Compass /> Nueva búsqueda
            </Link>
          </Button>
        }
      />

      <DemoNotice />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Vista" className="inline-flex rounded-xl bg-secondary p-1">
          {tabs.map((tab) => {
            const active = (tab.id === "favoritos") === showFavorites;
            return (
              <Link
                key={tab.id}
                to="/prospectos"
                role="tab"
                aria-selected={active}
                search={(prev) =>
                  tab.id === "favoritos"
                    ? { ...prev, vista: "favoritos" }
                    : { ...(prev.q ? { q: prev.q } : {}) }
                }
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.id === "favoritos" ? <Heart className="size-4" aria-hidden="true" /> : null}
                {tab.label}
                <span className="rounded-full bg-accent px-1.5 text-xs text-accent-foreground">
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        <label className="relative block sm:w-72">
          <span className="sr-only">Filtrar por nombre</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={q ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              void navigate({
                to: ".",
                replace: true,
                search: (prev) => ({
                  ...(prev.vista ? { vista: prev.vista } : {}),
                  ...(value ? { q: value } : {}),
                }),
              });
            }}
            placeholder="Filtrar por nombre…"
            className="h-10 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          />
        </label>
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((prospect) => (
            <ProspectCard key={prospect.id} prospect={prospect} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
          <Heart className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-foreground">
            {query
              ? "Ninguna empresa coincide con ese nombre"
              : showFavorites
                ? "Todavía no has guardado favoritas"
                : "Todavía no hay prospectos"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
            {showFavorites && !query
              ? "Pulsa el corazón de cualquier empresa para guardarla aquí."
              : "Prueba con otra búsqueda en el Explorador."}
          </p>
        </div>
      )}
    </div>
  );
}
