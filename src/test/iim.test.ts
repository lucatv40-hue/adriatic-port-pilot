import { describe, expect, it } from "vitest";
import { iimDocuments, parseIim } from "../lib/iim";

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
  it("registra data, riferimento e pagina ma non copia testo, scadenze né coordinate", () => {
    const row = parseIim(["copertina", entry("Trieste - Segnalamenti", "Testo riservato con coordinate e scadenza")], doc);
    expect(row?.issued_at).toBe("2026-11-11");
    expect(row?.references).toEqual([{ ref: "23.1/2026", title: "Trieste - Segnalamenti", zone: "Friuli Venezia Giulia", page: 2 }]);
    expect(JSON.stringify(row)).not.toContain("Testo riservato");
    expect(row).not.toHaveProperty("valid_until");
    expect(row).not.toHaveProperty("lat");
  });
  it("non interpreta indice o formato sconosciuto come avvisi", () => {
    expect(parseIim(["Trieste .......... 23.1\n"], doc)).toBeNull();
  });
});