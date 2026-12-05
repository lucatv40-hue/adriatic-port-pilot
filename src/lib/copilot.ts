// Copilota di rotta: raccoglie solo fatti già calcolati dall'app (meteo all'ora di passaggio, tratto peggiore,
// avvisi sul percorso, navi AIS a rischio). L'AI li riassume, non genera rotte né inventa dati.
import { z } from "zod";
import type { PointForecast } from "@/lib/weather";
import type { RouteStop } from "@/lib/route-timing";
import { forecastAtArrival } from "@/lib/route-timing";
import type { RouteSection } from "@/lib/route-risk";

const n = z.number().nullable();
export const CopilotFacts = z.object({
  from: z.string().max(80), to: z.string().max(80),
  propulsion: z.enum(["motore", "vela"]),
  speedKn: z.number().min(0.1).max(40),
  thresholds: z.object({ wind: z.number(), wave: z.number() }),
  points: z.array(z.object({ n: z.number().int(), eta: z.string().max(40), distNm: z.number(), wind: n, gust: n, windDir: n, wave: n })).min(2).max(40),
  worst: z.object({ entry: z.string().max(40), exit: z.string().max(40), maxWind: z.number(), maxGust: z.number(), maxWave: n, critical: z.boolean() }).nullable(),
  notices: z.array(z.object({ title: z.string().max(200), kind: z.string().max(20), distanceKm: z.number() })).max(15),
  ais: z.array(z.object({ name: z.string().max(60), cpaNm: z.number(), tcpaMin: z.number(), risk: z.string().max(20) })).max(10),
});
export type CopilotFacts = z.infer<typeof CopilotFacts>;

const fmt = (ms: number) => new Date(ms).toLocaleString("it-IT", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit" });
const r1 = (v: number | null) => (v === null ? null : Math.round(v * 10) / 10);

export function buildFacts(input: {
  from: string; to: string; sail: boolean; speedKn: number; thresholds: { wind: number; wave: number };
  stops: RouteStop[]; forecasts: PointForecast[]; worst: RouteSection | null;
  notices: { title: string; kind: string; distanceKm: number }[];
  ais: { name: string; cpaNm: number; tcpaMin: number; risk: string }[];
}): CopilotFacts {
  return {
    from: input.from, to: input.to, propulsion: input.sail ? "vela" : "motore", speedKn: input.speedKn, thresholds: input.thresholds,
    points: input.stops.slice(0, 40).map((s, i) => {
      const f = input.forecasts[i] ? forecastAtArrival(input.forecasts[i]!.series, s.arrival) : null;
      return { n: i + 1, eta: fmt(s.arrival), distNm: r1(s.distanceNm) ?? 0, wind: r1(f?.wind ?? null), gust: r1(f?.gust ?? null), windDir: f?.windDir ?? null, wave: r1(f?.wave ?? null) };
    }),
    worst: input.worst ? { entry: fmt(input.worst.entry), exit: fmt(input.worst.exit), maxWind: r1(input.worst.maxWind) ?? 0, maxGust: r1(input.worst.maxGust) ?? 0, maxWave: r1(input.worst.maxWave), critical: input.worst.critical } : null,
    notices: input.notices.slice(0, 15).map((x) => ({ ...x, title: x.title.slice(0, 200), distanceKm: r1(x.distanceKm) ?? 0 })),
    ais: input.ais.slice(0, 10).map((x) => ({ ...x, name: x.name.slice(0, 60), cpaNm: r1(x.cpaNm) ?? 0, tcpaMin: Math.round(x.tcpaMin) })),
  };
}

export const COPILOT_INSTRUCTIONS = `Sei il copilota di bordo di un'app nautica per l'Alto Adriatico. Ricevi in JSON solo fatti calcolati dall'app: meteo previsto (modello ICON-2I, onde Copernicus) all'orario stimato di passaggio su ogni waypoint, il tratto peggiore, gli avvisi ai naviganti vicini alla rotta e le navi AIS a rischio collisione. Scrivi in italiano un briefing pratico e breve (massimo 120 parole) per il comandante: 1) giudizio sintetico in una riga; 2) i momenti e i punti critici con orari; 3) avvisi e traffico da tenere d'occhio. Usa solo i dati forniti: se un valore è null scrivi "non disponibile", non inventare numeri, luoghi, divieti o orari. Non proporre mai rotte alternative né modifiche al percorso: la scelta spetta al comandante. Puoi solo far notare se conviene valutare un orario di partenza diverso. Chiudi ricordando che è un aiuto, non sostituisce la condotta prudente.`;
