import { normalizeText } from "./cities";

export type WebStatus = "sin-web" | "web-antigua" | "con-web";

export type Prospect = {
  id: string;
  name: string;
  profession: string;
  place: string;
  address: string;
  phone: string;
  email: string;
  rating: number;
  reviews: number;
  webStatus: WebStatus;
  /** Puntuación de oportunidad de 0 a 100. */
  score: number;
  /** Siempre true: estos datos son inventados, no empresas reales. */
  demo: true;
};

export const WEB_STATUS_LABEL: Record<WebStatus, string> = {
  "sin-web": "Sin sitio web",
  "web-antigua": "Sitio web anticuado",
  "con-web": "Con sitio web",
};

const SURNAMES = [
  "García", "Martínez", "López", "Romero", "Navarro", "Torres", "Molina", "Serrano",
  "Vega", "Castillo", "Herrera", "Ortega", "Rubio", "Campos", "Fuentes", "Prieto",
];
const TAGS = ["Express", "Central", "24h", "Premium", "Norte", "Sur", "Plus", "Profesional"];

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rand: () => number): T {
  const item = list[Math.floor(rand() * list.length)];
  if (item === undefined) throw new Error("Lista vacía");
  return item;
}

function capitalize(value: string): string {
  const text = value.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function opportunityScore(webStatus: WebStatus, rating: number, reviews: number): number {
  const base = webStatus === "sin-web" ? 70 : webStatus === "web-antigua" ? 48 : 18;
  const reputation = Math.round((rating - 3) * 9);
  const activity = Math.min(12, Math.round(reviews / 20));
  return Math.max(0, Math.min(100, base + reputation + activity));
}

/**
 * Genera empresas de demostración (inventadas) para una profesión y un lugar.
 * El mismo par profesión + lugar devuelve siempre la misma lista.
 */
export function generateDemoProspects(
  profession: string,
  place: string,
  count = 12,
): Prospect[] {
  const job = capitalize(profession);
  const city = place.split(",")[0]?.trim() || place;
  const key = `${normalizeText(profession)}|${normalizeText(place)}`;
  const rand = mulberry32(hash(key));
  const idBase = key.replace(/[^a-z0-9]+/g, "-");

  const prospects: Prospect[] = [];
  const usedNames = new Set<string>();
  for (let i = 0; i < count; i++) {
    let name = "";
    for (let attempt = 0; attempt < 20; attempt++) {
      const surname = pick(SURNAMES, rand);
      const pattern = Math.floor(rand() * 4);
      name =
        pattern === 0
          ? `${job} ${surname}`
          : pattern === 1
            ? `${job} ${pick(TAGS, rand)} ${city}`
            : pattern === 2
              ? `${surname} e Hijos · ${job}`
              : `Servicios ${surname} (${job})`;
      if (!usedNames.has(name)) break;
    }
    usedNames.add(name);
    const statusRoll = rand();
    const webStatus: WebStatus =
      statusRoll < 0.5 ? "sin-web" : statusRoll < 0.78 ? "web-antigua" : "con-web";
    const rating = Math.round((3.4 + rand() * 1.6) * 10) / 10;
    const reviews = 4 + Math.floor(rand() * 240);
    const number = String(i + 1).padStart(2, "0");
    prospects.push({
      id: `${idBase}-${number}`,
      name,
      profession: job,
      place,
      address: `Dirección de ejemplo ${1 + Math.floor(rand() * 120)}, ${city}`,
      phone: `+00 000 000 0${number}`,
      email: `contacto${number}@empresa-ejemplo.demo`,
      rating,
      reviews,
      webStatus,
      score: opportunityScore(webStatus, rating, reviews),
      demo: true,
    });
  }
  return prospects;
}

export function sortByOpportunity(prospects: Prospect[]): Prospect[] {
  return [...prospects].sort((a, b) => b.score - a.score);
}
