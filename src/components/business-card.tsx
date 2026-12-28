import { Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, Globe2, Heart, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Business } from "@/data/business";
import { telUrl, whatsappUrl } from "@/data/contact";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/state/app-store";

const NOT_AVAILABLE = "No disponible en la fuente";

export function FavoriteButton({ business }: { business: Business }) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const navigate = useNavigate();
  const active = isFavorite(business.id);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={
        active ? `Quitar ${business.name} de favoritos` : `Guardar ${business.name} en favoritos`
      }
      onClick={async () => {
        const outcome = await toggleFavorite(business);
        if (outcome === "added") toast("Guardada en favoritos", { description: business.name });
        else if (outcome === "removed") toast("Quitada de favoritos", { description: business.name });
        else if (outcome === "signed_out") {
          toast.error("Inicia sesión para guardar favoritas");
          void navigate({ to: "/auth" });
        } else toast.error("No se ha podido guardar el cambio. Inténtalo de nuevo.");
      }}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-primary",
      )}
    >
      <Heart className={cn("size-4", active && "fill-current")} aria-hidden="true" />
    </button>
  );
}

/** Fuente del resultado, con enlace a su ficha pública cuando la fuente lo da. */
export function SourceLine({ business, className }: { business: Business; className?: string }) {
  return (
    <p className={cn("text-[11px] text-muted-foreground", className)}>
      Fuente:{" "}
      {business.sourceUrl ? (
        <a
          href={business.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-2 hover:underline"
        >
          {business.sourceLabel}
          <ExternalLink className="size-3" aria-hidden="true" />
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      ) : (
        <span className="font-semibold text-foreground">{business.sourceLabel}</span>
      )}
    </p>
  );
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function BusinessCard({ business }: { business: Business }) {
  const { createSite } = useAppStore();
  const call = business.phone ? telUrl(business.phone) : null;
  const whatsapp = business.phone ? whatsappUrl(business.phone, "") : null;
  const closed =
    business.status === "cerrada-permanentemente"
      ? "Cerrada permanentemente"
      : business.status === "cerrada-temporalmente"
        ? "Cerrada temporalmente"
        : null;

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-panel">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-base font-bold text-foreground">{business.name}</h3>
          {business.category ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{business.category}</p>
          ) : null}
          {closed ? (
            <span className="mt-2 inline-block rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
              {closed}
            </span>
          ) : null}
        </div>
        <FavoriteButton business={business} />
      </div>

      <dl className="mt-4 flex-1 space-y-2.5 text-sm">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
          <dt>
            <MapPin className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <span className="sr-only">Dirección</span>
          </dt>
          <dd className={business.address ? "text-foreground" : "text-muted-foreground"}>
            {business.address ?? NOT_AVAILABLE}
          </dd>
        </div>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
          <dt>
            <Globe2 className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <span className="sr-only">Página web</span>
          </dt>
          <dd className="min-w-0">
            {business.website ? (
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="block truncate font-medium text-primary underline-offset-2 hover:underline"
              >
                {hostname(business.website)}
              </a>
            ) : (
              <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
            )}
          </dd>
        </div>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
          <dt>
            <Phone className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <span className="sr-only">Teléfono</span>
          </dt>
          <dd>
            {business.phone ? (
              <a
                href={`tel:${business.phone.replace(/[^+\d]/g, "")}`}
                className="font-medium text-foreground underline-offset-2 hover:underline"
              >
                {business.phone}
              </a>
            ) : (
              <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
            )}
          </dd>
        </div>
      </dl>

      <SourceLine business={business} className="mt-4 border-t border-border pt-3" />

      {call || whatsapp ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {call ? (
            <Button asChild variant="outline" size="sm">
              <a href={call} aria-label={`Llamar a ${business.name}`}>
                <Phone /> Llamar
              </a>
            </Button>
          ) : null}
          {whatsapp ? (
            <Button asChild variant="outline" size="sm">
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Escribir por WhatsApp a ${business.name}`}
              >
                <MessageCircle /> WhatsApp
              </a>
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const created = createSite(business);
            toast(created ? "Borrador añadido a Mis sitios" : "Ya tiene un borrador en Mis sitios", {
              description: business.name,
            });
          }}
        >
          <Globe2 /> Crear sitio
        </Button>
        <Button asChild size="sm">
          <Link to="/inteligencia" search={{ empresa: business.id }}>
            <Sparkles /> Mensaje con IA
          </Link>
        </Button>
      </div>
    </article>
  );
}
