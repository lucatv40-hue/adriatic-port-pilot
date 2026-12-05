import { describe, expect, it } from "vitest";
import { parseSiBulletins } from "@/lib/slovenia";

describe("bollettini sloveni", () => {
  it("ordina dal più recente e risolve i link", () => {
    const html = `<a href="/assets/x_oktober_2026.pdf" class="pdf">Obvestila za pomorščake oktober 2026</a><a href="/assets/x_november_2026.pdf" class="pdf">Obvestila za pomorščake november 2026</a><a href="/a.pdf">Altro</a>`;
    const r = parseSiBulletins(html);
    expect(r.map((b) => b.label)).toEqual(["novembre 2026", "ottobre 2026"]);
    expect(r[0]!.url).toBe("https://www.gov.si/assets/x_november_2026.pdf");
  });
});
