import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { AisTarget } from "@/lib/ais";

/** Collects ~15 s of live AIS positions for the northern Adriatic from aisstream.io. */
export const fetchAisTargets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ targets: AisTarget[]; error: string | null }> => {
    const key = process.env["AISSTREAM_API_KEY"];
    const found = new Map<string, AisTarget>();
    const collect = (url: string, apiKey: string | undefined, ms: number) => new Promise<boolean>((resolve) => {
      let got = false;
      let ws: WebSocket;
      try { ws = new WebSocket(url); } catch { resolve(false); return; }
      const stop = setTimeout(() => { try { ws.close(); } catch { /* closed */ } resolve(got); }, ms);
      ws.addEventListener("open", () => ws.send(JSON.stringify({ ...(apiKey ? { APIKey: apiKey } : {}), BoundingBoxes: [[[43.5, 12.0], [46.0, 15.5]]], FilterMessageTypes: ["PositionReport", "StandardClassBPositionReport"], InitialState: true })));
      ws.addEventListener("message", async (ev) => {
        try {
          const raw = typeof ev.data === "string" ? ev.data : await new Response(ev.data as Blob).text();
          const m = JSON.parse(raw) as { MetaData?: { MMSI: number; ShipName?: string; latitude: number; longitude: number }; Message?: Record<string, { Sog?: number; Cog?: number; TrueHeading?: number }> };
          const md = m.MetaData; if (!md) return;
          const r = Object.values(m.Message ?? {})[0] ?? {};
          const t: AisTarget = { mmsi: String(md.MMSI), lat: md.latitude, lon: md.longitude, sog: r.Sog ?? 0, cog: r.Cog ?? 0, at: Date.now(), source: "web" };
          const n = md.ShipName?.trim(); if (n) t.name = n;
          if (r.TrueHeading !== undefined && r.TrueHeading < 360) t.heading = r.TrueHeading;
          found.set(t.mmsi, t); got = true;
        } catch { /* skip malformed */ }
      });
      ws.addEventListener("error", () => { clearTimeout(stop); resolve(got); });
      ws.addEventListener("close", () => { clearTimeout(stop); resolve(got); });
    });
    // OpenSeaFeed: keyless aisstream-compatible feed that replays known vessels; aisstream shuts down 31/12/2026.
    const ok = await collect("wss://stream.openseafeed.com/v1/stream", undefined, 8000);
    if (!ok && key) await collect("wss://stream.aisstream.io/v0/stream", key, 15000);
    if (!found.size) return { targets: [], error: "Nessuna nave ricevuta dalla rete AIS (servizio non raggiungibile)" };
    return { targets: [...found.values()], error: null };
  });
