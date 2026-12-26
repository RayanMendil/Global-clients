import { Link } from "@tanstack/react-router";
import { Info, LogIn, PlugZap } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Notice({
  icon: Icon = Info,
  title,
  children,
  action,
  className,
}: {
  icon?: typeof Info;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-xl border border-border bg-accent/70 px-3.5 py-3 text-xs leading-relaxed text-accent-foreground",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-bold">{title}</p>
        {children ? <p className="mt-0.5 text-muted-foreground">{children}</p> : null}
        {action ? <div className="mt-2.5">{action}</div> : null}
      </div>
    </div>
  );
}

export function SourceNotConnectedNotice({ className }: { className?: string }) {
  return (
    <Notice
      icon={PlugZap}
      title="No hay ninguna fuente de datos conectada"
      {...(className ? { className } : {})}
    >
      Hasta que se conecte una fuente de empresas no se puede buscar. La aplicación no muestra
      empresas inventadas.
    </Notice>
  );
}

export function SignInNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Notice
      icon={LogIn}
      title="Inicia sesión"
      {...(className ? { className } : {})}
      action={
        <Button asChild size="sm">
          <Link to="/auth">Iniciar sesión</Link>
        </Button>
      }
    >
      {children}
    </Notice>
  );
}
