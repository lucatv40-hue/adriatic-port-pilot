import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { iimQuery } from "@/lib/iim-queries";
import { IIM_INDEX } from "@/lib/iim";

export function IimReferences({ zone }: { zone: string }) {
  const q = useQuery(iimQuery);
  if (zone === "Istria") return null;
  const latest = q.data?.[0];
  const refs = (q.data ?? []).flatMap((b) => b.references.filter((r) => zone === "tutte" || r.zone === zone).map((r) => ({ ...r, source_url: b.source_url, issued_at: b.issued_at })));
  return (
    <section className="space-y-3 border-t border-border pt-3" aria-label="Riferimenti ufficiali IIM">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Pubblicazioni IIM · Italia</h2>
        <Button asChild size="icon" variant="outline"><a href={IIM_INDEX} target="_blank" rel="noreferrer" aria-label="Apri l'indice ufficiale IIM" title="Indice ufficiale IIM"><ExternalLink /></a></Button>
      </div>
      <p className="text-sm text-muted-foreground">Riferimenti ai sei fascicoli più recenti, non ordinanze locali. Validità e prescrizioni da verificare nel documento ufficiale.</p>
      {latest && <p className="text-sm">Ultimo fascicolo: {latest.number}/{latest.year} · {new Date(`${latest.issued_at}T12:00:00Z`).toLocaleDateString("it-IT")}</p>}
      {q.isLoading && <p className="text-muted-foreground">Caricamento riferimenti IIM…</p>}
      {q.isError && <p className="text-destructive">Riferimenti IIM non disponibili. Consulta l'indice ufficiale.</p>}
      {q.isSuccess && !refs.length && <p className="text-muted-foreground">Nessun riferimento per questa zona nei fascicoli recenti; non significa assenza di ordinanze.</p>}
      <div className="divide-y divide-border">
        {refs.map((r) => (
          <article key={r.ref} className="flex items-start justify-between gap-2 py-2">
            <div className="min-w-0 space-y-1">
              <h3 className="font-bold">{r.title}</h3>
              <p className="text-sm text-muted-foreground">{r.zone} · IIM {r.ref} · {new Date(`${r.issued_at}T12:00:00Z`).toLocaleDateString("it-IT")}</p>
            </div>
            <Button asChild size="icon" variant="outline" className="shrink-0"><a href={`${r.source_url}#page=${r.page}`} target="_blank" rel="noreferrer" aria-label={`Apri avviso IIM ${r.ref}`} title={`Fascicolo ufficiale · pagina ${r.page}`}><ExternalLink /></a></Button>
          </article>
        ))}
      </div>
    </section>
  );
}