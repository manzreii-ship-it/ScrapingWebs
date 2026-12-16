# IndoData Collector V3.3.2 — Multi-Publisher RSS

- Static GitHub Pages app; no backend or database.
- Searches Crossref, OpenAlex, and 26 configured public RSS feeds (ANTARA categories plus other Indonesian publishers).
- RSS retrieval uses up to six workers, an 8-second timeout for rss2json and a 6-second timeout for AllOrigins fallback.
- Successful feed responses are cached in the current browser tab session for five minutes, including across page refreshes, to reduce repeated requests.
- Keeps Excel export and deduplication.

RSS providers and public CORS gateways can still fail or rate-limit requests. The app reports failed feeds; it does not fabricate results. RSS is a recent-item feed, not a complete historical news archive.
