# Importing Central Acts

Nyaya currently publishes the full numbered sections of BNS, BNSS, and BSA. The importer in `scripts/import-central-acts.mjs` stages catalogue records for other Central Acts. Catalogue records are not counted as searchable provisions until their text and section boundaries are imported and checked.

India Code's [API Setu guide](https://indiacode.gov.in/assets/IndiaCode_API_User_Guide.pdf) requires an approved subscription, Client ID, and API Key. Keep credentials in local environment variables; do not put them in this repository or in `index.html`.

In PowerShell, with approved API Setu credentials already available:

```powershell
$env:APISETU_CLIENT_ID = '<your-client-id>'
$env:APISETU_API_KEY = '<your-api-key>'
node scripts/import-central-acts.mjs
```

The script pages through India Code search results, keeps records marked `CENTRAL`, and writes `data/central-acts-catalog.json`. It stops without writing if the response shape or jurisdiction metadata cannot be checked. The output includes the import time, source, and record counts for review.

After catalogue import, each Act still needs its official document, provision extraction, section count check, commencement details, source edition, and PDF page map before it appears in Nyaya search. The existing library's source record is dated 30 December 2026 and does not refresh automatically.

The homepage loads the compact `law-data.js` file. After changing the checked `law-library.js` or `central-law-library.js` sources, rebuild it with `node scripts/build-law-data.mjs` before publishing. The builder checks the current 1,059-section coverage and stops if a section is missing.
