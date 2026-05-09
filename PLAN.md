# Piano di sviluppo — "Letterboxduni"

App social di archiviazione e condivisione dei consumi (culturali, sensoriali, esperienziali) — un Letterboxd esteso a tutte le sfere del gusto.

---

## 1. Visione e value proposition

**Tesi di prodotto.** Le persone consumano molto più di quanto ricordino, e ciò che ricordano vorrebbero spesso poterlo mostrare. Esistono silos verticali per singola categoria (Letterboxd per film, Vivino per vino, Untappd per birra, Goodreads per libri, Last.fm per musica), ma nessuna piattaforma unifica la *biografia del gusto* di una persona attraverso categorie eterogenee.

**Doppio movente** (da tradurre in due loop di engagement distinti):

| Movente | Bisogno | Feature primarie | KPI |
|---|---|---|---|
| **Interno** — *centralizzare la memoria* | "Cosa ho mangiato l'estate scorsa a Lecce?" | Cattura veloce, ricerca, timeline personale, mappa, esportazione | Numero voci/utente/mese, retention 30/90gg |
| **Esterno** — *capitalizzare lo sfoggio* | "Voglio che si veda il mio gusto" | Profilo pubblico curato, liste tematiche, condivisione esterna, ranking | Voci pubbliche, follower, share esterni |

I due loop sono in tensione (la memoria è esaustiva e onesta, lo sfoggio è selettivo e idealizzato): l'app deve permettere a ogni voce di scegliere indipendentemente la propria visibilità.

---

## 2. Posizionamento competitivo

- **Letterboxd, Goodreads, Vivino, Untappd, Beli, Resy/Beli, Sonemic, Last.fm**: forti ma verticali. Il ponte tra categorie non esiste.
- **Instagram**: archivio implicito ma non strutturato (niente rating, niente entità canoniche, niente liste, niente ricerca).
- **Google Maps "Luoghi salvati"**: archivio ma non social, non recensorio, non multi-categoria culturale.

**Wedge.** Iniziare là dove la frizione di cattura è più alta e la gratificazione da sfoggio più immediata: **ristoranti** e **mostre/musei** come categorie pilota di onboarding (con altre 4–6 categorie disponibili dal day-1 ma meno enfatizzate).

---

## 3. Funzionalità core (MVP)

### 3.1 Cattura ("the log")
- Pulsante "+" globale → scelta categoria → ricerca/scan dell'item → form minimale (rating, una nota libera, foto opzionale, data, "con chi", visibilità).
- **3 tap fino al log salvato** è il vincolo di design.
- Cattura offline con sync.
- Scorciatoie: scan barcode (vino, libri, dischi), check-in via geolocalizzazione (ristoranti, musei), import da watch-history (film via TMDB/Trakt, musica via Spotify/Apple Music).

### 3.2 Catalogo (gli "Item")
- Pagina canonica per ogni item (es. *Trattoria Da Cesare, Roma*) con: foto, dati strutturati, rating aggregato, recensioni recenti, "amici che ci sono stati".
- Risoluzione duplicati e arricchimento da fonti esterne (vedi §4).

### 3.3 Profilo personale
- **Timeline cronologica** + **mappa** + **vista per categoria**.
- "Statistiche dell'anno" (Spotify Wrapped-style) come motore di virality annuale.
- Esportazione completa (CSV/JSON) — per fiducia e portabilità.

### 3.4 Social
- Follow asimmetrico (come Letterboxd / Twitter).
- Feed amici (chronological-first, non algoritmico nell'MVP).
- Like, commenti, ri-condivisione di una voce nella propria libreria ("anch'io").
- **Liste curate** ("I 12 cocktail bar di Milano da fare prima di morire"): l'unità di sfoggio per eccellenza, l'asset più condivisibile fuori dall'app.

### 3.5 Discovery
- Top mensile per città/categoria.
- "Persone con gusto simile al tuo" (similarità Jaccard sui rating ≥4 nel breve termine; embeddings dopo).
- Tag e ricerca full-text.

### Esplicitamente fuori dall'MVP
- Algoritmo di feed personalizzato.
- Messaggistica diretta.
- Prenotazioni / e-commerce.
- Versione desktop nativa (solo web companion read-only).
- AR, video lunghi, live.

---

## 4. Modello di dominio

Il problema centrale è la **polimorfia dell'item** (un film e una bottiglia di vino non condividono attributi) tenendo unificato il **comportamento sociale** (rating, review, follow, list).

### 4.1 Entità principali

```
User ── 1:N ── Entry ── N:1 ── Item
                │                │
                │                ├── ItemCategory (film, restaurant, exhibition, wine, concert, book, album, hotel, spa, …)
                │                └── attributes: JSONB (validato per categoria)
                │
                ├── rating (0.5–5, scala mezza-stella)
                ├── note (markdown)
                ├── media[] (foto/video)
                ├── visibility (private | followers | public)
                ├── consumed_at, location, companions[]
                └── tags[]

User ── N:M ── User           (Follow)
User ── 1:N ── List ── N:M ── Item  (con ordine, nota per item)
Entry ── 1:N ── Like, Comment
```

### 4.2 Strategia per la polimorfia

**Scelta**: tabella `items` unica con colonne core condivise + colonna `attributes JSONB` validata da uno **JSON Schema per categoria** (registry versionato lato backend).

Vantaggi:
- Una sola pipeline di feed/social.
- Aggiungere una categoria = aggiungere uno schema + una vista, non una migrazione.
- Postgres GIN indexing su JSONB + FTS sui campi canonici per ricerca veloce.

Compromesso: le query category-specific (es. "vini Nebbiolo 2016+ con voto ≥4") richiedono indici dedicati per categoria (B-tree su espressione JSONB) — accettabile.

### 4.3 Risoluzione e canonicalizzazione degli Item

Il fallimento numero uno di questo tipo di app è la **frammentazione degli item** ("Trattoria Da Mario" ≠ "trattoria da mario" ≠ "Da Mario"). Necessario fin dal day-1:

- **Pipeline di resolver per categoria**, ognuna mappata su una fonte autorevole:
  - Film/Serie → TMDB
  - Libri → OpenLibrary / Google Books
  - Musica → MusicBrainz / Spotify
  - Ristoranti/Bar/Musei/Hotel/Spa → Google Places + OpenStreetMap (fallback)
  - Vino → Vivino-style scraping + community submission moderata
  - Mostre/Concerti → Songkick, Eventbrite, scraping musei principali, submission utente
- **Coda di moderazione** per item creati dagli utenti (deduplica fuzzy con trigram + embedding del nome+location).
- **Merge tool** con audit log: gli item duplicati si fondono preservando entries.

### 4.4 Privacy della voce

Tre livelli per *entry* (non per profilo): `private | followers | public`. Le statistiche aggregate dell'item usano solo voci pubbliche o pseudonime. Default configurabile per categoria (es. spa di default `private`, ristoranti `public`).

---

## 5. Architettura tecnica

### 5.1 Topologia

```
┌──────────────────┐     ┌──────────────────┐
│  App mobile      │     │  Web companion   │
│  (React Native)  │     │  (Next.js, SSR)  │
└────────┬─────────┘     └────────┬─────────┘
         │                        │
         └──────────┬─────────────┘
                    │ HTTPS / GraphQL or tRPC
         ┌──────────▼──────────┐
         │   API Gateway       │
         │   (Node.js / Bun)   │
         └──────────┬──────────┘
                    │
   ┌────────────────┼────────────────┬───────────────┐
   ▼                ▼                ▼               ▼
┌─────────┐   ┌──────────┐    ┌───────────┐   ┌─────────────┐
│Postgres │   │ Redis    │    │ S3-like   │   │ Workers     │
│(+JSONB, │   │(cache,   │    │ (foto,    │   │ (resolver,  │
│ FTS,    │   │ feed,    │    │ video,    │   │ enrichment, │
│ PostGIS)│   │ rate-lim)│    │ exports)  │   │ moderation, │
└─────────┘   └──────────┘    └───────────┘   │ notifiche)  │
                                               └──────┬──────┘
                                                      │
                              ┌───────────────────────┼─────────────────┐
                              ▼                       ▼                 ▼
                       ┌────────────┐         ┌────────────┐    ┌────────────┐
                       │ TMDB,      │         │ Google     │    │ MusicBrainz│
                       │ OpenLibrary│         │ Places,    │    │ Spotify    │
                       │ (resolver) │         │ OSM        │    │            │
                       └────────────┘         └────────────┘    └────────────┘
```

### 5.2 Componenti chiave

- **API**: GraphQL (Apollo o Yoga) per la natura fortemente relazionale dei dati e la varietà dei client; o tRPC se restiamo monorepo TypeScript end-to-end. Decisione finale a inizio sprint 0.
- **DB**: PostgreSQL 16 con estensioni `pg_trgm` (fuzzy match), `pgvector` (similarità utente/item), `PostGIS` (mappa).
- **Search**: Postgres FTS sufficiente fino a ~1M item; passaggio a Meilisearch/Typesense alla soglia.
- **Storage media**: S3 (o Cloudflare R2 per uscire dall'AWS-tax) + CDN + pipeline di trascodifica immagini (resize, AVIF/WebP).
- **Auth**: passwordless email + OAuth (Apple/Google obbligatori per store policy).
- **Notifiche push**: APNs/FCM via Expo Push o native.
- **Feed**: fan-out on read inizialmente (feed assemblato a query time), passaggio a fan-out on write quando il top-1% di follower supera ~5k.
- **Background jobs**: BullMQ (Redis) o Inngest.
- **Osservabilità**: OpenTelemetry → Grafana Cloud o Honeycomb. Sentry per errori client.

### 5.3 Stack mobile

- **React Native + Expo** (managed workflow finché possibile): cross-platform vero, hot reload, OTA update per fix non nativi, ecosistema maturo per camera/maps/share-sheet.
- Alternativa scartata: Flutter (ottima ma minore reuse con web companion futuro).
- **Stato**: Zustand + React Query (cache server-state).
- **Offline-first**: WatermelonDB o un layer custom su SQLite + outbox queue per sync.

### 5.4 Web companion (post-MVP, ma scaffolding subito)

Next.js con rendering SSR delle pagine **profilo pubblico** e **lista pubblica** — sono gli artefatti SEO-rilevanti e i veicoli principali dello "sfoggio" virali al di fuori dell'app.

---

## 6. Roadmap

### Fase 0 — Foundations (settimane 1–3)
- Setup monorepo (pnpm + Turborepo): `apps/mobile`, `apps/web`, `apps/api`, `packages/shared`, `packages/schemas`.
- CI/CD (GitHub Actions, Expo EAS, Vercel/Render per API).
- Autenticazione, modello dati base, JSON Schema registry per categorie, seed di 8 categorie.
- 1 resolver completo (TMDB) come reference implementation.

### Fase 1 — MVP chiuso (settimane 4–10)
- Cattura, item page, profilo, follow, feed cronologico, like/commenti, liste, mappa, ricerca.
- 4 categorie funzionanti end-to-end: **ristoranti, mostre, film, libri**.
- Closed beta TestFlight/Play Internal con 50–200 invitati (early adopters dal mondo food/cultura).

### Fase 2 — MVP pubblico (settimane 11–16)
- Aggiunta vino, musica, concerti, hotel.
- Onboarding rifinito (import storico da Letterboxd/Goodreads/Spotify per popolare profilo dal minuto 0 — strategia critica per il cold start).
- Profilo pubblico web SSR + Open Graph cards ricche.
- Lancio soft in 1–2 città italiane.

### Fase 3 — Loop sociali avanzati (mesi 5–8)
- Feed personalizzato leggero, "persone con gusto simile", year-in-review, ranking di città.
- API parziale per integrazioni e bot di import.

### Fase 4 — Monetizzazione (mese 9+)
- Vedi §8.

---

## 7. Strategia di cold start

Il problema più probabile non è tecnico ma di **liquidità**: un'app social vuota è inutile.

- **Sequenziamento per città**: lanciare città per città (Milano, poi Roma, poi Bologna), garantendo densità minima locale prima di espandere.
- **Seed dei cataloghi**: pre-popolare gli item delle città target via Google Places + scraping mostre/eventi, in modo che chi si iscrive trovi *già* i posti dove va.
- **Import storico**: importatori da Letterboxd, Goodreads, Spotify, Vivino → il profilo non parte vuoto.
- **Power users curati**: ~50 critici / sommelier / curatori invitati con liste seed pubbliche.

---

## 8. Modello di business

Tre fonti di ricavo, in ordine di introduzione:

1. **Subscription Pro** (~3–5 €/mese): statistiche avanzate, esportazioni, profilo personalizzato, niente ad, liste illimitate, import multipli. Il modello Letterboxd funziona.
2. **B2B per i luoghi**: pagina business verificata con strumenti di engagement (rispondere a recensioni, eventi, offerte), sul modello Resy/TheFork ma senza prenotazione. Mai pay-to-rank.
3. **Affiliazione e commerce attentamente curati**: link a biglietti mostre/concerti, prenotazioni ristoranti via partner, e-commerce libri/vino. Solo se non distorce il discovery.

**Esplicitamente fuori**: pubblicità display in feed; vendita di dati; pay-to-rank.

---

## 9. Rischi principali e mitigazioni

| Rischio | Probabilità | Impatto | Mitigazione |
|---|---|---|---|
| Cold start (app vuota) | Alta | Critico | Lancio per città, seed catalogo, importatori |
| Frammentazione degli item | Alta | Alto | Resolver day-1, coda moderazione, fuzzy dedup |
| L'utente non logga abbastanza spesso | Media | Critico | 3-tap log, scorciatoie (barcode, check-in), promemoria geofencing, year-in-review |
| Costo dei resolver esterni (Google Places non è economico) | Media | Medio | Cache aggressiva, fallback OSM, batch enrichment notturno |
| Privacy & GDPR (dati di consumo sono sensibili) | Alta | Alto | Privacy-by-default, esportazione/cancellazione native, DPIA, pseudonimizzazione aggregati |
| Categorie troppe → dispersione UX | Media | Alto | Onboarding guidato, default categorie per profilo, "categorie attive" personalizzabili |
| Concorrenti verticali si estendono | Bassa-Media | Alto | Velocità, brand culturale, lock-in via storia archiviata e portabilità (paradossalmente: più è esportabile, più la gente si fida di archiviarla qui) |
| Moderazione contenuti (recensioni diffamatorie su business) | Alta | Medio-Alto | Policy chiare, ToS, flag/appeal flow, no recensioni di privati identificabili |

---

## 10. Metriche di successo

**North Star**: *voci pubblicate per utente attivo settimanale* (cattura il loop interno) × *percentuale di voci pubbliche* (cattura il loop esterno).

Secondarie:
- W4 retention ≥ 35% sui nuovi (benchmark social consumer)
- Tempo cattura mediano ≤ 25 secondi
- % utenti con ≥2 categorie attive a 30 giorni (validazione tesi multi-categoria)
- Item canonici / item totali ≥ 0.85 (qualità della deduplica)
- NPS ≥ 40 sui power user (>20 voci/mese)

---

## 11. Aperti (decisioni rimandate)

- Brand definitivo (lavoriamo con il working name "Letterboxduni").
- GraphQL vs tRPC: decidere sprint 0 in funzione del team finale.
- Scelta hosting (Vercel + Neon/Supabase vs Render + RDS vs Fly.io) — dipende da vincoli compliance/UE.
- Politica AI: usare LLM per generare riassunti di profilo / suggerimenti di liste è interessante, ma è una feature di Fase 3, non di MVP.
- Strategia internazionalizzazione: parte solo in italiano? Lanciamo bilingue IT/EN dal day-1 per non bloccare l'export?

Queste decisioni vanno chiuse prima della fine della Fase 0.
