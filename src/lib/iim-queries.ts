import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { IimBulletin } from "./iim";

const references = z.array(z.object({ ref: z.string(), title: z.string(), zone: z.string(), page: z.number().int().positive(), positions: z.array(z.object({ lat: z.number().finite().min(-90).max(90), lon: z.number().finite().min(-180).max(180) })).optional() }));
export const iimQuery = queryOptions({
  queryKey: ["iim-bulletins"],
  queryFn: async (): Promise<IimBulletin[]> => {
    const { data, error } = await supabase.from("iim_bulletins").select("source_url,number,year,issued_at,references,checked_at").order("issued_at", { ascending: false }).limit(6);
    if (error) throw error;
    return (data ?? []).map((row) => ({ ...row, references: references.parse(row.references).map(({ positions, ...ref }) => ({ ...ref, ...(positions === undefined ? {} : { positions }) })) }));
  },
  staleTime: 5 * 60_000,
});