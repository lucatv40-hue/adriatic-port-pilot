// IIM permits internal chart-update copies, not republication of its PDFs.
// Keep only bibliographic facts and explicit coordinate pairs; never infer validity.
export const IIM_INDEX = "https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Pagine/Avvisi.aspx";
export type IimDocument = { url: string; number: number; year: number };
export type IimPosition = { lat: number; lon: number };
export type IimReference = { ref: string; title: string; zone: string; page: number; positions?: IimPosition[] };
export type IimBulletin = { source_url: string; number: number; year: number; issued_at: string; references: IimReference[]; checked_at: string };

export function iimDocuments(html: string, year: number): IimDocument[] {
  const out = new Map<string, IimDocument>();
  for (const m of html.matchAll(/href=["']([^"']+\/fascicolo\/(\d{1,2})[_-](\d{2})\.pdf)["']/gi)) {
    const [, href, num, yy] = m;
    if (!href || !num || !yy || 2000 + Number(yy) !== year) continue;
    const url = new URL(href.replace(/&amp;/g, "&"), IIM_INDEX);
    if (url.origin !== new URL(IIM_INDEX).origin) continue;
    out.set(url.href, { url: url.href, number: Number(num), year });
  }
  return [...out.values()].sort((a, b) => b.number - a.number).slice(0, 6);
}

const MONTHS: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
const PLACES: [RegExp, string][] = [
  [/\b(TRIESTE|MONFALCONE|GRADO|LIGNANO|MARANO|PORTO BUSO)\b/i, "Friuli Venezia Giulia"],
  [/\b(VENEZIA|CHIOGGIA|JESOLO|CAORLE|BIBIONE|CORTELLAZZO|PORTO LEVANTE|PORTO TOLLE|PO DI)\b/i, "Veneto"],
  [/\b(RAVENNA|RIMINI|CERVIA|CESENATICO|RICCIONE|CATTOLICA|PORTO GARIBALDI|GORO|BELLARIA)\b/i, "Emilia-Romagna"],
];

// Only paired, hemisphere-labelled coordinates. No geocoding of place names,
// no guessed datum, no interpolation and no polygons from chart instructions.
export function iimPositions(text: string): IimPosition[] {
  const out = new Map<string, IimPosition>();
  const pair = /(?<![\d.,])(\d{1,2})\s*[°º]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*["”″]\s*)?([NS])\s*[,;–\-]?\s*(\d{1,3})\s*[°º]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*["”″]\s*)?([EW])/gi;
  for (const m of text.matchAll(pair)) {
    const nums = [m[1], m[2], m[3] ?? '0', m[5], m[6], m[7] ?? '0'].map((v) => Number(v?.replace(',', '.')));
    const [dlat, mlat, slat, dlon, mlon, slon] = nums;
    if (dlat === undefined || mlat === undefined || slat === undefined || dlon === undefined || mlon === undefined || slon === undefined || !nums.every(Number.isFinite)) continue;
    if (mlat >= 60 || mlon >= 60 || slat >= 60 || slon >= 60) continue;
    const lat = (dlat + mlat / 60 + slat / 3600) * (m[4]?.toUpperCase() === 'S' ? -1 : 1);
    const lon = (dlon + mlon / 60 + slon / 3600) * (m[8]?.toUpperCase() === 'W' ? -1 : 1);
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
    out.set(`${lat},${lon}`, { lat, lon });
  }
  return [...out.values()];
}

export function iimMeaning(title: string) {
  const place = title.split(/\s+-\s+/)[0]?.trim() || 'Adriatico';
  if (/ostruzion|relitt/i.test(title)) return { title: `${place} · Ostacolo segnalato sulla carta`, meaning: 'Aggiornamento cartografico relativo a un ostacolo sul fondale o in acqua.', action: 'Prima del passaggio verifica posizione, profondità e aggiornamento della carta nel documento ufficiale.' };
  if (/fondal|isobat/i.test(title)) return { title: `${place} · Aggiornamento dei fondali`, meaning: 'Cambiano le informazioni di profondità riportate sulla carta.', action: 'Verifica le profondità aggiornate e confrontale con il pescaggio della barca; questo riferimento non certifica il fondale attuale.' };
  if (/lavori/i.test(title)) return { title: `${place} · Segnalazione di lavori`, meaning: 'Il fascicolo riporta informazioni su lavori in mare o nel porto.', action: 'Consulta il documento e le ordinanze locali per sapere se i lavori sono ancora in corso e quali limitazioni si applicano.' };
  if (/piattaform/i.test(title)) return { title: `${place} · Aggiornamento piattaforme marine`, meaning: 'Sono aggiornate le informazioni cartografiche su una piattaforma.', action: 'Verifica nel documento cosa cambia e le distanze da rispettare; il punto non indica da solo una zona vietata.' };
  if (/meda|segnalament|luce|luminosa|fanale|boa/i.test(title)) return { title: `${place} · Aggiornamento segnali di navigazione`, meaning: 'Cambiano informazioni su luci, boe o altri segnali riportati sulle carte e nelle pubblicazioni.', action: 'Verifica nel documento quale segnale cambia; questo riferimento non significa necessariamente che il segnale sia spento o mancante.' };
  if (/regolamentat|tutela/i.test(title)) return { title: `${place} · Area con regole da verificare`, meaning: 'Il fascicolo aggiorna le informazioni cartografiche relative a un’area regolamentata.', action: 'Controlla il documento e l’ordinanza vigente per limiti, attività consentite e confini: i punti non delimitano un divieto.' };
  return { title: `${place} · Aggiornamento della carta nautica`, meaning: 'È una correzione delle informazioni sulla carta, non un ordine di manovra.', action: 'Consulta il documento ufficiale per aggiornare la carta; da questo riferimento non si può dedurre un pericolo o un divieto attuale.' };
}

export function parseIim(pages: string[], doc: IimDocument): Omit<IimBulletin, "checked_at"> | null {
  const refs = new Map<string, IimReference>();
  let issued: string | null = null;
  const text = pages.join('\n');
  const starts = [...text.matchAll(/(?:^|\n)\s*(\d{1,2}\.\d+)\s*-\s*(\d{1,2})-([IVX]+)-(\d{4})\s*\n([^\n]+)/g)];
  starts.forEach((m, index) => {
      const [, ref, day, month, year, title] = m;
      if (!ref || !day || !month || !year || !title || Number(ref.split(".")[0]) !== doc.number || Number(year) !== doc.year) return;
      const mm = MONTHS[month];
      if (!mm || Number(day) < 1 || Number(day) > 31) return;
      const date = `${year}-${String(mm).padStart(2, "0")}-${day.padStart(2, "0")}`;
      if (new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) return;
      issued = date;
      const zone = PLACES.find(([re]) => re.test(title))?.[1];
      let offset = 0;
      const headingOffset = (m.index ?? 0) + m[0].indexOf(ref);
      const pageIndex = pages.findIndex((p) => { offset += p.length + 1; return headingOffset < offset; });
      const body = text.slice((m.index ?? 0) + m[0].length, starts[index + 1]?.index ?? text.length);
      if (zone) refs.set(ref, { ref: `${ref}/${year}`, title: title.trim().slice(0, 200), zone, page: pageIndex + 1, positions: iimPositions(body) });
  });
  return issued ? { source_url: doc.url, number: doc.number, year: doc.year, issued_at: issued, references: [...refs.values()] } : null;
}