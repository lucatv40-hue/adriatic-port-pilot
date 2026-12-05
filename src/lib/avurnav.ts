// Parser puro degli Avvisi urgenti ai naviganti (AVURNAV / NAVTEX) pubblicati dalla Guardia Costiera.
// Testo trascritto pari pari; posizioni solo da coordinate scritte o località note (marcate non verificate).
export type AvurnavItem = { key: string; ref: string; lang: "it" | "en"; area: string; text: string; validFrom: string | null; validUntil: string | null; points: [number, number][] };
export type AvurnavPlaced = AvurnavItem & { zone: "Emilia-Romagna" | "Veneto" | "Friuli Venezia Giulia" | "Istria"; lat: number; lon: number; verified: boolean };

export const AVURNAV_ISSUER = "Guardia Costiera – avviso urgente radio";
export const isAvurnav = (n: { issuer: string | null }) => n.issuer === AVURNAV_ISSUER;
export const AVURNAV_URL = "https://www.guardiacostiera.gov.it/portale/avvisi-urgenti-ai-naviganti";
const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const ENT: Record<string, string> = { "&amp;": "&", "&#39;": "'", "&quot;": '"', "&nbsp;": " ", "&lt;": "<", "&gt;": ">" };
const unent = (s: string) => s.replace(/&#?\w+;/g, (m) => ENT[m] ?? (m.startsWith("&#") ? String.fromCharCode(Number(m.slice(2, -1)) || 32) : " "));

/** Orario del portale ("8 dicembre 2026 ore 14:10:00", ora italiana) → ISO UTC. */
export function portalTime(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})\s+(\p{L}+)\s+(\d{4})\s+ore\s+(\d{1,2}):(\d{2})/u);
  const mo = m ? MONTHS.indexOf(m[2]!.toLowerCase()) : -1;
  if (!m || mo < 0) return null;
  const guess = Date.UTC(Number(m[3]), mo, Number(m[1]), Number(m[4]), Number(m[5]));
  // Offset Europe/Rome per quella data (CET/CEST) senza librerie.
  const local = new Date(guess).toLocaleString("en-US", { timeZone: "Europe/Rome", hourCycle: "h23" });
  const back = Date.parse(`${local} UTC`);
  return new Date(guess - (back - guess)).toISOString();
}

/** Coordinate scritte nel messaggio: "45 14.046'N - 012 16.088'E", "43 59N 009 55.5E", "40 25'31''N 18 15'30''E". */
export function avurnavCoords(text: string): [number, number][] {
  const out: [number, number][] = [];
  const part = String.raw`(\d{1,3})[°\s-]+(\d{1,2}(?:[.,]\d+)?)(?:\s*'\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:''|")?)?\s*'?\s*`;
  const re = new RegExp(`${part}([NS])[\\s,/-]*(?:LONG\\.?\\s*)?${part}([EW])`, "g");
  for (const m of text.toUpperCase().matchAll(re)) {
    const v = (d: string, mi: string, se?: string) => Number(d) + Number(mi.replace(",", ".")) / 60 + (se ? Number(se.replace(",", ".")) / 3600 : 0);
    const lat = v(m[1]!, m[2]!, m[3]), lon = v(m[5]!, m[6]!, m[7]);
    if (lat <= 90 && lon <= 180 && Number(m[2]) < 60 && Number(m[6]) < 60) out.push([m[4] === "S" ? -lat : lat, m[8] === "W" ? -lon : lon]);
  }
  return out;
}

export function parseAvurnav(html: string): AvurnavItem[] {
  const blocks = html.split(/class="journal-content-article/).slice(1);
  const items: AvurnavItem[] = [];
  for (const b of blocks) {
    const from = b.match(/Inizio validit[^<]*<span[^>]*>([^<]+)</)?.[1] ?? "";
    const until = b.match(/Fine validit[^<]*<span[^>]*>([^<]+)</)?.[1] ?? "";
    const raw = b.match(/text-pre-wrap">([\s\S]*?)<\/div>/)?.[1];
    if (!raw) continue;
    const text = unent(raw.replace(/<[^>]+>/g, "")).replace(/\r/g, "").trim();
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const num = lines[0]?.match(/(\d{1,4})\/(\d{2})/);
    if (!num) continue;
    const lang = /AVURNAV/i.test(lines[0]!) || /PRESTINO|NAVI E NATANTI|IN TRANSITO PRESTINO|RILANCIO/i.test(text) ? "it" : "en";
    items.push({ key: `gc-avurnav:${num[1]!.padStart(3, "0")}/${num[2]}`, ref: `${num[1]}/${num[2]}`, lang, area: lines[1] ?? "", text, validFrom: portalTime(from), validUntil: portalTime(until), points: avurnavCoords(text) });
  }
  return items;
}

// Alto Adriatico: italiano fino a Ravenna e golfo di Trieste/Istria.
export const inUpperAdriatic = (lat: number, lon: number) => lat >= 44.15 && lat <= 45.85 && lon >= 12.1 && lon <= 14.3;
const PLACES: [RegExp, AvurnavPlaced["zone"], number, number][] = [
  [/MONFALCONE/, "Friuli Venezia Giulia", 45.78, 13.55], [/TRIESTE|MUGGIA/, "Friuli Venezia Giulia", 45.65, 13.75], [/GRADO/, "Friuli Venezia Giulia", 45.67, 13.39],
  [/LIGNANO|MARANO/, "Friuli Venezia Giulia", 45.66, 13.13], [/CAORLE/, "Veneto", 45.59, 12.89], [/JESOLO|CORTELLAZZO|PIAVE/, "Veneto", 45.48, 12.62],
  [/CHIOGGIA|SOTTOMARINA/, "Veneto", 45.23, 12.31], [/MALAMOCCO/, "Veneto", 45.33, 12.34], [/VENEZIA|VENICE|LIDO|MOSE/, "Veneto", 45.42, 12.43],
  [/PORTO LEVANTE|ROSOLINA|ROVIGO|PO DI/, "Veneto", 45.05, 12.45], [/GORO|COMACCHIO|PORTO GARIBALDI/, "Emilia-Romagna", 44.68, 12.27],
  [/RAVENNA|MARINA DI RAVENNA|CERVIA/, "Emilia-Romagna", 44.49, 12.3],
];
const zoneOf = (lat: number, lon: number): AvurnavPlaced["zone"] => lon > 13.5 && lat < 45.5 ? "Istria" : lat < 44.8 ? "Emilia-Romagna" : lon > 13.0 ? "Friuli Venezia Giulia" : "Veneto";

/** Tiene solo gli avvisi dell'Alto Adriatico, preferendo la versione italiana dello stesso numero. */
export function upperAdriatic(items: AvurnavItem[]): AvurnavPlaced[] {
  const byKey = new Map<string, AvurnavPlaced>();
  for (const it of items) {
    const head = `${it.area} ${it.text.split("\n").slice(0, 3).join(" ")}`.toUpperCase();
    if (!/ADRIATIC/.test(head)) continue;
    const inside = it.points.filter(([la, lo]) => inUpperAdriatic(la, lo));
    let placed: AvurnavPlaced | null = null;
    if (inside.length) {
      const lat = inside.reduce((a, p) => a + p[0], 0) / inside.length, lon = inside.reduce((a, p) => a + p[1], 0) / inside.length;
      placed = { ...it, zone: zoneOf(lat, lon), lat, lon, verified: true };
    } else if (!it.points.length) {
      const p = PLACES.find(([re]) => re.test(head));
      if (p) placed = { ...it, zone: p[1], lat: p[2], lon: p[3], verified: false };
    }
    if (!placed) continue;
    const prev = byKey.get(it.key);
    if (!prev || (prev.lang === "en" && it.lang === "it")) byKey.set(it.key, placed);
  }
  return [...byKey.values()];
}
