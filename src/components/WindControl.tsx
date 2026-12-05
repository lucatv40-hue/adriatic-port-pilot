import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Wind } from "lucide-react";
import L from "@/lib/leaflet-rotated";
import { Button } from "@/components/ui/button";
import { WindFlowLayer } from "@/components/WindFlowLayer";
import { useWindGrid } from "@/lib/wind-grid-loader";
import type { WindGrid } from "@/lib/wind-grid";

const WIND_BASE = (import.meta.env["VITE_WIND_GRID_URL"] as string | undefined) ?? "https://lucatv40-hue.github.io/adriatic-port-pilot";

/** Uses the route's selected forecast time, or the current UTC time on the port map. */
export function WindControl({ map, frames = [], time = null }: { map: L.Map | null; frames?: WindGrid[]; time?: string | null }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [override, setOverride] = useState<boolean | null>(null);
  const [now, setNow] = useState(() => new Date().toISOString());
  const [waiting, setWaiting] = useState(true);
  const active = override ?? frames.length > 0;
  const selectedTime = time ?? now;
  const loaded = useWindGrid(WIND_BASE, active && frames.length === 0 ? selectedTime : null);
  const data = frames.length > 0 ? frames : loaded;

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date().toISOString()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!map) return;
    const control = new L.Control({ position: "topright" });
    control.onAdd = () => {
      const element = L.DomUtil.create("div", "leaflet-control wind-control");
      L.DomEvent.disableClickPropagation(element);
      L.DomEvent.disableScrollPropagation(element);
      setContainer(element);
      return element;
    };
    control.addTo(map);
    return () => { control.remove(); setContainer(null); };
  }, [map]);

  useEffect(() => {
    setWaiting(true);
    if (!active || data.length > 0) return;
    const timeout = window.setTimeout(() => setWaiting(false), 10_000);
    return () => window.clearTimeout(timeout);
  }, [active, data.length, selectedTime]);

  const date = new Date(selectedTime).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  return <>
    {container && createPortal(<>
      <Button size="sm" variant={active ? "default" : "outline"} className="h-[30px] min-h-0 w-full px-2 text-xs font-bold shadow-float" aria-label="Vento" aria-pressed={active} title={`Vento ICON-2I · ${date}`} onClick={() => setOverride(!active)}><Wind className="size-3.5" />Vento</Button>
      {active && data.length === 0 && <span className="wind-control-status" role="status">{waiting ? "Caricamento…" : "Non disponibile"}</span>}
    </>, container)}
    {active && data.length > 0 && <WindFlowLayer map={map} frames={data} time={selectedTime} />}
  </>;
}