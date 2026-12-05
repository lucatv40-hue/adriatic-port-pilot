import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { NoticeRow } from "@/lib/notices";
import type { IimPosition } from "@/lib/iim";

type MapReference = { id: string; title: string; positions: IimPosition[]; source_url: string; page: number };
const EMPTY_REFERENCES: MapReference[] = [];
export default function NoticeMap({ notices, references = EMPTY_REFERENCES, focus, onPick, pickMode }: { notices: Pick<NoticeRow, "id" | "lat" | "lon" | "radius_km" | "title">[]; references?: MapReference[]; focus?: string | null; onPick?: (lat: number, lon: number) => void; pickMode?: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const g = useRef<L.LayerGroup | null>(null);
  const pick = useRef(onPick); pick.current = onPick;
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: false, scrollWheelZoom: false }).setView([45.2, 13.1], 7);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(m);
    L.tileLayer("https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png", { maxZoom: 18, className: "seamark", attribution: "© OpenSeaMap" }).addTo(m);
    g.current = L.layerGroup().addTo(m);
    m.on("click", (e) => pick.current?.(+e.latlng.lat.toFixed(4), +e.latlng.lng.toFixed(4)));
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    const layer = g.current, m = map.current; if (!layer || !m) return;
    layer.clearLayers();
    notices.forEach((n) => {
      L.circle([n.lat, n.lon], { radius: Math.max(300, n.radius_km * 1000), className: n.id === focus ? "notice-zone focus" : "notice-zone" }).bindTooltip(n.title).addTo(layer);
      L.circleMarker([n.lat, n.lon], { radius: 5, className: "notice-dot" }).addTo(layer);
    });
    references.forEach((r) => r.positions.forEach((p, i) => {
      const content = document.createElement('div');
      const heading = document.createElement('strong'); heading.textContent = r.title;
      const explanation = document.createElement('p'); explanation.textContent = `IIM · punto ${i + 1}. Validità da verificare; non delimita divieti né conferma pericoli attuali.`;
      const coords = document.createElement('p'); coords.textContent = `${p.lat.toFixed(5)}°, ${p.lon.toFixed(5)}°`;
      const link = document.createElement('a'); link.textContent = 'Documento ufficiale'; link.href = `${r.source_url}#page=${r.page}`; link.target = '_blank'; link.rel = 'noreferrer';
      content.append(heading, explanation, coords, link);
      const tooltip = document.createElement('span'); tooltip.textContent = `${r.title} · IIM`;
      L.circleMarker([p.lat, p.lon], { radius: r.id === focus ? 9 : 6, className: 'iim-reference-dot' })
        .bindTooltip(tooltip).bindPopup(content, { className: 'iim-reference-popup', autoPanPaddingTopLeft: L.point(10, 44), autoPanPaddingBottomRight: L.point(10, 10) }).addTo(layer);
    }));
    const f = notices.find((n) => n.id === focus);
    if (f) m.flyTo([f.lat, f.lon], 10, { duration: 0.6 });
    else {
      const reference = references.find((r) => r.id === focus);
      if (reference?.positions.length) {
        m.invalidateSize();
        m.flyToBounds(L.latLngBounds(reference.positions.map((p) => L.latLng(p.lat, p.lon))), { maxZoom: 12, padding: [30, 30], duration: 0.6 });
      } else if (pickMode && notices[0]) m.setView([notices[0].lat, notices[0].lon], 9);
    }
  }, [notices, references, focus, pickMode]);
  return <div ref={el} className="h-full w-full" />;
}
