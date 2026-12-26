import { createFileRoute } from "@tanstack/react-router";
import { Database, Map, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/state/app-store";

export const Route = createFileRoute("/configuracion")({
  head: () => ({
    meta: [
      { title: "Configuración — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Ajusta tu perfil, tus preferencias de búsqueda y las fuentes de datos.",
      },
      { property: "og:title", content: "Configuración — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Perfil, preferencias de búsqueda y fuentes de datos de GLOBAL CLIENTS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Configuracion,
});

const SOURCES = [
  { name: "Directorios de empresas", detail: "Empresas reales por profesión y zona", icon: Database },
  { name: "Mapas y ubicaciones", detail: "Direcciones y ciudades de todo el mundo", icon: Map },
  { name: "Inteligencia artificial", detail: "Análisis y mensajes generados", icon: Sparkles },
];

function Configuracion() {
  const { settings, updateSettings } = useAppStore();
  const [draft, setDraft] = useState(settings);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    updateSettings({ ...draft, name: draft.name.trim(), company: draft.company.trim(), email: draft.email.trim() });
    toast.success("Cambios aplicados", {
      description: "Se mantienen mientras tengas la página abierta.",
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes de tu cuenta"
        description="Tu perfil, cómo quieres las búsquedas y el estado de las fuentes de datos."
      />

      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
          <h2 className="text-base font-bold text-foreground">Perfil</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={draft.name}
                maxLength={80}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Tu nombre"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="empresa">Empresa</Label>
              <Input
                id="empresa"
                value={draft.company}
                maxLength={80}
                onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                placeholder="Nombre de tu empresa"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="correo">Correo electrónico</Label>
              <Input
                id="correo"
                type="email"
                value={draft.email}
                maxLength={120}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder="tu@correo.com"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
          <h2 className="text-base font-bold text-foreground">Preferencias de búsqueda</h2>
          <div className="mt-4 space-y-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <div className="min-w-0">
                <Label htmlFor="prioridad">Mostrar primero las mejores oportunidades</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ordena los resultados poniendo delante las empresas sin sitio web.
                </p>
              </div>
              <Switch
                id="prioridad"
                checked={draft.prioritizeNoWebsite}
                onCheckedChange={(checked) => setDraft({ ...draft, prioritizeNoWebsite: checked })}
              />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <div className="min-w-0">
                <Label htmlFor="cantidad">Resultados por búsqueda</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Se aplica a partir de tu próxima búsqueda.
                </p>
              </div>
              <Select
                value={String(draft.resultsPerSearch)}
                onValueChange={(value) => setDraft({ ...draft, resultsPerSearch: Number(value) })}
              >
                <SelectTrigger id="cantidad" className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[12, 24, 36].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
          <h2 className="text-base font-bold text-foreground">Fuentes de datos</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Mientras no estén conectadas, la plataforma muestra datos de demostración.
          </p>
          <ul className="mt-4 divide-y divide-border">
            {SOURCES.map(({ name, detail, icon: Icon }) => (
              <li
                key={name}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">{detail}</p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                  Sin conectar
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg">
            Guardar cambios
          </Button>
        </div>
      </form>
    </div>
  );
}
