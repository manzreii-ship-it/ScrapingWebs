# IndoData Collector V3.3.0 — Excel + ANTARA RSS

Static GitHub Pages app. No backend, database, or permanent result storage.

## Features
- Search Crossref and OpenAlex public scholarly metadata APIs.
- Search 17 configured official ANTARA RSS category feeds (latest, economy, metro, world, technology, law, politics, humanities, environment, and top news) and expand Indonesian/English news keywords using topic synonyms and entity aliases (including Russia/Rusia, Ukraine/Ukraina, Israel/Palestine, United States, China, Iran, Yemen, and Indonesia), then filter RSS titles/descriptions with relevance ranking.
- Deduplicate results in browser memory.
- Export current search results to `.xlsx` (SheetJS CDN); CSV fallback if the spreadsheet library cannot load.
- Stop prevents further result insertion; in-flight network calls may still finish.

## Version verification
- The page loads `assets/app.js?v=3.2.0` and `assets/style.css?v=3.2.0` to invalidate stale browser caches.
- The in-page ANTARA diagnostic includes `V3.3.0` and reports the configured feed count (17). If the version marker is absent, the browser is not running this build.

## Deploy
Upload the contents of this folder to the repository root. Keep `index.html` at root, then GitHub repository Settings → Pages → Deploy from a branch → `main` → `/(root)`.

## Important limitations
- ANTARA RSS uses its official feed `https://www.antaranews.com/rss/terkini.xml` through public RSS/CORS gateways (rss2json with AllOrigins fallback) because a static browser app cannot assume cross-origin RSS access. The gateways are third-party and may rate-limit or fail. If it fails, the news source shows an error; no results are fabricated.
- News keyword filtering is applied across the latest items exposed by multiple category RSS feeds, not a full historical news archive. The app now reports how many feed items were received, how many matched, and how many feeds failed. A keyword may still return zero matches if no related story exists in the current feed windows; automatic synonym expansion cannot create missing archive items.
- Excel export requires internet access to load SheetJS from jsDelivr. If unavailable, the app downloads CSV instead.
- Results exist only in page memory and are not stored permanently.

## V3.3.0 news matching
- Added bidirectional Indonesian/English topic expansion for conflict, flood, economy, education, politics, disaster, health, technology, environment, crime, and transport terms.
- ANTARA matches are ranked using exact query terms, title matches, and expanded related terms.


V3.3.0 adds entity/topic alias expansion and safer word-variant matching. The HTML also uses a new versioned script URL (`assets/app.js?v=3.2.1`) to reduce stale browser-cache issues.


## V3.3.0 multi-publisher RSS
- Keeps RSS-only news collection and all existing scholarly sources.
- Adds public RSS feeds from Kompas, Detik, Tempo, CNN Indonesia, Republika, CNBC Indonesia, Kumparan, and CNA Indonesia alongside ANTARA's category feeds.
- Uses a four-worker feed queue to reduce simultaneous requests to public RSS/CORS gateways.
- Per-feed errors remain visible in the browser console and aggregate diagnostics; feeds that are unavailable are not counted as successful.
- RSS only exposes each publisher's recent feed window, not a complete historical archive.
