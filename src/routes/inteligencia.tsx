import { createFileRoute } from "@tanstack/react-router";
import { Copy, Lightbulb, MessageSquareText, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Notice } from "@/components/notices";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Business } from "@/data/business";
import { cn } from "@/lib/utils";
import { useAppStore, useKnownBusinesses } from "@/state/app-store";

export const Route = createFileRoute("/inteligencia")({
  validateSearch: z.object({ empresa: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Inteligencia — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Resumen de tu búsqueda y plantillas para contactar con las empresas encontradas.",
      },
      { property: "og:title", content: "Inteligencia — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Resumen de tu búsqueda y plantillas de contacto para tus prospectos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inteligencia,
});

type ToolId = "mensaje" | "propuesta";

const TOOLS: { id: ToolId; title: string; detail: string; icon: typeof Sparkles }[] = [
  {
    id: "mensaje",
    title: "Mensaje de contacto",
    detail: "Un primer mensaje para presentarte a la empresa.",
    icon: MessageSquareText,
  },
  {
    id: "propuesta",
    title: "Idea de propuesta",
    detail: "Qué ofrecer según lo que publica la empresa.",
    icon: Lightbulb,
  },
];

/** Plantilla fija rellenada solo con datos reales de la empresa. No la genera ninguna IA. */
function templateText(tool: ToolId, b: Business): string {
  if (tool === "mensaje") {
    return [
      `Hola, equipo de ${b.name}:`,
      "",
      b.address
        ? `He encontrado vuestro negocio en ${b.sourceLabel} (${b.address}).`
        : `He encontrado vuestro negocio en ${b.sourceLabel}.`,
      b.website
        ? "Me gustaría proponeros algunas ideas para conseguir más clientes desde vuestra página web."
        : `En vuestra ficha de ${b.sourceLabel} no aparece una página web, y me gustaría enseñaros cómo una web sencilla puede traeros clientes nuevos.`,
      "",
      "¿Os parece si os enseño una propuesta sin compromiso esta semana?",
      "",
      "Un saludo,",
      "[Tu nombre]",
    ].join("\n");
  }
  return [
    `Propuesta para ${b.name}`,
    "",
    b.website
      ? `1. Revisar su página actual (${b.website}) y proponer mejoras concretas.`
      : "1. Sitio web de una página con servicios, zona de trabajo y forma de contacto.",
    b.phone
      ? "2. Botón de llamada bien visible con su teléfono público."
      : "2. Formulario de contacto, ya que la fuente no publica su teléfono.",
    "3. Formulario para pedir presupuesto desde el móvil.",
  ].join("\n");
}

function Inteligencia() {
  const { empresa } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { search } = useAppStore();
  const known = useKnownBusinesses();
  const [tool, setTool] = useState<ToolId>("mensaje");
  const [answer, setAnswer] = useState<{ text: string; tool: ToolId } | null>(null);

  const results = search.businesses;
  const options = known.length > 0 ? known : results;
  const selected = options.find((b) => b.id === empresa) ?? results[0] ?? options[0];

  const stats = [
    { label: "Empresas encontradas", value: String(results.length) },
    { label: "Con página web publicada", value: String(results.filter((b) => b.website).length) },
    { label: "Con teléfono publicado", value: String(results.filter((b) => b.phone).length) },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Inteligencia"
        title="Asistente para contactar"
        description="Resumen de tu última búsqueda y plantillas para escribir a las empresas encontradas."
      />

      <Notice title="La inteligencia artificial todavía no está conectada">
        Los textos de esta página son plantillas fijas rellenadas con los datos reales de la empresa
        (nombre, dirección, web y teléfono de la fuente). No los genera ninguna IA.
      </Notice>

      <dl className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-panel">
            <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
            <dd className="font-display mt-1 text-2xl font-bold text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {!selected ? (
        <div className="rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
          <Sparkles className="mx-auto size-8 text-primary" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-foreground">Todavía no hay empresas</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
            Haz una búsqueda en el Explorador y vuelve aquí para preparar un mensaje.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-panel">
            <div className="space-y-1.5">
              <label htmlFor="empresa" className="text-sm font-semibold text-foreground">
                Empresa
              </label>
              <Select
                value={selected.id}
                onValueChange={(value) =>
                  void navigate({ to: ".", replace: true, search: { empresa: value } })
                }
              >
                <SelectTrigger id="empresa" className="h-11">
                  <SelectValue placeholder="Elige una empresa" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-semibold text-foreground">¿Qué necesitas?</legend>
              {TOOLS.map(({ id, title, detail, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tool === id}
                  onClick={() => setTool(id)}
                  className={cn(
                    "grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                    tool === id
                      ? "border-primary bg-accent"
                      : "border-border bg-background hover:border-primary/40",
                  )}
                >
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{title}</span>
                    <span className="block text-xs text-muted-foreground">{detail}</span>
                  </span>
                </button>
              ))}
            </fieldset>

            <Button
              variant="hero"
              size="xl"
              onClick={() => setAnswer({ text: templateText(tool, selected), tool })}
            >
              <Sparkles /> Preparar plantilla
            </Button>
          </section>

          <section
            aria-live="polite"
            className="flex min-h-80 flex-col rounded-2xl border border-border bg-card shadow-panel"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-3.5">
              <h2 className="truncate text-sm font-bold text-foreground">
                {answer ? TOOLS.find((t) => t.id === answer.tool)?.title : "Plantilla"}
              </h2>
              {answer ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void navigator.clipboard
                      .writeText(answer.text)
                      .then(() => toast.success("Texto copiado"))
                      .catch(() => toast.error("No se ha podido copiar el texto"));
                  }}
                >
                  <Copy /> Copiar
                </Button>
              ) : null}
            </div>
            {answer ? (
              <div className="flex-1 p-5">
                <p className="mb-3 text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
                  Plantilla · no generada por IA
                </p>
                <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
                  {answer.text}
                </p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <span className="bg-gradient-primary inline-flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-elegant">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 max-w-xs text-sm text-muted-foreground">
                  Elige una empresa y una opción, y pulsa «Preparar plantilla».
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
