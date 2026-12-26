import { Link } from "@tanstack/react-router";
import { Compass, Globe2, Menu, Settings, Sparkles, Users } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Logo } from "@/components/logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppStore } from "@/state/app-store";

const NAV = [
  { to: "/", label: "Explorador", icon: Compass },
  { to: "/prospectos", label: "Prospectos", icon: Users },
  { to: "/mis-sitios", label: "Mis sitios", icon: Globe2 },
  { to: "/configuracion", label: "Configuración", icon: Settings },
  { to: "/inteligencia", label: "Inteligencia", icon: Sparkles },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { prospects, sites } = useAppStore();
  const counts: Partial<Record<(typeof NAV)[number]["to"], number>> = {
    "/prospectos": prospects.length,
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

function DemoModeCard() {
  return (
    <div className="rounded-2xl border border-border bg-accent/60 p-4">
      <p className="text-[11px] font-bold tracking-[0.14em] text-accent-foreground uppercase">
        Modo demostración
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        Las empresas que ves son de ejemplo. Aún no hay fuentes reales conectadas.
      </p>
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
          <DemoModeCard />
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
              <DemoModeCard />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="min-w-0">{children}</main>
    </div>
  );
}
