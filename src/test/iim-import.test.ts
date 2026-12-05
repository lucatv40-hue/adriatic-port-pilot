import { afterEach, describe, expect, it, vi } from "vitest";
import { importIim } from "../lib/iim-import.server";

const { destroy } = vi.hoisted(() => ({ destroy: vi.fn() }));
vi.mock("unpdf", () => ({
  getDocumentProxy: vi.fn(async () => ({ numPages: 1, loadingTask: { destroy } })),
  extractText: vi.fn(async () => ({ text: [[1, 2, 3].map((n) => `${n}.1 - 01-XII-2026\nTrieste - Segnalamenti\nTESTO DA NON RIPUBBLICARE`).join("\n")], totalPages: 1 })),
}));
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

function admin(known: { source_url: string; references?: { positions?: { lat: number; lon: number }[] }[] }[] = []) {
  const written: Record<string, unknown>[] = [];
  const upsert = vi.fn(async (row: Record<string, unknown>) => { written.push(row); return { error: null }; });
  const db = { from: vi.fn(() => ({ select: () => ({ in: async () => ({ data: known, error: null }) }), upsert })) };
  return { db, written };
}
describe("Importazione bibliografica IIM", () => {
  it("legge al massimo due PDF non presenti e non invia nulla a servizi AI", async () => {
    const fetcher = vi.fn(async (url: string) => new Response(url.endsWith(".pdf") ? "pdf" : [1, 2, 3].map((n) => `<a href="/2026/fascicolo/0${n}_26.pdf"></a>`).join("")));
    vi.stubGlobal("fetch", fetcher);
    const { db, written } = admin();
    await importIim(db as unknown as Parameters<typeof importIim>[0]);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(fetcher.mock.calls.every(([url]) => url.startsWith("https://www.marina.difesa.it/"))).toBe(true);
    expect(JSON.stringify(written)).not.toContain("TESTO DA NON RIPUBBLICARE");
    expect(destroy).toHaveBeenCalledTimes(2);
  });
  it("non riscarica un fascicolo già letto, anche senza riferimenti pertinenti", async () => {
    const url = "https://www.marina.difesa.it/2026/fascicolo/01_26.pdf";
    const fetcher = vi.fn(async () => new Response(`<a href="${url}"></a>`));
    vi.stubGlobal("fetch", fetcher);
    const { db } = admin([{ source_url: url }]);
    const result = await importIim(db as unknown as Parameters<typeof importIim>[0]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ added: 0, errors: [] });
  });
  it("un errore della fonte viene registrato senza inventare riferimenti", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 403 })));
    const { db, written } = admin();
    const result = await importIim(db as unknown as Parameters<typeof importIim>[0]);
    expect(result.added).toBe(0);
    expect(result.errors[0]).toContain("403");
    expect(written).toHaveLength(1);
    expect(written[0]?.["id"]).toBe("iim");
    expect(written[0]).not.toHaveProperty("references");
  });
  it("rilegge una volta i vecchi riferimenti senza coordinate, massimo due PDF", async () => {
    const urls = [1, 2, 3].map((n) => `https://www.marina.difesa.it/2026/fascicolo/0${n}_26.pdf`);
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url.endsWith('.pdf') ? 'pdf' : urls.map((u) => `<a href="${u}"></a>`).join(''))));
    const { db, written } = admin(urls.map((url) => ({ source_url: url, references: [{}] })));
    await importIim(db as unknown as Parameters<typeof importIim>[0]);
    expect(written.filter((r) => r['source_url'])).toHaveLength(2);
    expect(destroy).toHaveBeenCalledTimes(2);
  });
  it("non rilegge riferimenti già controllati anche quando non hanno coordinate", async () => {
    const url = 'https://www.marina.difesa.it/2026/fascicolo/01_26.pdf';
    const fetcher = vi.fn(async () => new Response(`<a href="${url}"></a>`));
    vi.stubGlobal('fetch', fetcher);
    const { db } = admin([{ source_url: url, references: [{ positions: [] }] }]);
    await importIim(db as unknown as Parameters<typeof importIim>[0]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});