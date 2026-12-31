# Production search and performance report

## Code changes

The search interface now supports everyday wording, section references, common legal topics, and suggestions while a user types. Results show why a provision matched and highlight relevant title or excerpt words. A spelling correction can be reversed, and ambiguous requests such as "harassment" ask a short clarifying question. Topic notes identify when another Act may matter; they do not decide whether an offence occurred.

The page loads the law data and search modules through ordered deferred scripts. `app.js` handles rendering and interaction, `search-engine.js` ranks and retrieves provisions, `common-topics.js` supplies curated topic hints, `search-recovery.js` handles corrections and clarification, and `suggestions.js` handles the search list. The legal dataset remains the same 1,059-section snapshot.

## Browser measurements

Checked 30 December 2026 against https://nyaya-preview.vercel.app in the in-app Chromium browser. These are individual unthrottled lab samples with cached law resources, not field data or a Lighthouse score.

| Measurement | Baseline | Final |
| --- | ---: | ---: |
| BNS theft search JavaScript | 18.5 ms | 1.4 ms |
| First result render JavaScript | 19.5 ms | 1.8 ms |
| Next page render JavaScript | — | 2.1 ms |
| DOM ready | 1,106 ms | 945 ms |
| First contentful paint | 1,760 ms | 2,208 ms |

Search text is normalized as needed and cached for later searches. Result scrolling is scheduled in the next animation frame, so render JavaScript timings exclude scrolling and subsequent painting. The final sampled load and search recorded no tasks over 50 ms. Paint timing varied and did not demonstrate improvement; cold-cache and throttled phone measurements remain unverified. These measurements were taken on the preview deployment and do not establish the performance of a later production deployment.

`performance.js` stores local diagnostics in the document's `data-performance` attribute. Search and render histories retain the latest 20 samples. It sends no analytics and records no query strings.

## Verification of the current files

Node syntax checks passed for the JavaScript and `.mjs` files. A local search check loaded the checked dataset and search modules together, confirmed 1,059 provisions, and checked section lookup (`BNS 303`), everyday wording (`my phone was stolen`), spelling correction (`thieft`), clarification (`harassment`), bail, police complaint, and hit-and-run results. This does not replace a browser accessibility or legal source review.
