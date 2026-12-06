import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { AisTarget } from "@/lib/ais";

/** Collects ~15 s of live AIS positions for the northern Adriatic from Open Waters (aisstream fallback). */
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
    // Open Waters: keyless realtime AIS (personal use free); aisstream shuts down 31/12/2026.
    const openWaters = (ms: number) => new Promise<boolean>((resolve) => {
      let got = false; let ws: WebSocket;
      try { ws = new WebSocket("wss://ais.openwaters.io/v1/stream"); } catch { resolve(false); return; }
      const stop = setTimeout(() => { try { ws.close(); } catch { /* closed */ } resolve(got); }, ms);
      ws.addEventListener("open", () => ws.send(JSON.stringify({ type: "subscribe", bbox: [[43.5, 12.0, 46.0, 15.5]] })));
      ws.addEventListener("message", async (ev) => {
        try {
          const raw = typeof ev.data === "string" ? ev.data : await new Response(ev.data as Blob).text();
          const e = JSON.parse(raw) as { type?: string; mmsi?: number; lat?: number; lon?: number; message?: { Sog?: number; Cog?: number; TrueHeading?: number; Name?: string } };
          if (e.type !== "event" || e.mmsi === undefined || typeof e.lat !== "number" || typeof e.lon !== "number") return;
          const r = e.message ?? {}; const id = String(e.mmsi); const prev = found.get(id);
          const t: AisTarget = { mmsi: id, lat: e.lat, lon: e.lon, sog: r.Sog ?? prev?.sog ?? 0, cog: r.Cog ?? prev?.cog ?? 0, at: Date.now(), source: "web" };
          const n = r.Name?.trim() || prev?.name; if (n) t.name = n;
          if (r.TrueHeading !== undefined && r.TrueHeading < 360) t.heading = r.TrueHeading;
          found.set(id, t); got = true;
        } catch { /* skip malformed */ }
      });
      ws.addEventListener("error", () => { clearTimeout(stop); resolve(got); });
      ws.addEventListener("close", () => { clearTimeout(stop); resolve(got); });
    });
    const ok = await openWaters(10000);
    if (!ok && key) await collect("wss://stream.aisstream.io/v0/stream", key, 15000);
    if (!found.size) return { targets: [], error: "Nessuna nave ricevuta dalla rete AIS (servizio non raggiungibile)" };
    return { targets: [...found.values()], error: null };
  });
