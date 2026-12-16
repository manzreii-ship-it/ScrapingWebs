# IndoData Collector V3.7.0

Static GitHub Pages application. No server, API key, or database is required by this front-end.

## V3.7.0 changes
- The selected result limit is a **global cap** across news and scholarly records, not a per-provider cap.
- News and scholarly results render in separate sections.
- Crossref/OpenAlex records are checked against the query before selection.
- RSS relevance checks the headline and feed description/summary; unrelated headlines are not accepted solely because a publisher/category matches.
- RSS feeds are fetched with a bounded worker pool, per-gateway timeouts, a fallback gateway, and a five-minute browser session cache.
- Duplicate records are removed using DOI or normalized URL/title keys.
- Starting a new search invalidates the previous run; Stop aborts in-flight requests.
- Excel export includes a category column.

## Publish
Upload the contents of this ZIP to the root of the GitHub Pages repository, replacing the old files while preserving the `assets` directory. Wait for Pages deployment, then reload the site. The HTML asset query strings have been bumped to `3.7.0` to avoid stale browser cache.

## Important limits
This is a client-side application using public APIs, RSS publishers, and public CORS gateways. Feed availability, gateway rate limits, browser/network restrictions, API ranking, and publisher feed windows are outside the application's control. RSS is not a historical news archive. Therefore no honest audit can promise zero bugs or guarantee a fixed number of matching news items for every query. Verify the deployed build with multiple search terms and devices.
