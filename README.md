# Nyaya

Nyaya is a static, browser based search library for three Indian criminal law Acts: the Bharatiya Nyaya Sanhita, 2023 (BNS), the Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS), and the Bharatiya Sakshya Adhiniyam, 2023 (BSA). It helps readers find a numbered provision by topic, Act, or section and follow a link to the official India Code source.

## What the library includes

| Act | Subject | Numbered sections |
| --- | --- | ---: |
| BNS | Offences | 358 |
| BNSS | Criminal procedure | 531 |
| BSA | Evidence | 170 |

The current library contains 1,059 numbered sections in total. Search supports everyday wording, topic suggestions, Act filters, and direct section lookup. Results explain the match and show readable provision text, a copyable citation, and a source link with a PDF page reference when available. Spelling recovery and short clarification prompts help with some ambiguous searches. The interface works on desktop and mobile screens without a framework or build step for the website.

## Run locally

Open `index.html` in a modern browser. The site loads its checked law data from local JavaScript files and does not require an application server or API credentials for ordinary use. `ideas.html` contains earlier interface concepts.

## Sources and currency

The searchable text is a **snapshot**, not a live feed. The site records the India Code PDF editions as 6 October 2025 and its source check as 30 December 2026. Source records and coverage details appear on the site. Follow the official India Code links and check later amendments and commencement notifications before relying on any provision. In particular, BNS section 106(2) was excluded from the 1 July 2024 commencement notification; its current status needs a fresh check.

Nyaya is for research and learning. It does not provide legal advice.

## Repository layout

- `index.html` and `app.js` — responsive interface, results, and interactions.
- `search-engine.js`, `common-topics.js`, `search-recovery.js`, and `suggestions.js` — search ranking, topic hints, corrections, and suggestions.
- `performance.js` and `PERFORMANCE.md` — local browser diagnostics and a measured performance report.
- `law-library.js` and `central-law-library.js` — checked source records used by the data builder.
- `law-data.js` — compact generated dataset loaded by the site.
- `law-pages.js` — source PDF page mapping used for deep links.
- `scripts/build-law-data.mjs` — validates coverage and rebuilds `law-data.js`.
- `scripts/import-central-acts.mjs` — stages Central Act catalogue metadata using approved API Setu credentials; it does not publish those Acts as searchable provisions.
- `IMPORTING.md` — import workflow and validation requirements.

## Maintaining the data

After updating the checked source files, run:

```sh
node scripts/build-law-data.mjs
```

The builder requires all 1,059 current provisions and stops if a section is missing. Review the generated data and source metadata before committing it. See [IMPORTING.md](IMPORTING.md) for the separate Central Act catalogue import process and its credential requirements. Keep API credentials in local environment variables.

## Contributions

Corrections should identify the Act, section, official source URL, edition or notification date, and the exact change needed. Changes to legal text should be checked against the official source before the generated dataset is rebuilt.
