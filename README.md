# IndoData Collector V3.1.1 — Excel + ANTARA RSS

Static GitHub Pages app. No backend, database, or permanent result storage.

## Features
- Search Crossref and OpenAlex public scholarly metadata APIs.
- Search 17 configured official ANTARA RSS category feeds (latest, economy, metro, world, technology, law, politics, humanities, environment, and top news) and filter feed items by keyword using tolerant token matching.
- Deduplicate results in browser memory.
- Export current search results to `.xlsx` (SheetJS CDN); CSV fallback if the spreadsheet library cannot load.
- Stop prevents further result insertion; in-flight network calls may still finish.

## Version verification
- The page loads `assets/app.js?v=3.1.1` and `assets/style.css?v=3.1.1` to invalidate stale browser caches.
- The in-page ANTARA diagnostic includes `V3.1.1` and reports the configured feed count (17). If the version marker is absent, the browser is not running this build.

## Deploy
Upload the contents of this folder to the repository root. Keep `index.html` at root, then GitHub repository Settings → Pages → Deploy from a branch → `main` → `/(root)`.

## Important limitations
- ANTARA RSS uses its official feed `https://www.antaranews.com/rss/terkini.xml` through public RSS/CORS gateways (rss2json with AllOrigins fallback) because a static browser app cannot assume cross-origin RSS access. The gateways are third-party and may rate-limit or fail. If it fails, the news source shows an error; no results are fabricated.
- News keyword filtering is applied across the latest items exposed by multiple category RSS feeds, not a full historical news archive. The app now reports how many feed items were received, how many matched, and how many feeds failed. A keyword may still return zero matches if absent from current feed windows.
- Excel export requires internet access to load SheetJS from jsDelivr. If unavailable, the app downloads CSV instead.
- Results exist only in page memory and are not stored permanently.
