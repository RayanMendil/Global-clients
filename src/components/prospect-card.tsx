import { Link } from "@tanstack/react-router";
import { Globe2, Heart, Mail, MapPin, Phone, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";

import { DemoTag } from "@/components/demo-badge";
import { Button } from "@/components/ui/button";
import { WEB_STATUS_LABEL, type Prospect } from "@/data/demo-prospects";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/state/app-store";

export function FavoriteButton({ prospect }: { prospect: Prospect }) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const active = isFavorite(prospect.id);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={
        active ? `Quitar ${prospect.name} de favoritos` : `Guardar ${prospect.name} en favoritos`
      }
      onClick={() => {
        toggleFavorite(prospect.id);
        toast(active ? "Quitada de favoritos" : "Guardada en favoritos", {
          description: prospect.name,
        });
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

export function WebStatusBadge({ prospect }: { prospect: Prospect }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        prospect.webStatus === "sin-web"
          ? "bg-primary text-primary-foreground"
          : prospect.webStatus === "web-antigua"
            ? "bg-accent text-accent-foreground"
            : "bg-muted text-muted-foreground",
      )}
    >
      <Globe2 className="size-3" aria-hidden="true" />
      {WEB_STATUS_LABEL[prospect.webStatus]}
    </span>
  );
}

export function ProspectCard({ prospect }: { prospect: Prospect }) {
  const { createSite } = useAppStore();

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-panel transition-transform hover:-translate-y-0.5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-bold text-foreground">{prospect.name}</h3>
            <DemoTag />
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {prospect.profession} · {prospect.place}
            </span>
          </p>
        </div>
        <FavoriteButton prospect={prospect} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <WebStatusBadge prospect={prospect} />
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
          <Star className="size-3.5 fill-star text-star" aria-hidden="true" />
          {prospect.rating.toFixed(1).replace(".", ",")}
          <span className="font-normal text-muted-foreground">({prospect.reviews} reseñas)</span>
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Oportunidad</span>
          <span className="font-bold text-primary">{prospect.score}/100</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="bg-gradient-primary h-full rounded-full"
            style={{ width: `${prospect.score}%` }}
          />
        </div>
      </div>

      <dl className="mt-4 space-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Phone className="size-3.5 shrink-0" aria-hidden="true" />
          <dd className="truncate">{prospect.phone}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="size-3.5 shrink-0" aria-hidden="true" />
          <dd className="truncate">{prospect.email}</dd>
        </div>
      </dl>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const created = createSite(prospect);
            toast(created ? "Borrador añadido a Mis sitios" : "Ya tiene un borrador en Mis sitios", {
              description: prospect.name,
            });
          }}
        >
          <Globe2 /> Crear sitio
        </Button>
        <Button asChild size="sm">
          <Link to="/inteligencia" search={{ prospecto: prospect.id }}>
            <Sparkles /> Analizar
          </Link>
        </Button>
      </div>
    </article>
  );
}
