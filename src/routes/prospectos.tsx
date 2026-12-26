import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Heart, Loader2, Search } from "lucide-react";
import { z } from "zod";

import { BusinessCard } from "@/components/business-card";
import { Notice, SignInNotice, SourceNotConnectedNotice } from "@/components/notices";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/data/cities";
import { cn } from "@/lib/utils";
import { useAppStore, useFavoriteBusinesses } from "@/state/app-store";
import { useAuth } from "@/state/auth";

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
        content: "Las empresas reales encontradas en tu búsqueda, con su fuente, y tus favoritas guardadas.",
      },
      { property: "og:title", content: "Prospectos — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Empresas reales encontradas, con su fuente, y favoritas guardadas.",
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
  const { search, sourceConnected, loadMore } = useAppStore();
  const favorites = useFavoriteBusinesses();
  const { ready, user } = useAuth();

  const showFavorites = vista === "favoritos";
  const source = showFavorites ? favorites.businesses : search.businesses;
  const query = normalizeText(q ?? "");
  const visible = query ? source.filter((b) => normalizeText(b.name).includes(query)) : source;

  const tabs = [
    { id: "todos", label: "Encontrados", count: search.businesses.length },
    { id: "favoritos", label: "Favoritos", count: favorites.total },
  ];

  const emptyState = () => {
    if (ready && !user) {
      return (
        <SignInNotice>
          {showFavorites
            ? "Tus empresas favoritas se guardan en tu cuenta."
            : "Para buscar empresas reales necesitas una cuenta."}
        </SignInNotice>
      );
    }
    if (sourceConnected === false || search.status === "not_connected") {
      return <SourceNotConnectedNotice />;
    }
    if (showFavorites) {
      if (favorites.loading) {
        return (
          <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Cargando tus favoritas…
          </p>
        );
      }
      if (favorites.error) return <Notice title="No se han podido cargar">{favorites.error}</Notice>;
    } else {
      if (search.status === "loading") {
        return (
          <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Buscando empresas…
          </p>
        );
      }
      if (search.status === "error") {
        return <Notice title="No se ha podido completar la búsqueda">{search.message}</Notice>;
      }
    }
    return (
      <div className="rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
        <Heart className="mx-auto size-8 text-primary" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-bold text-foreground">
          {query
            ? "Ninguna empresa coincide con ese nombre"
            : showFavorites
              ? "Todavía no has guardado favoritas"
              : search.status === "ok"
                ? "La fuente no ha devuelto empresas para esta búsqueda"
                : "Todavía no has buscado"}
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
          {showFavorites && !query
            ? "Pulsa el corazón de cualquier empresa para guardarla aquí."
            : "Haz una búsqueda en el Explorador para ver aquí empresas reales."}
        </p>
      </div>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Prospectos"
        title="Tus posibles clientes"
        description={
          search.status === "ok" && search.place
            ? `Última búsqueda: ${search.profession} en ${search.place.label}. Datos públicos tal y como los ofrece la fuente.`
            : "Aquí aparecen las empresas reales encontradas en el Explorador, con su fuente."
        }
        actions={
          <Button asChild variant="outline">
            <Link to="/">
              <Compass /> Nueva búsqueda
            </Link>
          </Button>
        }
      />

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
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
          {showFavorites && favorites.hidden > 0 ? (
            <p className="text-center text-xs text-muted-foreground">
              Se muestran tus 20 favoritas más recientes; tienes {favorites.hidden} más guardadas.
            </p>
          ) : null}
          {!showFavorites && search.message ? (
            <Notice title="No se han podido cargar más resultados">{search.message}</Notice>
          ) : null}
          {!showFavorites && search.nextPageToken && !query ? (
            <div className="flex justify-center">
              <Button variant="outline" disabled={search.loadingMore} onClick={() => void loadMore()}>
                {search.loadingMore ? <Loader2 className="animate-spin" /> : null}
                Cargar más empresas
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        emptyState()
      )}
    </div>
  );
}
