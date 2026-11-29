import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cloudPoints, cloudUrl, nowIndex, parseClouds } from "@/lib/clouds";

export function useClouds(enabled: boolean) {
  const [index, setIndex] = useState<number | null>(null), [playing, setPlaying] = useState(false);
  const q = useQuery({ queryKey: ["clouds-icon2i"], enabled, queryFn: async ({ signal }) => {
    const { rows, cols } = cloudPoints(); const r = await fetch(cloudUrl(), { signal });
    if (!r.ok) throw new Error("Nuvole non disponibili");
    const g = parseClouds(await r.json(), rows, cols); if (!g) throw new Error("Nuvole non disponibili"); return g;
  }, staleTime: 900_000, retry: 1 });
  const grid = q.data ?? null, n = grid?.times.length ?? 0;
  const i = grid ? Math.min(index ?? nowIndex(grid.times), n - 1) : 0;
  useEffect(() => {
    if (!enabled) { setPlaying(false); return; }
    if (!playing || n < 2) return;
    const id = setInterval(() => { if (!document.hidden) setIndex(v => ((v ?? i) + 1) % n); }, 700);
    return () => clearInterval(id);
  }, [enabled, playing, n, i]);
  return { grid: enabled ? grid : null, index: i, playing, setPlaying, select: (v: number) => { setPlaying(false); setIndex(Math.max(0, Math.min(n - 1, v))); }, loading: q.isPending, error: q.isError, retry: () => { void q.refetch(); } };
}
