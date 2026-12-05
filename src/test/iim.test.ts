import { describe, expect, it } from "vitest";
import { iimDocuments, iimPositions, parseIim } from "../lib/iim";

const doc = { url: "https://www.marina.difesa.it/2026/fascicolo/23_26.pdf", number: 23, year: 2026 };
const entry = (title: string, body = "") => `MARE ADRIATICO - ITALIA\n● (T)\n23.1 - 11-XI-2026\n${title}\n${body}`;
describe("Riferimenti IIM Alto Adriatico", () => {
  it("accetta solo PDF ufficiali dell'anno richiesto, più recenti prima", () => {
    const html = '<a href="/2026/fascicolo/22_26.pdf"></a><a href="/2026/fascicolo/23-26.pdf"></a><a href="/2025/fascicolo/24_25.pdf"></a><a href="https://other.example/2026/fascicolo/24_26.pdf"></a>';
    expect(iimDocuments(html, 2026).map((d) => d.number)).toEqual([23, 22]);
  });
  it("riconosce Venezia e non Giulianova o località menzionate solo nel testo", () => {
    expect(parseIim([entry("Venezia - Lavori")], doc)?.references[0]?.zone).toBe("Veneto");
    expect(parseIim([entry("Giulianova - Lavori", "vedi Trieste")], doc)?.references).toEqual([]);
  });
  it("registra data, riferimento e pagina ma non copia testo né scadenze", () => {
    const row = parseIim(["copertina", entry("Trieste - Segnalamenti", "Testo riservato con coordinate e scadenza")], doc);
    expect(row?.issued_at).toBe("2026-11-11");
    expect(row?.references).toEqual([{ ref: "23.1/2026", title: "Trieste - Segnalamenti", zone: "Friuli Venezia Giulia", page: 2, positions: [] }]);
    expect(JSON.stringify(row)).not.toContain("Testo riservato");
    expect(row).not.toHaveProperty("valid_until");
    expect(row).not.toHaveProperty("lat");
  });
  it("non interpreta indice o formato sconosciuto come avvisi", () => {
    expect(parseIim(["Trieste .......... 23.1\n"], doc)).toBeNull();
  });
  it("geolocalizza coordinate esplicite in gradi e minuti decimali", () => {
    const [p] = iimPositions("45° 30,000’ N - 013° 15.000’ E");
    expect(p?.lat).toBe(45.5);
    expect(p?.lon).toBe(13.25);
  });
  it("riconosce secondi e segni degli emisferi", () => {
    expect(iimPositions('45° 30\' 30" S 013° 15\' 30" W')[0]).toEqual({ lat: -(45.5 + 30 / 3600), lon: -(13.25 + 30 / 3600) });
  });
  it("non inventa punti da località, numeri senza emisferi o minuti invalidi", () => {
    expect(iimPositions("Trieste 45.5,13.25; 45° 61’ N 013° 15’ E")).toEqual([]);
  });
  it("isola le coordinate per riferimento anche su pagine successive", () => {
    const row = parseIim([entry("Trieste - Segnalamenti", "45° 30’ N 013° 15’ E"), "45° 31’ N 013° 16’ E\n23.2 - 11-XI-2026\nRimini - Ostruzioni\n44° 00’ N 012° 00’ E"], doc);
    expect(row?.references[0]?.positions).toHaveLength(2);
    expect(row?.references[1]?.positions).toEqual([{ lat: 44, lon: 12 }]);
    expect(row?.references[1]?.page).toBe(2);
  });
});