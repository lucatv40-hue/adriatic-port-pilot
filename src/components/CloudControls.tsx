import { Play, Pause, ChevronLeft, ChevronRight, X, RefreshCw } from "lucide-react";
import type { useClouds } from "@/lib/use-clouds";

const fmt = (t: number) => new Date(t).toLocaleString("it-IT", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit" });
const btn = "grid h-6 w-6 shrink-0 place-items-center rounded disabled:opacity-40";

export function CloudControls({ clouds, onClose }: { clouds: ReturnType<typeof useClouds>; onClose: () => void }) {
  const { grid, index, playing, setPlaying, select } = clouds, n = grid?.times.length ?? 0;
  return <section aria-label="Nuvole previste" className="flex w-full items-center gap-1 rounded-md bg-card/90 px-1.5 py-0.5 text-xs text-card-foreground shadow-float">
    {clouds.error ? <span role="status" className="flex flex-1 items-center gap-1">Nuvole non disponibili<button type="button" className={btn} onClick={clouds.retry} aria-label="Riprova nuvole"><RefreshCw className="h-4 w-4" /></button></span>
    : !grid ? <span role="status" className="flex-1">Carico nuvole…</span> : <>
      <button type="button" className={btn} aria-label={playing ? "Pausa nuvole" : "Riproduci nuvole"} onClick={() => setPlaying(!playing)}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>
      <button type="button" className={btn} disabled={index === 0} aria-label="Ora precedente" onClick={() => select(index - 1)}><ChevronLeft className="h-4 w-4" /></button>
      <time className="w-[4.5rem] shrink-0 text-center font-bold">{fmt(grid.times[index]!)}</time>
      <button type="button" className={btn} disabled={index >= n - 1} aria-label="Ora successiva" onClick={() => select(index + 1)}><ChevronRight className="h-4 w-4" /></button>
      <input type="range" className="h-4 min-w-0 flex-1 accent-primary" min={0} max={n - 1} value={index} onChange={e => select(Number(e.target.value))} aria-label="Ora nuvole" />
    </>}
    <button type="button" className={btn} aria-label="Chiudi nuvole" onClick={onClose}><X className="h-4 w-4" /></button>
  </section>;
}
