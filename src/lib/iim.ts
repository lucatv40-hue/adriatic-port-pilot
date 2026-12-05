// IIM permits internal chart-update copies, not republication of its PDFs.
// Keep only bibliographic facts; never store operational text or infer validity.
export const IIM_INDEX = "https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Pagine/Avvisi.aspx";
export type IimDocument = { url: string; number: number; year: number };
export type IimReference = { ref: string; title: string; zone: string; page: number };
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

export function parseIim(pages: string[], doc: IimDocument): Omit<IimBulletin, "checked_at"> | null {
  const refs = new Map<string, IimReference>();
  let issued: string | null = null;
  pages.forEach((page, i) => {
    for (const m of page.matchAll(/(?:^|\n)\s*(\d{1,2}\.\d+)\s*-\s*(\d{1,2})-([IVX]+)-(\d{4})\s*\n([^\n]+)/g)) {
      const [, ref, day, month, year, title] = m;
      if (!ref || !day || !month || !year || !title || Number(ref.split(".")[0]) !== doc.number || Number(year) !== doc.year) continue;
      const mm = MONTHS[month];
      if (!mm || Number(day) < 1 || Number(day) > 31) continue;
      const date = `${year}-${String(mm).padStart(2, "0")}-${day.padStart(2, "0")}`;
      if (new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) continue;
      issued = date;
      const zone = PLACES.find(([re]) => re.test(title))?.[1];
      if (zone) refs.set(ref, { ref: `${ref}/${year}`, title: title.trim().slice(0, 200), zone, page: i + 1 });
    }
  });
  return issued ? { source_url: doc.url, number: doc.number, year: doc.year, issued_at: issued, references: [...refs.values()] } : null;
}