import { createServerFn } from "@tanstack/react-start";
import { parseSiBulletins, SI_INDEX, type SiBulletin } from "./slovenia";

export const getSloveniaBulletins = createServerFn({ method: "GET" }).handler(async (): Promise<{ items: SiBulletin[]; error: string | null }> => {
  try {
    const r = await fetch(SI_INDEX, { headers: { "User-Agent": "Mozilla/5.0 RottaAdriatica/1.0" }, redirect: "follow" });
    if (!r.ok) throw new Error(String(r.status));
    return { items: parseSiBulletins(await r.text()), error: null };
  } catch (e) {
    console.error("Slovenia bulletins", e);
    return { items: [], error: "Fonte slovena non raggiungibile" };
  }
});
