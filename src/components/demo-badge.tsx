import { FlaskConical } from "lucide-react";

import { cn } from "@/lib/utils";

export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-border bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wider text-accent-foreground uppercase",
        className,
      )}
    >
      Demo
    </span>
  );
}

export function DemoNotice({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-xl border border-border bg-accent/70 px-3.5 py-2.5 text-xs leading-relaxed text-accent-foreground",
        className,
      )}
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0">
        <strong className="font-bold">Datos de demostración.</strong>{" "}
        {children ??
          "Estas empresas son inventadas: todavía no hay fuentes reales de búsqueda conectadas."}
      </p>
    </div>
  );
}
