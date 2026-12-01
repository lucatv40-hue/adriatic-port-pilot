// Baie/ancoraggi noti con settori di provenienza del vento da cui sono riparate (gradi, sensi orari from→to).
// Dati indicativi da portolani pubblici: verificare sempre su carta nautica.
export interface Bay { id: string; name: string; lat: number; lon: number; shelter: [number, number][]; bottom: string; depth: string; region?: "istria-ovest"; notes?: string; hazards?: string }
export const BAYS: Bay[] = [
  { id: "limski", region: "istria-ovest", name: "Canale di Leme (Limski kanal)", lat: 45.133, lon: 13.66, shelter: [[0, 360]], bottom: "fango", depth: "10–30 m", hazards: "Area protetta: verificare i divieti di ancoraggio in vigore; allevamenti di cozze nel canale." },
  { id: "vrsar-sv", region: "istria-ovest", name: "Vrsar – isolotto Sv. Juraj", lat: 45.148, lon: 13.595, shelter: [[0, 180]], bottom: "sabbia/fango", depth: "5–10 m" },
  { id: "rovinj-valdibora", region: "istria-ovest", name: "Rovigno – Valdibora", lat: 45.088, lon: 13.637, shelter: [[0, 200]], bottom: "fango", depth: "6–12 m" },
  { id: "rovinj-sv-katarina", region: "istria-ovest", name: "Rovigno – S. Caterina (lato E)", lat: 45.078, lon: 13.628, shelter: [[180, 340]], bottom: "sabbia", depth: "5–10 m" },
  { id: "funtana", region: "istria-ovest", name: "Funtana – baia", lat: 45.175, lon: 13.6, shelter: [[0, 160]], bottom: "sabbia", depth: "4–8 m" },
  { id: "porec-sv-nikola", region: "istria-ovest", name: "Parenzo – dietro Sv. Nikola", lat: 45.226, lon: 13.588, shelter: [[200, 340]], bottom: "fango", depth: "5–9 m" },
  { id: "novigrad", region: "istria-ovest", name: "Cittanova – baia di Mirna", lat: 45.32, lon: 13.58, shelter: [[0, 140], [300, 360]], bottom: "fango", depth: "4–8 m" },
  { id: "pula-veruda", region: "istria-ovest", name: "Pola – Veruda/Soline", lat: 44.83, lon: 13.84, shelter: [[0, 360]], bottom: "fango", depth: "4–10 m" },
  { id: "brijuni", region: "istria-ovest", name: "Brioni – Sv. Nikola", lat: 44.9, lon: 13.77, shelter: [[200, 360], [0, 30]], bottom: "sabbia/alghe", depth: "5–10 m", hazards: "Parco Nazionale: ancoraggio e sbarco solo nei punti autorizzati e con permesso." },
  { id: "medulin", name: "Golfo di Medolino", lat: 44.8, lon: 13.93, shelter: [[200, 360], [0, 60]], bottom: "sabbia", depth: "3–8 m" },
  { id: "kanalic-rasa", name: "Canale dell'Arsa (Raša)", lat: 45.0, lon: 14.06, shelter: [[180, 360], [0, 20]], bottom: "fango", depth: "10–25 m" },
  { id: "piran", name: "Pirano – lato Fiesa/Strugnano", lat: 45.53, lon: 13.6, shelter: [[90, 250]], bottom: "fango", depth: "6–15 m" },
  { id: "muggia", name: "Baia di Muggia", lat: 45.61, lon: 13.76, shelter: [[90, 200]], bottom: "fango", depth: "6–15 m" },
  { id: "sistiana", name: "Baia di Sistiana", lat: 45.77, lon: 13.63, shelter: [[0, 120], [300, 360]], bottom: "fango", depth: "5–12 m" },
  { id: "grado-banco", name: "Grado – rada a E del porto", lat: 45.67, lon: 13.4, shelter: [[290, 360], [0, 40]], bottom: "sabbia/fango", depth: "3–5 m" },
  { id: "caorle-rada", name: "Caorle – rada", lat: 45.59, lon: 12.9, shelter: [[280, 360], [0, 30]], bottom: "sabbia", depth: "4–7 m" },
  { id: "savudrija-basanija", region: "istria-ovest", name: "Salvore – Basanija", lat: 45.49, lon: 13.5, shelter: [[20, 140]], bottom: "sabbia/roccia", depth: "4–8 m", notes: "Rada aperta a N del faro di Salvore, sosta diurna con vento da E.", hazards: "Esposta a maestrale e ponente; scogli affioranti vicino a riva." },
  { id: "umag-baia", region: "istria-ovest", name: "Umago – baia del porto", lat: 45.43, lon: 13.52, shelter: [[0, 150]], bottom: "fango", depth: "4–7 m", notes: "Ancoraggio fuori dal marina, riparato da E.", hazards: "Esposta a W; lasciare libero il canale d'accesso al porto." },
  { id: "dajla", region: "istria-ovest", name: "Daila", lat: 45.36, lon: 13.54, shelter: [[20, 140]], bottom: "sabbia/alghe", depth: "4–8 m", notes: "Baia piccola davanti al monastero, sosta con bel tempo.", hazards: "Aperta a W e SW; tenuta scarsa sulle alghe." },
  { id: "tar-lanterna", region: "istria-ovest", name: "Torre – baia di Lanterna", lat: 45.3, lon: 13.6, shelter: [[350, 360], [0, 200]], bottom: "fango/sabbia", depth: "4–9 m", notes: "Ampia baia a S della foce del Quieto, buon ridosso da bora.", hazards: "Bassi fondali verso la foce del Quieto; esposta a maestrale." },
  { id: "cervar", region: "istria-ovest", name: "Cervera – Červar Porat", lat: 45.27, lon: 13.6, shelter: [[0, 180]], bottom: "fango", depth: "3–6 m", notes: "Insenatura chiusa vicino al marina, riparata da E e S-E.", hazards: "Fondali bassi in fondo alla baia; esposta a W." },
  { id: "rovinj-crveni", region: "istria-ovest", name: "Rovigno – Isola Rossa (Sv. Andrija)", lat: 45.05, lon: 13.62, shelter: [[0, 120], [330, 360]], bottom: "sabbia/alghe", depth: "4–8 m", notes: "Ridosso a E delle isole a S di Rovigno, molto frequentato d'estate.", hazards: "Secche e scogli tra le isole: entrare solo con carta aggiornata; esposta a SW." },
  { id: "fazana", region: "istria-ovest", name: "Fasana – canale di Brioni", lat: 44.93, lon: 13.8, shelter: [[0, 200]], bottom: "fango/sabbia", depth: "5–10 m", notes: "Ancoraggio sul lato terraferma del canale.", hazards: "Ancoraggio vietato nel Parco Nazionale di Brioni fuori dai punti autorizzati; traffico traghetti." },
];

const nm = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 3440.065 * 2 * Math.asin(Math.sqrt(h));
};

export const sheltered = (bay: Bay, dir: number) => bay.shelter.some(([s, e]) => { const d = ((dir % 360) + 360) % 360; return s <= e ? d >= s && d <= e : d >= s || d <= e; });

export type ShelterLevel = "riparata" | "esposta" | "calma" | "non-disponibile";
/** Valuta il riparo per ogni ora: sotto 8 kn di vento e raffiche è "calma"; oltre, conta la provenienza. */
export function shelterLevel(bay: Bay, hours: { wind: number | null; gust: number | null; dir: number | null }[]): { level: ShelterLevel; maxExposedKn: number | null } {
  const ok = hours.filter((h) => h.wind !== null && h.dir !== null);
  if (!ok.length) return { level: "non-disponibile", maxExposedKn: null };
  let exposed: number | null = null, windy = false;
  for (const h of ok) {
    const kn = Math.max(h.wind!, h.gust ?? 0);
    if (kn < 8) continue;
    windy = true;
    if (!sheltered(bay, h.dir!)) exposed = Math.max(exposed ?? 0, kn);
  }
  return { level: exposed !== null ? "esposta" : windy ? "riparata" : "calma", maxExposedKn: exposed };
}

export function baysNear(dest: { lat: number; lon: number }, maxNm = 15) {
  return BAYS.map((b) => ({ bay: b, distanceNm: nm(dest, b) })).filter((x) => x.distanceNm <= maxNm).sort((a, b) => a.distanceNm - b.distanceNm);
}

/** Venti tradizionali e direzione di provenienza (gradi). */
export const WINDS = [
  { name: "Tramontana", dir: 0 }, { name: "Bora", dir: 45 }, { name: "Levante", dir: 90 }, { name: "Scirocco", dir: 135 },
  { name: "Ostro", dir: 180 }, { name: "Libeccio", dir: 225 }, { name: "Ponente", dir: 270 }, { name: "Maestrale", dir: 315 },
] as const;
export const portolano = (region: Bay["region"]) => BAYS.filter((b) => b.region === region).sort((a, b) => b.lat - a.lat);
