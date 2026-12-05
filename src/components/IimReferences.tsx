import { useQuery } from "@tanstack/react-query";
import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { iimQuery } from "@/lib/iim-queries";
import { IIM_INDEX, iimMeaning } from "@/lib/iim";

export function IimReferences({ zone, onFocus }: { zone: string; onFocus: (id: string) => void }) {
  const q = useQuery(iimQuery);
  if (zone === "Istria") return null;
  const latest = q.data?.[0];
  const refs = (q.data ?? []).flatMap((b) => b.references.filter((r) => zone === "tutte" || r.zone === zone).map((r) => ({ ...r, source_url: b.source_url, issued_at: b.issued_at })));
  return (
    <section className="space-y-3 border-t border-border pt-3" aria-label="Riferimenti ufficiali IIM">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Aggiornamenti delle carte · IIM</h2>
        <Button asChild size="icon" variant="outline"><a href={IIM_INDEX} target="_blank" rel="noreferrer" aria-label="Apri l'indice ufficiale IIM" title="Indice ufficiale IIM"><ExternalLink /></a></Button>
      </div>
      <p className="text-sm text-muted-foreground">Non sono ordini di manovra né pericoli confermati oggi. Prima di navigare verifica il documento ufficiale e le ordinanze vigenti.</p>
      {latest && <p className="text-sm">Ultimo fascicolo: {latest.number}/{latest.year} · {new Date(`${latest.issued_at}T12:00:00Z`).toLocaleDateString("it-IT")}</p>}
      {q.isLoading && <p className="text-muted-foreground">Caricamento riferimenti IIM…</p>}
      {q.isError && <p className="text-destructive">Riferimenti IIM non disponibili. Consulta l'indice ufficiale.</p>}
      {q.isSuccess && !refs.length && <p className="text-muted-foreground">Nessun riferimento per questa zona nei fascicoli recenti; non significa assenza di ordinanze.</p>}
      <div className="divide-y divide-border">
        {refs.map((r) => {
          const info = iimMeaning(r.title);
          return (
          <article key={r.ref} className="space-y-2 py-3">
            <div className="min-w-0 space-y-1">
              <h3 className="font-bold">{info.title}</h3>
              <p>{info.meaning}</p>
              <p><strong>Per lo skipper: </strong>{info.action}</p>
              <p className="text-sm text-muted-foreground">{r.zone} · IIM {r.ref} · {new Date(`${r.issued_at}T12:00:00Z`).toLocaleDateString("it-IT")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!!r.positions?.length && <Button size="sm" variant="outline" onClick={() => onFocus(`iim:${r.ref}`)}><MapPin /> {r.positions.length === 1 ? 'Punto sulla mappa' : `${r.positions.length} punti sulla mappa`}</Button>}
              <Button asChild size="sm" variant="outline"><a href={`${r.source_url}#page=${r.page}`} target="_blank" rel="noreferrer" aria-label={`Documento ufficiale IIM ${r.ref}`}><ExternalLink /> Documento ufficiale</a></Button>
            </div>
            <p className="text-sm text-muted-foreground">{r.positions === undefined ? 'Coordinate non ancora estratte dal documento ufficiale.' : r.positions.length ? 'Punti citati nel fascicolo: non delimitano un’area vietata e non certificano la situazione attuale.' : 'Nessuna coppia di coordinate riconosciuta: posizione non disponibile.'}</p>
            <details className="text-sm text-muted-foreground"><summary className="cursor-pointer">Riferimento originale</summary><p className="pt-1">{r.title} · pagina {r.page}</p></details>
          </article>
        ); })}
      </div>
    </section>
  );
}