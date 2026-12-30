#!/usr/bin/env node
/* Import official Central Act catalogue metadata from India Code via API Setu.
   This stages Act records only. A provision is published only after its text is imported and checked. */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const clientId = process.env.APISETU_CLIENT_ID;
const apiKey = process.env.APISETU_API_KEY;
const base = process.env.APISETU_BASE_URL || 'https://apisetu.gov.in/molj/indiacode/srv/server/api';
const output = resolve(process.cwd(), process.env.NYAYA_CATALOG_OUTPUT || 'data/central-acts-catalog.json');
const pageSize = 100;

if (!clientId || !apiKey) {
  console.error('Set APISETU_CLIENT_ID and APISETU_API_KEY in your environment before importing.');
  process.exit(1);
}

function values(metadata, key) {
  return (metadata?.[key] || []).map(entry => entry?.value).filter(Boolean);
}

function first(metadata, keys) {
  for (const key of keys) {
    const value = values(metadata, key)[0];
    if (value) return value;
  }
  return '';
}

async function getPage(page) {
  const url = new URL(base.replace(/\/$/, '') + '/discover/search/objects');
  url.searchParams.set('page', String(page));
  url.searchParams.set('size', String(pageSize));
  url.searchParams.set('f.identifier_collection', 'ACT,equals');
  const response = await fetch(url, {
    headers: {
      accept: 'application/json',
      'X-APISETU-CLIENTID': clientId,
      'X-APISETU-APIKEY': apiKey,
    },
  });
  if (!response.ok) throw new Error(`India Code API returned ${response.status} on page ${page}`);
  return response.json();
}

function extractRows(payload) {
  const hits = payload?._embedded?.searchResult?._embedded?.objects;
  if (!Array.isArray(hits)) throw new Error('Unexpected search response: objects array is missing');
  return hits.map(hit => hit?._embedded?.indexableObject || hit?.indexableObject || hit).filter(Boolean);
}

const records = new Map();
let expectedTotal = null;
for (let page = 0; ; page += 1) {
  const payload = await getPage(page);
  const rows = extractRows(payload);
  const pageInfo = payload?._embedded?.searchResult?.page || payload?.page;
  if (Number.isInteger(pageInfo?.totalElements)) expectedTotal = pageInfo.totalElements;
  if (!rows.length) break;
  for (const row of rows) {
    const metadata = row.metadata || {};
    const uuid = row.uuid || row.id;
    if (!uuid) continue;
    records.set(uuid, {
      uuid,
      title: first(metadata, ['dc.title', 'dc.title.en_US']) || row.name || '',
      actNumber: first(metadata, ['dc.identifier.actno', 'dc.identifier.actnumber']),
      year: first(metadata, ['dc.date.issued', 'dc.identifier.year']),
      jurisdiction: first(metadata, ['dc.identifier.jurisdiction', 'dc.coverage.jurisdiction']),
      collection: first(metadata, ['dc.identifier.collection']),
      sourceUrl: `https://indiacode.gov.in/items/${uuid}`,
      metadata,
    });
  }
  console.log(`Read page ${page + 1}: ${records.size} distinct records`);
  if (pageInfo?.totalPages != null && page + 1 >= pageInfo.totalPages) break;
  if (expectedTotal != null && records.size >= expectedTotal) break;
  if (rows.length < pageSize && pageInfo?.totalPages == null) break;
}

if (!records.size) throw new Error('No Act records returned; no catalogue was written');
const all = [...records.values()];
const central = all.filter(record => /CENTRAL/i.test(record.jurisdiction));
if (!central.length) throw new Error('No records identified as CENTRAL. Inspect the API metadata mapping before publishing.');
const result = {
  source: 'India Code via API Setu',
  importedAt: new Date().toISOString(),
  searchedRecords: all.length,
  expectedSearchRecords: expectedTotal,
  centralActRecords: central.length,
  status: 'catalogue only; provision text not imported',
  acts: central.sort((a, b) => a.title.localeCompare(b.title)),
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log(`Wrote ${central.length} Central Act catalogue records to ${output}`);
