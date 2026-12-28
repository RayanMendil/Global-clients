import { createFileRoute, Link } from "@tanstack/react-router";
import { Globe2, LogOut, MapPinned, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/state/app-store";
import { useAuth } from "@/state/auth";

export const Route = createFileRoute("/configuracion")({
  head: () => ({
    meta: [
      { title: "Configuración — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Tu cuenta, el estado de las fuentes de datos y cómo se tratan los datos de las empresas.",
      },
      { property: "og:title", content: "Configuración — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Cuenta, fuentes de datos y tratamiento de datos en GLOBAL CLIENTS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Configuracion,
});

function StatusPill({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {label}
    </span>
  );
}

function Configuracion() {
  const { sourceConnected } = useAppStore();
  const { ready, user, signOut } = useAuth();

  const sources = [
    {
      name: "Google Maps",
      detail: "Empresas reales: nombre, dirección, web y teléfono públicos",
      icon: MapPinned,
      on: sourceConnected === true,
      label: sourceConnected === null ? "Comprobando…" : sourceConnected ? "Conectada" : "Sin conectar",
    },
    {
      name: "Inteligencia artificial",
      detail: "Mensajes y propuestas escritos con IA",
      icon: Sparkles,
      on: true,
      label: "Conectada",
    },
    {
      name: "Creación de sitios web",
      detail: "Publicación de sitios para tus clientes",
      icon: Globe2,
      on: false,
      label: "Sin conectar",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes"
        description="Tu cuenta, el estado de las fuentes de datos y cómo se tratan los datos de las empresas."
      />

      <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
        <h2 className="text-base font-bold text-foreground">Cuenta</h2>
        {!ready ? (
          <p className="mt-3 text-sm text-muted-foreground">Comprobando la sesión…</p>
        ) : user ? (
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Sesión iniciada como</p>
              <p className="truncate text-sm font-semibold text-foreground">
                {user.email ?? "Cuenta sin correo visible"}
              </p>
            </div>
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut /> Cerrar sesión
            </Button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <p className="min-w-0 text-sm text-muted-foreground">
              Inicia sesión para buscar empresas y guardar tus favoritas.
            </p>
            <Button asChild>
              <Link to="/auth">Iniciar sesión</Link>
            </Button>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
        <h2 className="text-base font-bold text-foreground">Fuentes de datos</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Si una fuente no está conectada, su función no muestra nada: la aplicación nunca la
          sustituye por datos inventados.
        </p>
        <ul className="mt-4 divide-y divide-border">
          {sources.map(({ name, detail, icon: Icon, on, label }) => (
            <li key={name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{name}</p>
                <p className="truncate text-xs text-muted-foreground">{detail}</p>
              </div>
              <StatusPill on={on} label={label} />
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-panel sm:p-6">
        <h2 className="text-base font-bold text-foreground">Privacidad y uso de los datos</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>
            Solo se muestran datos públicos de empresas (nombre, dirección, página web y teléfono),
            tal y como los ofrece la fuente. No se buscan ni se muestran datos de personas.
          </li>
          <li>
            Cada resultado indica su fuente y enlaza a la ficha original. Si la fuente no publica un
            dato, aparece como «No disponible en la fuente».
          </li>
          <li>
            Los resultados de búsqueda no se almacenan. De tus favoritas solo se guarda en tu cuenta
            el identificador de la empresa; sus datos se vuelven a pedir a la fuente al mostrarlas.
          </li>
          <li>La búsqueda exige iniciar sesión para que nadie ajeno consuma tu cuota de búsquedas.</li>
        </ul>
      </section>
    </div>
  );
}
