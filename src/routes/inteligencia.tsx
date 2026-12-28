import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Copy,
  Globe2,
  Lightbulb,
  LoaderCircle,
  Mail,
  MessageCircle,
  MessageSquareText,
  Phone,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Notice, SignInNotice } from "@/components/notices";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Business } from "@/data/business";
import { mailtoUrl, telUrl, whatsappUrl } from "@/data/contact";
import { OUTREACH_LANGUAGES, type OutreachTool } from "@/data/outreach";
import { generateOutreach } from "@/lib/assistant.functions";
import { cn } from "@/lib/utils";
import { useAuth } from "@/state/auth";
import { useAppStore, useKnownBusinesses } from "@/state/app-store";

export const Route = createFileRoute("/inteligencia")({
  validateSearch: z.object({ empresa: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Inteligencia — GLOBAL CLIENTS" },
      {
        name: "description",
        content: "Escribe mensajes y propuestas con inteligencia artificial y contacta con las empresas encontradas.",
      },
      { property: "og:title", content: "Inteligencia — GLOBAL CLIENTS" },
      {
        property: "og:description",
        content: "Mensajes con inteligencia artificial y contacto directo con tus prospectos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inteligencia,
});

type ToolId = OutreachTool;
type Language = (typeof OUTREACH_LANGUAGES)[number];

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

const OFFER_KEY = "gc-oferta";
const SENDER_KEY = "gc-remitente";

function copyText(text: string) {
  return navigator.clipboard
    .writeText(text)
    .then(() => toast.success("Texto copiado"))
    .catch(() => toast.error("No se ha podido copiar el texto"));
}

function ContactPanel({ business, text }: { business: Business; text: string }) {
  const [email, setEmail] = useState("");
  const call = business.phone ? telUrl(business.phone) : null;
  const whatsapp = business.phone ? whatsappUrl(business.phone, text) : null;
  const mail = mailtoUrl(email, `Propuesta para ${business.name}`, text);

  return (
    <div className="border-t border-border p-5">
      <h3 className="text-sm font-bold text-foreground">Contactar con {business.name}</h3>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {call ? (
          <Button asChild variant="outline">
            <a href={call}>
              <Phone /> Llamar
            </a>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            <Phone /> Sin teléfono
          </Button>
        )}
        {whatsapp ? (
          <Button asChild>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle /> WhatsApp
            </a>
          </Button>
        ) : (
          <Button disabled>
            <MessageCircle /> WhatsApp no disponible
          </Button>
        )}
        {business.website ? (
          <Button asChild variant="outline">
            <a
              href={business.website}
              target="_blank"
              rel="noopener noreferrer nofollow"
              onClick={() => void copyText(text)}
            >
              <Globe2 /> Su página web
            </a>
          </Button>
        ) : (
          <Button variant="outline" disabled>
            <Globe2 /> Sin página web
          </Button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        WhatsApp se abre con el mensaje ya escrito y solo funciona si la empresa usa WhatsApp en ese
        número. Al abrir su página web se copia el mensaje para pegarlo en su formulario.
      </p>

      <div className="mt-4 space-y-1.5">
        <label htmlFor="correo-empresa" className="text-sm font-semibold text-foreground">
          Correo de la empresa
        </label>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <Input
            id="correo-empresa"
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="Escribe aquí su correo"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {mail ? (
            <Button asChild variant="outline">
              <a href={mail}>
                <Mail /> Abrir correo
              </a>
            </Button>
          ) : (
            <Button variant="outline" disabled>
              <Mail /> Abrir correo
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {business.sourceLabel} no publica correos: escribe el que aparezca en la página web de la
          empresa. El mensaje se abre en tu programa de correo y lo envías tú desde tu cuenta.
        </p>
      </div>
    </div>
  );
}

function Inteligencia() {
  const { empresa } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { search } = useAppStore();
  const { ready, user } = useAuth();
  const known = useKnownBusinesses();
  const [tool, setTool] = useState<ToolId>("mensaje");
  const [language, setLanguage] = useState<Language>("Español");
  const [offer, setOffer] = useState("");
  const [senderName, setSenderName] = useState("");
  const [answer, setAnswer] = useState<{ text: string; tool: ToolId; businessId: string } | null>(
    null,
  );
  const [failure, setFailure] = useState<string | null>(null);

  // Lo que ofreces y tu nombre se recuerdan solo en este navegador.
  useEffect(() => {
    setOffer(window.localStorage.getItem(OFFER_KEY) ?? "");
    setSenderName(window.localStorage.getItem(SENDER_KEY) ?? "");
  }, []);

  const write = useServerFn(generateOutreach);
  const generation = useMutation({
    mutationFn: (input: Parameters<typeof write>[0]) => write(input),
  });

  const results = search.businesses;
  const options = known.length > 0 ? known : results;
  const selected = options.find((b) => b.id === empresa) ?? results[0] ?? options[0];
  const shown = answer && selected && answer.businessId === selected.id ? answer : null;
  const offerReady = offer.trim().length >= 3;

  const stats = [
    { label: "Empresas encontradas", value: String(results.length) },
    { label: "Con página web publicada", value: String(results.filter((b) => b.website).length) },
    { label: "Con teléfono publicado", value: String(results.filter((b) => b.phone).length) },
  ];

  const generate = (business: Business) => {
    setFailure(null);
    window.localStorage.setItem(OFFER_KEY, offer.trim());
    window.localStorage.setItem(SENDER_KEY, senderName.trim());
    generation.mutate(
      {
        data: {
          tool,
          language,
          offer: offer.trim(),
          senderName: senderName.trim(),
          business: {
            name: business.name,
            sourceLabel: business.sourceLabel,
            address: business.address,
            website: business.website,
            phone: business.phone,
            category: business.category,
          },
        },
      },
      {
        onSuccess: (result) => {
          if (result.status === "ok") {
            setAnswer({ text: result.text, tool, businessId: business.id });
          } else setFailure(result.message);
        },
        onError: () =>
          setFailure("No se ha podido generar el texto. Comprueba tu sesión e inténtalo de nuevo."),
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader
        eyebrow="Inteligencia"
        title="Asistente para contactar"
        description="Escribe un mensaje con inteligencia artificial y contacta con la empresa por teléfono, WhatsApp, su web o correo."
      />

      {ready && !user ? (
        <SignInNotice>Inicia sesión para escribir mensajes con inteligencia artificial.</SignInNotice>
      ) : (
        <Notice title="Textos escritos por inteligencia artificial">
          La IA usa solo los datos publicados de la empresa y lo que tú dices que ofreces. Revisa y
          corrige el texto antes de enviarlo, y respeta las normas sobre mensajes comerciales del
          país de la empresa.
        </Notice>
      )}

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

            <div className="space-y-1.5">
              <label htmlFor="oferta" className="text-sm font-semibold text-foreground">
                ¿Qué ofreces?
              </label>
              <Textarea
                id="oferta"
                rows={3}
                maxLength={400}
                placeholder="Describe tu servicio con tus palabras"
                value={offer}
                onChange={(event) => setOffer(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                La IA no inventa tu servicio: escribe aquí lo que vendes.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="space-y-1.5">
                <label htmlFor="remitente" className="text-sm font-semibold text-foreground">
                  Tu nombre (opcional)
                </label>
                <Input
                  id="remitente"
                  maxLength={80}
                  autoComplete="name"
                  value={senderName}
                  onChange={(event) => setSenderName(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="idioma" className="text-sm font-semibold text-foreground">
                  Idioma del texto
                </label>
                <Select value={language} onValueChange={(value) => setLanguage(value as Language)}>
                  <SelectTrigger id="idioma" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OUTREACH_LANGUAGES.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              variant="hero"
              size="xl"
              disabled={!user || !offerReady || generation.isPending}
              onClick={() => generate(selected)}
            >
              {generation.isPending ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
              {generation.isPending ? "Escribiendo…" : "Escribir con IA"}
            </Button>
          </section>

          <section
            aria-live="polite"
            className="flex min-h-80 flex-col rounded-2xl border border-border bg-card shadow-panel"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-3.5">
              <h2 className="truncate text-sm font-bold text-foreground">
                {shown ? TOOLS.find((t) => t.id === shown.tool)?.title : "Texto"}
              </h2>
              {shown ? (
                <Button variant="outline" size="sm" onClick={() => void copyText(shown.text)}>
                  <Copy /> Copiar
                </Button>
              ) : null}
            </div>
            {failure ? (
              <p role="alert" className="mx-5 mt-4 rounded-xl bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
                {failure}
              </p>
            ) : null}
            {shown ? (
              <>
                <div className="flex-1 p-5">
                  <label
                    htmlFor="texto-ia"
                    className="mb-2 block text-[11px] font-bold tracking-[0.14em] text-primary uppercase"
                  >
                    Escrito por IA · puedes corregirlo
                  </label>
                  <Textarea
                    id="texto-ia"
                    rows={12}
                    className="text-sm leading-relaxed"
                    value={shown.text}
                    onChange={(event) => setAnswer({ ...shown, text: event.target.value })}
                  />
                </div>
                <ContactPanel business={selected} text={shown.text} />
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <span className="bg-gradient-primary inline-flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-elegant">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 max-w-xs text-sm text-muted-foreground">
                  {generation.isPending
                    ? "La inteligencia artificial está escribiendo. Puede tardar unos segundos."
                    : "Elige una empresa, cuenta qué ofreces y pulsa «Escribir con IA»."}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
