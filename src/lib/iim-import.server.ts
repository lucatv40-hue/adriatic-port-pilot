import type { SupabaseClient } from "@supabase/supabase-js";
import { extractText, getDocumentProxy } from "unpdf";
import { IIM_INDEX, iimDocuments, parseIim, type IimReference } from "./iim";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function importIim(admin: SupabaseClient<any>) {
  let added = 0;
  const errors: string[] = [];
  try {
    const index = await fetch(IIM_INDEX, { signal: AbortSignal.timeout(15000) });
    if (!index.ok) throw new Error(`Indice IIM: HTTP ${index.status}`);
    const docs = iimDocuments(await index.text(), new Date().getUTCFullYear());
    if (!docs.length) throw new Error("Nessun fascicolo IIM corrente riconosciuto");
    const { data: known, error: readError } = await admin.from("iim_bulletins").select("source_url,references").in("source_url", docs.map((d) => d.url));
    if (readError) throw readError;
    const seen = new Set((known ?? []).filter((d: { references?: IimReference[] }) => !d.references?.some((r) => r.positions === undefined)).map((d: { source_url: string }) => d.source_url));
    // Two sequential PDFs per run bound Worker CPU and memory; cached documents
    // (including empty bulletins) are not re-extracted. Legacy references without
    // coordinate metadata are refreshed once, still at most two PDFs per run.
    for (const doc of docs.filter((d) => !seen.has(d.url)).slice(0, 2)) {
      const r = await fetch(doc.url, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`Fascicolo IIM ${doc.number}: HTTP ${r.status}`);
      const bytes = new Uint8Array(await r.arrayBuffer());
      if (bytes.byteLength > 12_000_000) throw new Error("Fascicolo IIM troppo grande");
      const pdf = await getDocumentProxy(bytes, { maxImageSize: 1 });
      try {
        if (pdf.numPages > 80) throw new Error("Fascicolo IIM: limite pagine superato");
        const { text } = await extractText(pdf, { mergePages: false });
        const row = parseIim(text, doc);
        if (!row) throw new Error(`Fascicolo IIM ${doc.number}: formato non riconosciuto`);
        const { error } = await admin.from("iim_bulletins").upsert({ ...row, checked_at: new Date().toISOString() });
        if (error) throw error;
        added += row.references.length;
      } finally { await pdf.loadingTask.destroy(); }
    }
  } catch (e) { errors.push(String(e).slice(0, 300)); }
  const { error } = await admin.from("notice_sources").upsert({
    id: "iim", name: "IIM – riferimenti ai fascicoli ufficiali", country: "IT", method: "http-pdf", every_hours: 6,
    last_checked_at: new Date().toISOString(), last_error: errors[0] ?? null,
    ...(errors.length ? {} : { last_ok_at: new Date().toISOString() }), items_seen: added,
  });
  if (error) errors.push(error.message);
  return { added, errors };
}