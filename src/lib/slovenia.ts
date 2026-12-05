// Parser puro dell'elenco mensile "Obvestila za pomorščake" (Ministero sloveno): solo titoli e link ai PDF ufficiali.
export const SI_INDEX = "https://www.gov.si/drzavna-uprava/ministrstva/ministrstvo-za-infrastrukturo-in-energetiko/o-ministrstvu/direktorat-za-letalski-in-pomorski-promet/sektor-za-pomorstvo/obvestila-za-pomorscake/";
const MONTHS: Record<string, number> = { januar: 1, februar: 2, marec: 3, april: 4, maj: 5, junij: 6, julij: 7, avgust: 8, september: 9, oktober: 10, november: 11, december: 12 };
const IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export type SiBulletin = { url: string; month: number; year: number; label: string };

export function parseSiBulletins(html: string, limit = 3): SiBulletin[] {
  const out: SiBulletin[] = [];
  for (const m of html.matchAll(/<a[^>]*href="([^"]+\.pdf)"[^>]*>\s*Obvestila za pomor\S+\s+(\w+)\s+(\d{4})/gi)) {
    const month = MONTHS[m[2]!.toLowerCase()], year = Number(m[3]);
    if (!month) continue;
    const url = new URL(m[1]!, "https://www.gov.si").toString();
    if (out.some((b) => b.url === url)) continue;
    out.push({ url, month, year, label: `${IT[month - 1]} ${year}` });
  }
  return out.sort((a, b) => b.year - a.year || b.month - a.month).slice(0, limit);
}
