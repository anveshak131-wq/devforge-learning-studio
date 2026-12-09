import fs from 'node:fs';
import path from 'node:path';

const BANKS_DIR = path.resolve('data-seeds/exam-banks');
const VALID_TYPES = new Set(['output_prediction', 'spot_the_bug', 'fill_in_blank', 'conceptual']);
const VALID_DIFFS = new Set(['easy', 'medium', 'hard']);

const files = fs.readdirSync(BANKS_DIR).filter((f) => f.endsWith('.json')).sort();
if (files.length === 0) {
  console.error('No JSON bank files found in', BANKS_DIR);
  process.exit(1);
}

const seenGlobalIds = new Set();
let grandTotal = 0;
let errors = 0;

for (const file of files) {
  const trackId = file.replace(/\.json$/, '');
  const fullPath = path.join(BANKS_DIR, file);
  const items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

  if (!Array.isArray(items) || items.length === 0) {
    console.error(`[${trackId}] Empty or non-array bank`);
    errors++;
    continue;
  }

  const seenFingerprints = new Set();
  const domainCounts = {};

  items.forEach((q, idx) => {
    const label = `[${trackId}#${idx} (${q?.id || 'no-id'})]`;
    if (!q.id || typeof q.id !== 'string') {
      console.error(label, 'Missing string id');
      errors++;
    } else if (seenGlobalIds.has(q.id)) {
      console.error(label, `Duplicate global id: ${q.id}`);
      errors++;
    } else {
      seenGlobalIds.add(q.id);
    }

    if (!VALID_TYPES.has(q.type)) {
      console.error(label, `Invalid type: ${q.type}`);
      errors++;
    }
    if (q.difficulty && !VALID_DIFFS.has(q.difficulty)) {
      console.error(label, `Invalid difficulty: ${q.difficulty}`);
      errors++;
    }
    if (!q.prompt || !String(q.prompt).trim()) {
      console.error(label, 'Empty prompt');
      errors++;
    }
    if (JSON.stringify(q).includes('\\u0000')) {
      console.error(label, 'Contains literal null byte (\\u0000)');
      errors++;
    }
    if (!q.explanation || !String(q.explanation).trim()) {
      console.error(label, 'Empty explanation');
      errors++;
    }
    if (!q.domain || !String(q.domain).trim()) {
      console.error(label, 'Missing domain');
      errors++;
    } else {
      domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      console.error(label, `Expected 4 options, got ${q.options?.length}`);
      errors++;
    } else {
      const cleaned = q.options.map((o) => String(o ?? '').trim());
      if (cleaned.some((o) => !o)) {
        console.error(label, 'Blank option found');
        errors++;
      }
      if (new Set(cleaned).size !== cleaned.length) {
        console.error(label, 'Duplicate options found:', cleaned);
        errors++;
      }
    }

    if (!Number.isInteger(q.correctOptionIndex) || q.correctOptionIndex < 0 || q.correctOptionIndex >= 4) {
      console.error(label, `Invalid correctOptionIndex: ${q.correctOptionIndex}`);
      errors++;
    }

    const fp = `${String(q.prompt || '').trim().toLowerCase()}||${String(q.codeSnippet || '').trim()}`;
    if (seenFingerprints.has(fp)) {
      console.error(label, 'Duplicate prompt+codeSnippet fingerprint:', q.prompt);
      errors++;
    }
    seenFingerprints.add(fp);
  });

  grandTotal += items.length;
  console.log(`✓ ${trackId.padEnd(15)} ${String(items.length).padStart(3)} questions | domains:`, JSON.stringify(domainCounts));
}

console.log(`Total questions validated: ${grandTotal}, errors: ${errors}`);
if (errors > 0) process.exit(1);
