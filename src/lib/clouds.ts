/** ICON-2I total cloud cover grid over the North Adriatic (Open-Meteo, same model as route wind). */
export const CLOUD_BOUNDS = { s: 43.5, n: 46, w: 12, e: 15.5, step: 0.25 } as const;
export type CloudGrid = { rows: number; cols: number; times: number[]; cover: (number | null)[][] }; // cover[t][r*cols+c], r=0 is north

export function cloudPoints() {
  const { s, n, w, e, step } = CLOUD_BOUNDS, lat: number[] = [], lon: number[] = [];
  const rows = Math.round((n - s) / step) + 1, cols = Math.round((e - w) / step) + 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { lat.push(+(n - r * step).toFixed(2)); lon.push(+(w + c * step).toFixed(2)); }
  return { rows, cols, lat, lon };
}

export function cloudUrl() {
  const { lat, lon } = cloudPoints();
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat.join(",")}&longitude=${lon.join(",")}&hourly=cloud_cover&models=italia_meteo_arpae_icon_2i&forecast_days=3&timezone=GMT&timeformat=unixtime`;
}

/** Never throws: missing cells stay null; returns null when no usable time axis. */
export function parseClouds(data: unknown, rows: number, cols: number): CloudGrid | null {
  const list = Array.isArray(data) ? data : [data];
  if (list.length !== rows * cols) return null;
  const hourly = (v: unknown) => (v && typeof v === "object" && "hourly" in v && v.hourly && typeof v.hourly === "object" ? v.hourly as Record<string, unknown> : null);
  const first = hourly(list[0]), times = Array.isArray(first?.["time"]) ? (first["time"] as unknown[]).filter((t): t is number => typeof t === "number").map(t => t * 1000) : [];
  if (!times.length) return null;
  const cover = times.map((_, t) => list.map(p => { const v = (hourly(p)?.["cloud_cover"] as unknown[] | undefined)?.[t]; return typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : null; }));
  const keep = cover.map((c, i) => c.some(v => v !== null) ? i : -1).filter(i => i >= 0);
  if (!keep.length) return null;
  return { rows, cols, times: keep.map(i => times[i]!), cover: keep.map(i => cover[i]!) };
}

/** Index of the hour closest to now (first future-or-current hour). */
export function nowIndex(times: number[], now = Date.now()) {
  const i = times.findIndex(t => t + 1_800_000 > now);
  return i < 0 ? times.length - 1 : i;
}
