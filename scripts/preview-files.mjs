import { readFileSync } from 'node:fs';
const files = ['index.html', 'law-data.js', 'law-pages.js', 'performance.js', 'app.js', 'search-engine.js', 'suggestions.js', 'common-topics.js', 'search-recovery.js'];
if (process.argv[2] === 'sizes') console.log(JSON.stringify(files.map(file => [file, readFileSync(file, 'utf8').length])));
else console.log(JSON.stringify(readFileSync(process.argv[2], 'utf8').slice(Number(process.argv[3]), Number(process.argv[4]))));
