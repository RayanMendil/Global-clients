import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Copy, Lightbulb, MessageSquareText, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { DemoNotice, DemoTag } from "@/components/demo-badge";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEB_STATUS_LABEL, type Prospect } from "@/data/demo-prospects";
import { cn } from "@/lib/utils";
import { useAppStore, useKnownProspects } from "@/state/app-store";

export const Route = createFileRoute("/inteligencia")({
  validateSearch: z.object({ prospecto: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Inteligencia — GLOBAL CLIENTS" },
      {
        name: "description",
        content:
          "Analiza tus prospectos y prepara mensajes de contacto con ayuda de la inteligencia artificial.",
      },
      { property: "og:title", content: "Inteligencia — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Análisis de prospectos y mensajes de contacto con inteligencia artificial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inteligencia,
});

type ToolId = "mensaje" | "analisis" | "propuesta";

const TOOLS: { id: ToolId; title: string; detail: string; icon: typeof Sparkles }[] = [
  {
    id: "mensaje",
    title: "Mensaje de contacto",
    detail: "Un primer mensaje para presentarte a la empresa.",
    icon: MessageSquareText,
  },
  {
    id: "analisis",
    title: "Análisis de la oportunidad",
    detail: "Por qué merece la pena contactar y qué ofrecerle.",
    icon: BarChart3,
  },
  {
    id: "propuesta",
    title: "Idea de propuesta",
    detail: "Qué servicio ofrecer y cómo plantearlo.",
    icon: Lightbulb,
  },
];

/** Texto de ejemplo a partir de una plantilla: no lo genera ninguna IA todavía. */
function demoAnswer(tool: ToolId, p: Prospect, sender: string): string {
  const rating = p.rating.toFixed(1).replace(".", ",");
  const web = WEB_STATUS_LABEL[p.webStatus].toLowerCase();
  const signature = sender || "[Tu nombre]";
  if (tool === "mensaje") {
    return [
      `Hola, equipo de ${p.name}:`,
      "",
      `He visto vuestro negocio en ${p.place} y me ha llamado la atención vuestra valoración de ${rating} con ${p.reviews} reseñas.`,
      p.webStatus === "con-web"
        ? "Creo que podría ayudaros a conseguir más clientes desde vuestro sitio web actual."
        : "He notado que todavía no aprovecháis todo el potencial de internet, y creo que un sitio web moderno os traería clientes nuevos cada mes.",
      "",
      "¿Os parece si os enseño una propuesta sin compromiso esta semana?",
      "",
      "Un saludo,",
      signature,
    ].join("\n");
  }
  if (tool === "analisis") {
    return [
      `Oportunidad: ${p.score}/100`,
      "",
      `• Presencia en internet: ${web}.`,
      `• Reputación: ${rating} de 5 con ${p.reviews} reseñas.`,
      `• Sector y zona: ${p.profession} en ${p.place}.`,
      "",
      p.score >= 60
        ? "Recomendación: contactar pronto. Tiene buena reputación y margen claro de mejora en internet."
        : "Recomendación: prioridad media. Conviene contactar después de las oportunidades más altas.",
    ].join("\n");
  }
  return [
    `Propuesta para ${p.name}`,
    "",
    "1. Sitio web de una página con servicios, zona de trabajo y botón de llamada.",
    `2. Sección de opiniones destacando su ${rating} de valoración.`,
    "3. Formulario para pedir presupuesto desde el móvil.",
    "",
    "Enfoque: enseñar primero un borrador ya hecho (desde Mis sitios) y cerrar una llamada corta.",
  ].join("\n");
}

function Inteligencia() {
  const { prospecto } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { prospects, settings } = useAppStore();
  const known = useKnownProspects();
  const [tool, setTool] = useState<ToolId>("mensaje");
  const [answer, setAnswer] = useState<{ text: string; tool: ToolId; prospectId: string } | null>(
    null,
  );

  const options = known.length > 0 ? known : prospects;
  const selected = options.find((p) => p.id === prospecto) ?? prospects[0] ?? options[0];

  const noWebsite = prospects.filter((p) => p.webStatus === "sin-web").length;
  const average =
    prospects.length > 0 ? prospects.reduce((sum, p) => sum + p.rating, 0) / prospects.length : 0;
  const best = [...prospects].sort((a, b) => b.score - a.score)[0];

  const stats = [
    { label: "Sin sitio web", value: `${noWebsite} de ${prospects.length}` },
    { label: "Valoración media", value: average.toFixed(1).replace(".", ",") },
    { label: "Mejor oportunidad", value: best ? `${best.score}/100` : "—" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Inteligencia"
        title="Asistente de inteligencia artificial"
        description="Elige un prospecto y pide un mensaje de contacto, un análisis o una idea de propuesta."
      />

      <DemoNotice>
        La inteligencia artificial todavía no está conectada: las respuestas son textos de ejemplo
        creados con una plantilla.
      </DemoNotice>

      <dl className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-panel">
            <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
            <dd className="font-display mt-1 text-2xl font-bold text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-panel">
          <div className="space-y-1.5">
            <label htmlFor="prospecto" className="text-sm font-semibold text-foreground">
              Prospecto
            </label>
            <Select
              {...(selected ? { value: selected.id } : {})}
              onValueChange={(value) =>
                void navigate({ to: ".", replace: true, search: { prospecto: value } })
              }
            >
              <SelectTrigger id="prospecto" className="h-11">
                <SelectValue placeholder="Elige una empresa" />
              </SelectTrigger>
              <SelectContent>
                {options.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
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
            disabled={!selected}
            onClick={() => {
              if (!selected) return;
              setAnswer({
                text: demoAnswer(tool, selected, settings.name),
                tool,
                prospectId: selected.id,
              });
            }}
          >
            <Sparkles /> Generar
          </Button>
        </section>

        <section
          aria-live="polite"
          className="flex min-h-80 flex-col rounded-2xl border border-border bg-card shadow-panel"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-sm font-bold text-foreground">
                {answer ? TOOLS.find((t) => t.id === answer.tool)?.title : "Respuesta"}
              </h2>
              {answer ? <DemoTag /> : null}
            </div>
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
                Respuesta de demostración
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
                Elige un prospecto y una opción, y pulsa «Generar» para ver la respuesta aquí.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
