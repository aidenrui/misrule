// Copies the results files into the page, so every number has one source.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
writeFileSync(new URL('../web/results.js', import.meta.url), `// Made by eval/publish.js. Don't edit.\nexport const RESULTS = ${JSON.stringify({ main: read('./results.json'), heldout: read('./heldout.json'), classes: read('./class.json') }, null, 2)};\n`);
