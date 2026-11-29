import { useEffect, useRef } from "react";
import L from "@/lib/leaflet-rotated";
import { CLOUD_BOUNDS, type CloudGrid } from "@/lib/clouds";

export function CloudLeafletLayer({ map, grid, index }: { map: L.Map | null; grid: CloudGrid | null; index: number }) {
  const layer = useRef<L.ImageOverlay | null>(null);
  useEffect(() => {
    if (!map || !grid) return;
    const { s, n, w, e, step } = CLOUD_BOUNDS, h = step / 2;
    layer.current = L.imageOverlay("data:,", [[s - h, w - h], [n + h, e + h]], { opacity: 0.85, className: "cloud-overlay", attribution: "Nuvole ICON-2I · Open-Meteo" }).addTo(map);
    return () => { layer.current?.remove(); layer.current = null; };
  }, [map, grid]);
  useEffect(() => {
    if (!grid || !layer.current) return;
    const c = document.createElement("canvas"); c.width = grid.cols; c.height = grid.rows;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const img = ctx.createImageData(grid.cols, grid.rows), cov = grid.cover[index] ?? [];
    cov.forEach((v, k) => { const a = v === null ? 0 : v / 100; const g = Math.round(250 - a * 90); img.data.set([g, g, g + 5, Math.round(a * a * 230)], k * 4); });
    ctx.putImageData(img, 0, 0); layer.current.setUrl(c.toDataURL());
  }, [grid, index]);
  return null;
}
