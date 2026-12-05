CREATE TABLE public.iim_bulletins (
source_url text PRIMARY KEY CHECK (source_url LIKE 'https://www.marina.difesa.it/%'),
number integer NOT NULL CHECK (number BETWEEN 1 AND 27),
year integer NOT NULL,
issued_at date NOT NULL,
"references" jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof("references") = 'array'),
checked_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.iim_bulletins TO anon, authenticated;
GRANT ALL ON public.iim_bulletins TO service_role;
ALTER TABLE public.iim_bulletins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "iim references public read" ON public.iim_bulletins FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.iim_bulletins (source_url,number,year,issued_at,"references") VALUES
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/24_26.pdf',24,2026,'2026-11-25','[]'),
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/23_26.pdf',23,2026,'2026-11-11','[{"ref":"23.12/2026","title":"Rimini - Ostruzioni","zone":"Emilia-Romagna","page":9},{"ref":"23.13/2026","title":"Ravenna - Aree regolamentate - Toponimo","zone":"Emilia-Romagna","page":9},{"ref":"23.25/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":13},{"ref":"23.26/2026","title":"Ravenna - Piattaforme Marine","zone":"Emilia-Romagna","page":13},{"ref":"23.27/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":14},{"ref":"23.28/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":14},{"ref":"23.29/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":14},{"ref":"23.30/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":14},{"ref":"23.31/2026","title":"Ravenna - Piattaforme marine","zone":"Emilia-Romagna","page":15}]'),
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/22_26.pdf',22,2026,'2026-10-28','[{"ref":"22.16/2026","title":"Riccione - Legenda","zone":"Emilia-Romagna","page":9},{"ref":"22.17/2026","title":"Caorle - Caratteristica luminosa","zone":"Veneto","page":10},{"ref":"22.18/2026","title":"Venezia - Porto Marghera - Segnalamenti","zone":"Veneto","page":10},{"ref":"22.67/2026","title":"Riccione - Area di tutela biologica","zone":"Emilia-Romagna","page":28}]'),
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/21_26.pdf',21,2026,'2026-10-14','[{"ref":"21.15/2026","title":"Ravenna - Meda","zone":"Emilia-Romagna","page":10},{"ref":"21.37/2026","title":"Ravenna - Lavori in corso","zone":"Emilia-Romagna","page":17}]'),
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/20_26.pdf',20,2026,'2026-09-30','[{"ref":"20.20/2026","title":"Rimini - Fondali - Isobata","zone":"Emilia-Romagna","page":11},{"ref":"20.21/2026","title":"Ravenna - Ostruzione","zone":"Emilia-Romagna","page":11},{"ref":"20.22/2026","title":"Chioggia - Luce direzionale","zone":"Veneto","page":11}]'),
('https://www.marina.difesa.it/noi-siamo-la-marina/pilastro-logistico/scientifici/idrografico/Documents/idrografico/2026/fascicolo/19_26.pdf',19,2026,'2026-09-16','[]');
COMMENT ON TABLE public.iim_bulletins IS 'Bibliographic IIM references only; no operational text, coordinates, restrictions or inferred validity.';