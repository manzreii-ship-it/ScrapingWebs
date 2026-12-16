IndoData Collector V4.1.5

Universal local semantic RSS search update, based on V4.1.4.

- Preserves the existing GitHub Pages/browser-only architecture and current UI.
- Preserves all 71 configured RSS feed entries.
- Adds broader local topic families, conservative bilingual morphology, query composition, and contextual ambiguity handling for Java, Apple, Mercury, MLG and Hacker.
- Relevance ranking uses title, description, category and semantic-context signals with a minimum threshold.
- Keeps RSS fetching concurrent (up to 12 workers), individually abortable, incrementally rendered, and independently error-handled.
- Tightens fuzzy title deduplication so distinct reports are less likely to be merged.
- Crossref/OpenAlex, Excel export and STOP remain in the existing application.

Limitations: without an external language model or semantic API, truly unseen concepts cannot be understood reliably from arbitrary text. The local engine combines known topic relationships, query composition, bilingual normalization and conservative matching; it does not fabricate results. RSS availability and historical coverage depend on publishers and public gateways.
