import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Anchor, ArrowLeft, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { portolano, sheltered, WINDS } from "@/lib/bays";

export const Route = createFileRoute("/portolano")({
  head: () => ({ meta: [{ title: "Portolano Istria – Rotta Adriatica" }, { name: "description", content: "Ancoraggi dell'Istria occidentale: ridosso per vento, fondale e cautele." }, { property: "og:title", content: "Portolano Istria – Rotta Adriatica" }, { property: "og:description", content: "Dove dare fondo in Istria e con quali venti." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Portolano,
});

function Portolano() {
  const [wind, setWind] = useState<number | null>(null);
  const bays = portolano("istria-ovest");
  return <div className="mx-auto max-w-3xl space-y-3 p-3">
    <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Mappa</Link></Button>
    <h1 className="font-display text-2xl">Portolano · Istria occidentale</h1>
    <p className="flex gap-2 rounded-md border border-destructive/40 p-2 text-xs"><TriangleAlert className="h-4 w-4 shrink-0 text-destructive" />Dati indicativi da verificare: controlla sempre carta nautica aggiornata e divieti locali prima di dare fondo.</p>
    <div className="flex flex-wrap gap-1" role="group" aria-label="Vento previsto">
      {WINDS.map((w) => <Button key={w.name} size="sm" variant={wind === w.dir ? "default" : "outline"} aria-pressed={wind === w.dir} onClick={() => setWind(wind === w.dir ? null : w.dir)}>{w.name}</Button>)}
    </div>
    <ul className="space-y-2">
      {bays.map((b) => { const ok = wind === null ? null : sheltered(b, wind); return <li key={b.id} className="rounded-md border p-2 text-sm">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><p className="flex min-w-0 items-center gap-1 font-bold"><Anchor className="h-4 w-4 shrink-0 text-primary" />{b.name}</p>
          {ok !== null && <span className={`font-bold ${ok ? "text-success" : "text-destructive"}`}>{ok ? "Riparata" : "Esposta"}</span>}</div>
        <p className="text-xs text-muted-foreground">Fondale {b.bottom}, {b.depth} · ridosso da {b.shelter.map(([s, e]) => s === 0 && e === 360 ? "tutti i venti" : `${s}°–${e}°`).join(", ")} · {b.lat.toFixed(3)}N {b.lon.toFixed(3)}E</p>
        {b.notes && <p>{b.notes}</p>}
        {b.hazards && <p className="text-destructive">Attenzione: {b.hazards}</p>}
      </li>; })}
    </ul>
  </div>;
}
