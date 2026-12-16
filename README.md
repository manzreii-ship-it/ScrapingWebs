# IndoData Collector V2 — Excel + ANTARA RSS

Static GitHub Pages app. No backend, database, or permanent result storage.

## Features
- Search Crossref and OpenAlex public scholarly metadata APIs.
- Search latest ANTARA News RSS feed and filter feed items by keyword.
- Deduplicate results in browser memory.
- Export current search results to `.xlsx` (SheetJS CDN); CSV fallback if the spreadsheet library cannot load.
- Stop prevents further result insertion; in-flight network calls may still finish.

## Deploy
Upload the contents of this folder to the repository root. Keep `index.html` at root, then GitHub repository Settings → Pages → Deploy from a branch → `main` → `/(root)`.

## Important limitations
- ANTARA RSS uses its official feed `https://www.antaranews.com/rss/terkini.xml` through the public rss2json conversion endpoint because a static browser app cannot assume cross-origin RSS access. The converter is third-party and may rate-limit or fail. If it fails, the news source shows an error; no results are fabricated.
- News keyword filtering is applied to the latest items exposed by the RSS feed, not a full historical news archive. A keyword may return zero matches if absent from the current feed window.
- Excel export requires internet access to load SheetJS from jsDelivr. If unavailable, the app downloads CSV instead.
- Results exist only in page memory and are not stored permanently.
