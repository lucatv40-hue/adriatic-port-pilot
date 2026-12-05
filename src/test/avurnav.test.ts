import { describe, expect, it } from "vitest";
import { avurnavCoords, parseAvurnav, portalTime, upperAdriatic } from "../lib/avurnav";

const block = (from: string, until: string, msg: string) => `<div class="journal-content-article "><div>Inizio validità: <span class="font-weight-bold">${from}</span></div><div>Fine validità: <span class="font-weight-bold">${until}</span></div><div class="text-pre-wrap">${msg}</div></div>`;
const venezia = "COSTAVURNAV NR. 700/26 DIC 05\nMAR ADRIATICO - VENEZIA\nBOA LUMINOSA SPENTA IN POSIZIONE 45 20.50'N - 012 25.00'E\nNAVI E NATANTI IN TRANSITO PRESTINO MASSIMA ATTENZIONE";
const veneziaEn = "COASTAL WARNING NR. 700/26 DEC 05\nADRIATIC SEA - VENICE\nLIGHT BUOY UNLIT IN POSITION 45 20.50'N - 012 25.00'E";

describe("Avvisi urgenti ai naviganti (AVURNAV)", () => {
  it("converte l'orario del portale (ora italiana) in UTC", () => {
    expect(portalTime("8 dicembre 2026 ore 14:10:00")).toBe("2026-12-08T13:10:00.000Z");
    expect(portalTime("1 luglio 2026 ore 14:10:00")).toBe("2026-07-01T12:10:00.000Z");
  });
  it("legge solo coordinate scritte, nei formati usati dalla Guardia Costiera", () => {
    expect(avurnavCoords("LAT. 42 46.0' N, LONG. 014 27.8' E")[0]).toEqual([42 + 46 / 60, 14 + 27.8 / 60]);
    expect(avurnavCoords("40 25'31''N 18 15'30''E")[0]![0]).toBeCloseTo(40.4253, 3);
    expect(avurnavCoords("VTS TRIESTE NOT OPERATIONAL")).toEqual([]);
  });
  it("trascrive il testo integrale con validità e preferisce la versione italiana", () => {
    const items = parseAvurnav(block("5 dicembre 2026 ore 19:40:00", "8 dicembre 2026 ore 23:40:00", veneziaEn) + block("5 dicembre 2026 ore 19:40:00", "8 dicembre 2026 ore 23:40:00", venezia));
    const [v] = upperAdriatic(items);
    expect(upperAdriatic(items)).toHaveLength(1);
    expect(v).toMatchObject({ ref: "700/26", lang: "it", zone: "Veneto", verified: true, text: venezia, validUntil: "2026-12-08T22:40:00.000Z" });
  });
  it("esclude Adriatico centrale/meridionale e posiziona per località senza coordinate", () => {
    const items = parseAvurnav(
      block("5 dicembre 2026 ore 19:20:00", "8 dicembre 2026 ore 23:20:00", "COASTAL WARNING 558/26 NOV 18\nCENTRAL ADRIATIC SEA. - PESCARA\nPLATFORM LAT 42 46' 02''N - LONG. 014 27' 50''E OUT OF ORDER") +
      block("5 dicembre 2026 ore 19:20:00", "8 dicembre 2026 ore 23:20:00", "COSTAVURNAV NR.690/26 DIC 04\nMAR ADRIATICO TRIESTE\nVTS TRIESTE IN FASE N.O.\nNAVI E NATANTI IN TRANSITO PRESTINO MASSIMA ATTENZIONE"));
    const out = upperAdriatic(items);
    expect(out.map((o) => o.ref)).toEqual(["690/26"]);
    expect(out[0]).toMatchObject({ zone: "Friuli Venezia Giulia", verified: false });
  });
});
