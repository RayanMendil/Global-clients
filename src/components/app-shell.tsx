import { Link } from "@tanstack/react-router";
import { Compass, Globe2, LogOut, Menu, Settings, Sparkles, Users } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppStore } from "@/state/app-store";
import { useAuth } from "@/state/auth";

const NAV = [
  { to: "/", label: "Explorador", icon: Compass },
  { to: "/prospectos", label: "Prospectos", icon: Users },
  { to: "/mis-sitios", label: "Mis sitios", icon: Globe2 },
  { to: "/configuracion", label: "Configuración", icon: Settings },
  { to: "/inteligencia", label: "Inteligencia", icon: Sparkles },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { search, sites } = useAppStore();
  const counts: Partial<Record<(typeof NAV)[number]["to"], number>> = {
    "/prospectos": search.businesses.length,
    "/mis-sitios": sites.length,
  };

  return (
    <nav aria-label="Secciones" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === "/", includeSearch: false }}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:bg-accent hover:text-accent-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:shadow-elegant"
        >
          <Icon className="size-[18px] shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {counts[to] ? (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] tracking-normal text-secondary-foreground group-data-[status=active]:bg-primary-foreground/20 group-data-[status=active]:text-primary-foreground">
              {counts[to]}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

function AccountCard({ onNavigate }: { onNavigate?: () => void }) {
  const { sourceConnected } = useAppStore();
  const { ready, user, signOut } = useAuth();

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border border-border bg-accent/60 p-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-accent-foreground uppercase">
          Fuente de datos
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {sourceConnected === null
            ? "Comprobando…"
            : sourceConnected
              ? "Google Maps conectado. Los resultados son empresas reales."
              : "Sin conectar. No se pueden buscar empresas."}
        </p>
      </div>
      {!ready ? null : user ? (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-1">
          <p className="truncate text-xs text-muted-foreground" title={user.email ?? undefined}>
            {user.email ?? "Sesión iniciada"}
          </p>
          <button
            type="button"
            aria-label="Cerrar sesión"
            onClick={() => {
              onNavigate?.();
              void signOut();
            }}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground hover:border-primary/50 hover:text-primary"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <Button asChild className="w-full">
          <Link to="/auth" {...(onNavigate ? { onClick: onNavigate } : {})}>
            Iniciar sesión
          </Link>
        </Button>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r border-sidebar-border bg-sidebar p-5 lg:flex">
        <Link to="/" aria-label="GLOBAL CLIENTS, ir al Explorador">
          <Logo />
        </Link>
        <NavLinks />
        <div className="mt-auto">
          <AccountCard />
        </div>
      </aside>

      <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link to="/" aria-label="GLOBAL CLIENTS, ir al Explorador" className="min-w-0">
          <Logo />
        </Link>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Abrir menú"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-foreground hover:bg-accent"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col gap-8 p-5">
            <SheetTitle className="sr-only">Menú</SheetTitle>
            <SheetDescription className="sr-only">Secciones de GLOBAL CLIENTS</SheetDescription>
            <Logo />
            <NavLinks onNavigate={() => setMenuOpen(false)} />
            <div className="mt-auto">
              <AccountCard onNavigate={() => setMenuOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="min-w-0">{children}</main>
    </div>
  );
}
