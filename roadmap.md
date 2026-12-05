# Roadmap

## Fatto
- [x] Pulsante Vento sotto Neverin nelle mappe porti e tratta, per attivare o nascondere le scie colorate ICON-2I.
- [x] Togliere la generazione della rotta alternativa: la scelta resta al capitano (Info Rotta mostra solo il tratto peggiore e i consigli orari).
- [x] Salvare le rotte pianificate (pulsante "Salva rotta" in Tratta + pagina "Le mie rotte" con riapertura).
- [x] Email quando il meteo di una tratta salvata peggiora: controllo orario, una email per tratta, massimo una ogni 12 ore.

- [x] Colorare le scie del vento secondo l'intensità con scala stile Windy.
- [x] Compattare tutti i pulsanti e le schede mantenendo le dimensioni dei caratteri.
- [x] Schede della navigazione inferiore richiudibili con X e abbassabili/rialzabili con un tocco, mantenendo i dati inseriti; verificate su cellulare e PC.
- [x] Agganciare waypoint dopo 0,5 secondi, trascinarli con le linee e ricalcolare meteo, tempi e dati al rilascio; verificato con dito su mobile e mouse su PC, conservazione tra schede inclusa.
- [x] Inserire un waypoint premendo un segmento per almeno 0,5 secondi: punti rinumerati, traccia conservata, tempi e meteo ricalcolati; verificato con dito su mobile e mouse su PC, anche dopo ricaricamento.

## Aperto
- [x] Schede IIM semplificate con significato, indicazione per lo skipper e fonte; estrazione di coordinate esplicite e punti blu distinti dagli avvisi operativi. 13 test superati, schede reali verificate su mobile/PC; pulsante/mappa/popup verificati con fixture non salvata.
- [ ] Completare e verificare la geolocalizzazione dei 18 riferimenti IIM esistenti: la fonte PDF interrompe le richieste (TLS EOF/connessione chiusa), quindi nessuna coordinata reale è stata aggiunta. L'importatore è predisposto a rileggerli una volta, massimo due fascicoli per esecuzione, quando la fonte torna accessibile e la versione viene pubblicata.
- [x] Collegati i sei fascicoli recenti IIM all'importatore gratuito esistente: 18 riferimenti bibliografici verificati visibili in Avvisi, filtrabili per zona, con link alla pagina ufficiale; non ordinanze locali né testo ripubblicato. Nessuna scadenza, coordinata o prescrizione dedotta. Aggiornamento delle nuove pubblicazioni dopo la pubblicazione dell'app; verifica mobile/PC e test.
- [ ] Integrare ordinanze Guardia Costiera Alto Adriatico nei controlli esistenti. Bloccato: l’endpoint get-poi restituisce HTTP 403 alle richieste server anche con sessione pubblica e token CSRF; occorre un accesso automatico autorizzato. Nessuna modifica agli importatori o alle schedule esistenti. Le coordinate del portale sono illustrative, non confini esatti; validità e prescrizioni richiedono il documento ufficiale.
- [x] Pulsante Radar meteo in Carta e Tratta: Radar-DPC SRI, ultime 2 ore a passi di 5 minuti, colori pioggia, play/pausa e chiusura; futuro non disponibile dalla fonte pubblica.
- [x] Ricerca dei 36 porti italiani della mappa: 11 listini dettagliati disponibili (10 aggiunti, inclusi 3 futuri), 25 senza listino attuale verificabile; niente prezzi inventati o di altri marina.
- [x] Tariffe ufficiali selezionate per lunghezza e larghezza della barca; fonti, validità e prezzi non disponibili espliciti. Verifica su mobile/PC e test.

- AIS anticollisione: web (aisstream, in attesa chiave) + bordo Signal K/NMEA via wss, CPA/TCPA — fatto
