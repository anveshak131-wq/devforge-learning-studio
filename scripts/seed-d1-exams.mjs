import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const isRemote = args.includes('--remote');
const isLocal = args.includes('--local') || !isRemote;
const trackFilterArg = args.find((a) => a.startsWith('--track='));
const trackFilter = trackFilterArg
  ? new Set(trackFilterArg.split('=')[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
  : null;

const BANKS_DIR = path.resolve('data-seeds/exam-banks');
const DB_NAME = 'devforge-exams';
const BATCH_SIZE = 40;

function sqlEscape(val) {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function runD1Command(sql) {
  const wranglerArgs = ['d1', 'execute', DB_NAME, isRemote ? '--remote' : '--local', '--command', sql];
  if (isRemote) wranglerArgs.push('--yes');
  execFileSync('wrangler', wranglerArgs, {
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 10 * 1024 * 1024,
  });
}

const files = fs.readdirSync(BANKS_DIR).filter((f) => f.endsWith('.json')).sort();
for (const file of files) {
  const trackId = file.replace(/\.json$/, '').toLowerCase();
  if (trackFilter && !trackFilter.has(trackId)) continue;

  const items = JSON.parse(fs.readFileSync(path.join(BANKS_DIR, file), 'utf8'));
  const domainCounters = new Map();

  // Preserve admin-customized rows (source = 'admin'); refresh all seed rows cleanly
  runD1Command(`DELETE FROM exam_questions WHERE track_id = ${sqlEscape(trackId)} AND source = 'seed';`);

  const rows = items.map((q) => {
    const domain = String(q.domain || 'Core Principles').trim();
    const seq = domainCounters.get(domain) ?? 0;
    domainCounters.set(domain, seq + 1);
    return `(${[
      sqlEscape(q.id),
      sqlEscape(trackId),
      sqlEscape(domain),
      seq,
      sqlEscape(q.type || 'conceptual'),
      sqlEscape(q.difficulty || 'medium'),
      sqlEscape(q.prompt),
      sqlEscape(q.codeSnippet ?? null),
      sqlEscape(q.codeLanguage ?? null),
      sqlEscape(JSON.stringify(q.options || [])),
      Number(q.correctOptionIndex ?? 0),
      sqlEscape(q.explanation || ''),
      sqlEscape(q.skillCategory ?? null),
      sqlEscape('seed'),
    ].join(', ')})`;
  });

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const slice = rows.slice(i, i + BATCH_SIZE);
    const sql = `INSERT OR IGNORE INTO exam_questions (id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category, source) VALUES ${slice.join(', ')};`;
    runD1Command(sql);
  }

  console.log(`Seeded ${trackId}: ${rows.length} questions -> ${isRemote ? 'REMOTE' : 'LOCAL'} D1`);
}
