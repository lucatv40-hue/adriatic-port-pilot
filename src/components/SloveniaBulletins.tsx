import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSloveniaBulletins } from "@/lib/slovenia.functions";
import { SI_INDEX } from "@/lib/slovenia";

export function SloveniaBulletins() {
  const fetchIt = useServerFn(getSloveniaBulletins);
  const q = useQuery({ queryKey: ["si-bulletins"], queryFn: () => fetchIt(), staleTime: 6 * 3600_000 });
  return (
    <section className="space-y-2 border-t border-border pt-3" aria-label="Avvisi ufficiali Slovenia">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Slovenia · Obvestila za pomorščake</h2>
        <Button asChild size="icon" variant="outline"><a href={SI_INDEX} target="_blank" rel="noreferrer" aria-label="Apri l'elenco ufficiale sloveno"><ExternalLink /></a></Button>
      </div>
      <p className="text-sm text-muted-foreground">Bollettino mensile ufficiale (sloveno/inglese) per Pirano, Isola e Capodistria: correzioni carte, lavori e fanali spenti.</p>
      {q.isLoading && <p className="text-muted-foreground">Caricamento…</p>}
      {q.data?.error && <p className="text-muted-foreground">Elenco non disponibile ora: apri il sito ufficiale.</p>}
      <div className="flex flex-wrap gap-2">
        {q.data?.items.map((b) => <Button key={b.url} asChild size="sm" variant="outline"><a href={b.url} target="_blank" rel="noreferrer">Bollettino {b.label} <ExternalLink /></a></Button>)}
      </div>
    </section>
  );
}
