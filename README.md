# IndoData Collector V3.6.0 — Relevance Filter Fix

- Static GitHub Pages app; no backend or database.
- Searches Crossref, OpenAlex, and configured public RSS feeds.
- Crossref and OpenAlex results are now filtered against the entered keyword (including selected direct Indonesian-English equivalents) before display.
- Crossref/OpenAlex request up to five times the display limit (maximum 100) to allow relevant matches to be found after filtering.
- Per-source diagnostics report received, relevant, and displayed metadata counts.
- RSS keeps strict headline-only matching to avoid unrelated stories; public RSS/CORS gateway failures remain visible.
- Successful RSS feed responses are cached in the current browser tab session for 15 minutes.
- Keeps Excel export and deduplication.

RSS feeds expose only recent publisher-selected items, not complete historical archives. Public gateways can fail or rate-limit; no news items are fabricated.
