# IndoData Collector V4.1.3

Static GitHub Pages application. No server, API key, or database is required by this front-end.

## V4.0.0 — RSS audit and category quota fix
- News RSS has its own selected target (10/20/50); Crossref/OpenAlex no longer consume or reduce the news quota. Scholarly records have a separate display cap of the selected target.
- Expanded configured RSS coverage from 58 to 71 unique feed URLs, including regional Tribunnews, ANTARA regional feeds, BBC Indonesia and VIVA. Feed endpoints are candidates until live checks are made by the deployed browser; inaccessible feeds are reported as failed, not silently marked active.
- RSS query aliases added for Conflict, MBG and Papua. Conflict matching no longer accepts generic land/social conflicts as equivalent to armed/geopolitical conflict. Matching checks both title and RSS description.
- RSS deduplication now considers normalized DOI/GUID/URL, strips common tracking parameters, and rejects highly similar headlines across different publisher URLs.
- Dashboard reports feeds checked, feeds successful, feeds failed, relevant unique news and duplicates. Expand “LAPORAN RSS PER FEED” below results to inspect every checked feed and its result.
- Bounded RSS concurrency retained (10 workers), as are gateway fallback, timeout, session cache, manual search, STOP, Excel export, Crossref and OpenAlex.

## Category behavior and current scope
The chosen target applies independently to RSS news and scholarly records. The current project has no separate journal-catalog API or journal discovery workflow: Crossref and OpenAlex return scholarly works/articles, sometimes with journal-title metadata. This build does not mislabel those records as a separately searched journal catalog.

## Validation status
- JavaScript syntax check: passed.
- Query relevance smoke tests: 6/6 passed (Conflict, Papua, MBG, including unrelated examples).
- Feed inventory: 71 unique URLs configured.
- Live HTTP validation of all feeds: not performed in the build environment because outbound DNS/network access was unavailable. Therefore no feed is pre-certified as successful. The deployed app performs the actual feed-by-feed checks and displays success/failure and item counts.

## Important limits
RSS contains only the publisher's currently exposed feed window, not a historical archive. A target of 50 is a maximum target, not a guarantee: fewer than 50 relevant unique headlines may be available for a query. Browser CORS gateways, publisher changes, rate limits and network availability affect feed success.

## Publish
Upload the contents of this ZIP to the root of the GitHub Pages repository, replacing the old files while preserving the `assets` directory. Wait for Pages deployment, then reload the site. Asset query strings use `4.0.0` to avoid stale browser cache.


## V4.1.3 — Live RSS and semantic search
- RSS uses a bounded 12-feed worker pool and progressively renders matching news as feeds finish.
- All configured feeds continue to be checked unless STOP is pressed; the selected news target limits final output rather than prematurely ending feed discovery.
- Semantic matching includes Conflict, Papua, KKB/OPM, Murder, Education, School, Technology, Economy and Politics families.
- Existing 71-feed inventory, UI, Excel export, STOP, browser-only storage, Crossref/OpenAlex and GitHub Pages deployment are preserved.
- JavaScript syntax and 13 relevance smoke tests passed. Live RSS endpoint checks were not available during this build.
