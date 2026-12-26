import { createFileRoute, Link } from "@tanstack/react-router";
import { Globe2, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

import { DemoNotice, DemoTag } from "@/components/demo-badge";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useAppStore, type Site } from "@/state/app-store";

export const Route = createFileRoute("/mis-sitios")({
  head: () => ({
    meta: [
      { title: "Mis sitios — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Los borradores de sitios web que preparas para ofrecer a tus posibles clientes.",
      },
      { property: "og:title", content: "Mis sitios — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Borradores de sitios web para ofrecer a tus posibles clientes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MisSitios,
});

function SitePreview({ site }: { site: Site }) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      <div className="flex items-center gap-1.5 border-b border-border bg-muted px-3 py-2">
        <span className="size-2 rounded-full bg-border" />
        <span className="size-2 rounded-full bg-border" />
        <span className="size-2 rounded-full bg-border" />
        <span className="ml-2 h-3 flex-1 rounded-full bg-background" />
      </div>
      <div className="bg-gradient-primary px-4 py-6 text-primary-foreground">
        <p className="text-[10px] font-semibold tracking-widest uppercase opacity-80">
          {site.profession}
        </p>
        <p className="font-display mt-1 line-clamp-2 text-sm leading-snug font-bold">
          {site.businessName}
        </p>
        <span className="mt-3 inline-block rounded-full bg-primary-foreground px-2.5 py-1 text-[10px] font-bold text-primary">
          Pedir presupuesto
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        <span className="h-8 rounded-md bg-secondary" />
        <span className="h-8 rounded-md bg-secondary" />
        <span className="h-8 rounded-md bg-secondary" />
      </div>
    </div>
  );
}

function MisSitios() {
  const { sites, removeSite } = useAppStore();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Mis sitios"
        title="Sitios web para tus clientes"
        description="Prepara un sitio web para una empresa que no lo tiene y úsalo como propuesta para conseguirla como cliente."
        actions={
          <Button asChild>
            <Link to="/prospectos">
              <Users /> Elegir un prospecto
            </Link>
          </Button>
        }
      />

      <DemoNotice>
        Los sitios son borradores de ejemplo: la creación y publicación real de sitios aún no está
        disponible.
      </DemoNotice>

      {sites.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {sites.map((site) => (
            <article
              key={site.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-panel"
            >
              <SitePreview site={site} />
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-sm font-bold text-foreground">
                      {site.businessName}
                    </h2>
                    <DemoTag />
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{site.place}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-accent px-2 py-0.5 font-semibold text-accent-foreground">
                      {site.status}
                    </span>{" "}
                    · {site.createdLabel}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Eliminar el borrador de ${site.businessName}`}
                  onClick={() => {
                    removeSite(site.id);
                    toast("Borrador eliminado", { description: site.businessName });
                  }}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
          <Globe2 className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-foreground">Todavía no tienes sitios</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
            En Prospectos, pulsa «Crear sitio» en una empresa para añadir aquí su borrador.
          </p>
        </div>
      )}
    </div>
  );
}
