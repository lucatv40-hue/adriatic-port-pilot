import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bot, X, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askCopilot } from "@/lib/copilot.functions";
import type { CopilotFacts } from "@/lib/copilot";

export function CopilotPanel({ facts, onClose }: { facts: CopilotFacts; onClose: () => void }) {
  const [lowered, setLowered] = useState(false);
  const ask = useMutation({ mutationFn: () => askCopilot({ data: facts }) });
  // Ask once when opened; the captain can refresh explicitly.
  useEffect(() => { ask.mutate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const res = ask.data;
  return (
    <div className={`compact-panel fixed inset-x-2 z-[1100] mx-auto max-w-md overflow-y-auto rounded-lg border bg-card p-3 text-card-foreground shadow-float ${lowered ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom))]" : "top-[5rem] max-h-[78vh]"}`} role="dialog" aria-label="Copilota">
      <div className="flex items-center gap-1">
        <button type="button" className="flex min-w-0 flex-1 items-center gap-1 text-left" onClick={() => setLowered(!lowered)} aria-expanded={!lowered} aria-label={lowered ? "Rialza Copilota" : "Abbassa Copilota"}>
          <Bot className="h-4 w-4 shrink-0 text-primary" />
          <h2 className="truncate font-bold">Copilota · briefing di rotta</h2>
          {lowered ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
        </button>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Aggiorna briefing" disabled={ask.isPending} onClick={() => ask.mutate()}><RotateCcw className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Chiudi Copilota" onClick={onClose}><X className="h-4 w-4" /></Button>
      </div>
      {!lowered && <div className="mt-2 space-y-2 text-sm">
        {ask.isPending && <p className="animate-pulse text-muted-foreground">Analizzo meteo, avvisi e traffico lungo la rotta…</p>}
        {ask.isError && <p className="text-destructive" role="alert">Copilota non disponibile: accedi e riprova.</p>}
        {res?.error && <p className="text-destructive" role="alert">{res.error}</p>}
        {res?.text && <p className="whitespace-pre-line leading-snug">{res.text}</p>}
        <p className="text-[10px] text-muted-foreground">Sintesi automatica dei dati dell'app (ICON-2I, Copernicus, avvisi, AIS). Non genera rotte: decide il comandante.</p>
      </div>}
    </div>
  );
}
