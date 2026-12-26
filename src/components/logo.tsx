import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-gradient-primary shadow-elegant inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="size-6 text-primary-foreground">
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <circle cx="32" cy="32" r="20" />
          <ellipse cx="32" cy="32" rx="9" ry="20" />
          <path d="M12 32h40" />
        </g>
        <circle cx="46" cy="18" r="6" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[15px] leading-none font-extrabold tracking-[0.14em] text-foreground">
        GLOBAL <span className="text-primary">CLIENTS</span>
      </span>
    </span>
  );
}
