#!/usr/bin/env node
// Offline, read-only checks for the Markdown pack format documented in START.md.
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

const root = process.argv[2];
if (!root || process.argv.length !== 3) {
  console.error('Usage: node scripts/lint-pack.mjs <pack-directory>');
  process.exit(2);
}

const today = new Date().toISOString().slice(0, 10);
const register = 'raw/README.md';
const decisions = 'wiki/decisions-and-gaps.md';
const checkpoint = 'checkpoint.json';
const files = new Set();
const docs = new Map();
const sources = new Set();
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0, 10) === s;
const placeholder = /\[(?:fill(?: or excluded)?|pending|unknown|business name(?: or website)?|TBD|TODO)\]|\{\{[^}]+\}\}|<[^>]*(?:placeholder|your business)[^>]*>|\b(?:TODO|TBD)\b/i;

function error(file, message) {
  console.error(file + ': ' + message);
  process.exitCode = 1;
}

function collect(dir = '') {
  for (const entry of readdirSync(join(root, dir), {withFileTypes:true})) {
    if (entry.name === '.git') continue;
    const file = posix.join(dir, entry.name);
    if (entry.isSymbolicLink()) {
      error(file, 'symlink outside trust boundary');
      continue;
    }
    if (entry.isDirectory()) collect(file);
    else if (entry.isFile()) {
      files.add(file);
      if (/\.(md|markdown|json|txt|ya?ml)$/i.test(file)) {
        const body = readFileSync(join(root,file), 'utf8');
        const lines = body.split(/\r?\n/);
        lines.forEach((line,i) => {
          if (placeholder.test(line)) error(file + ':' + (i+1), 'leftover placeholder');
        });
        if (/\.(md|markdown)$/i.test(file)) docs.set(file,lines);
      }
    }
  }
}

function checkLink(file, where, raw) {
  if (/^(?:https?:|mailto:|tel:)/i.test(raw)) return;
  let path, anchor;
  try {
    const [url, fragment] = raw.split('#');
    path = decodeURIComponent(url.split('?')[0]).replaceAll('\\','/');
    anchor = decodeURIComponent(fragment || '');
  } catch {
    return error(where,'broken link encoding');
  }
  const target = path ? posix.join(posix.dirname(file),path) : file;
  if (/^(?:\/|[a-z][a-z0-9+.-]*:)/i.test(path) || /^\.\.(?:\/|$)/.test(target))
    return error(where,'link outside pack');
  if (!files.has(target)) return error(where,'broken link');
  if (anchor && docs.has(target)) {
    const headings = docs.get(target).filter(line => /^#{1,6}\s/.test(line)).map(line =>
      line.replace(/^#+\s+/, '').trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'));
    if (!headings.includes(anchor)) error(where,'broken link to heading');
  }
}

// Pipe tables in the starter have one physical line per row.
const cells = line => line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(x => x.trim());
const rule = line => line.includes('|') && cells(line).every(s => /^:?-{3,}:?$/.test(s));
function table(file, columns, visit) {
  const lines = docs.get(file) || [];
  const start = lines.findIndex((line,i) => line.includes('|') && rule(lines[i+1] || ''));
  const header = cells(lines[start] || '').map(x => x.toLowerCase());
  const indexes = columns.map(column => header.indexOf(column));
  if (indexes.includes(-1)) return error(file, 'missing table column for ' + columns.join(', '));
  for (let i = start+2; lines[i]?.includes('|'); i++) {
    const row = cells(lines[i]);
    const where = file + ':' + (i+1);
    if (row.length !== header.length) error(where,'incorrect table width');
    visit(where,...indexes.map(j => row[j] || ''));
  }
}

function checkEvidence() {
  table(register,['source id','authorized pointer'],(where,id,pointer) => {
    if (!/^[A-Za-z][\w.-]*$/.test(id) || sources.has(id) || !pointer || /^(unknown|pending|excluded)$/i.test(pointer))
      return error(where,'invalid or duplicate source ID or missing pointer');
    sources.add(id);
  });
  if (!sources.size) error(register,'empty source register');
  table(decisions,['status','source ids / date','review date'], (where,status,refs,date) => {
    const question = /^(unknown|pending)$/i.test(status);
    const ids = /^(unknown|pending)$/i.test(refs) ? [] : refs.match(/[A-Za-z][\w.-]*/g) || [];
    if (!question && !ids.length) error(where,'missing source ID');
    if (ids.some(id => !sources.has(id))) error(where,'unknown source ID');
    if (/^(closed|superseded)$/i.test(status) && !date) return;
    if (!validDate(date)) error(where,'invalid or missing review date');
    else if (date < today && !/^(closed|superseded)$/i.test(status)) error(where,'overdue review date');
  });
}

function checkMarkdown(file, lines) {
  const owning = file.startsWith('wiki/') &&
    !['wiki/index.md','wiki/log.md',decisions].includes(file);
  let fence;
  const definitions = new Set(lines.flatMap(line => line.match(/^\s*\[([^\]]+)\]:/)?.slice(1) || []));
  lines.forEach((raw,i) => {
    const where = file + ':' + (i+1);
    const marker = raw.trim().match(/^(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker.startsWith(fence)) fence = undefined;
      return;
    }
    if (fence) return;
    const line = raw.replace(/`[^`]*`/g,'').trim();
    if (!line || /^<!--.*-->$/.test(line)) return;
    for (const match of line.matchAll(/\]\(\s*(?:<([^>]+)>|((?:[^\s()]|\([^()]*\))+))(?:\s+["'][^"']*["'])?\s*\)/g))
      checkLink(file,where,match[1] || match[2]);
    const definition = line.match(/^\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/);
    if (definition) return checkLink(file,where,definition[1] || definition[2]);
    for (const [,label,id] of line.matchAll(/\[([^\]]+)\]\[([^\]]*)\]/g))
      if (!definitions.has(id || label)) error(where,'broken link reference');
    if (!owning || /^#{1,6}\s|^---+$/.test(line) || rule(line) ||
        (line.includes('|') && rule(lines[i+1] || ''))) return;
    if (file === 'wiki/current-brief.md' && (/\]\(|\]\[/.test(line) || /^- Last checked: \d{4}-\d\d-\d\d$/.test(line))) return;
    if (/^(?:[-*] )?(?:[^:]+:\s*)?(?:unknown|pending|excluded)\.?$/i.test(line)) return;
    const ids = [...line.matchAll(/(?<!!)\[([A-Za-z][\w.-]*)\](?![\[(])/g)].map(m => m[1]);
    if (!ids.length) error(where,'material claim needs a source ID');
    else if (ids.some(id => !sources.has(id))) error(where,'unknown source ID');
  });
}

function checkCheckpoint() {
  if (!files.has(checkpoint)) return error(checkpoint,'missing checkpoint');
  let state;
  try { state = JSON.parse(readFileSync(join(root,checkpoint),'utf8')); }
  catch { return error(checkpoint,'invalid checkpoint JSON'); }
  if (!object(state) || !object(state.cursors)) return error(checkpoint,'missing source cursors');
  if (!Object.keys(state.cursors).length) error(checkpoint,'empty source cursors');
  for (const key of ['completedStages','blockers'])
    if (!Array.isArray(state[key])) error(checkpoint,'missing list ' + key);
  for (const key of ['repositoryApproval','intakeApproval'])
    if (!Object.hasOwn(state,key)) error(checkpoint,'missing approval field ' + key);
  for (const field of ['business','workspace','revision','stage','writer','nextAction'])
    if (!text(state[field])) error(checkpoint,'missing ' + field);
  const approval = state.signOff;
  if (!['pending','approved','declined'].includes(approval?.status) ||
      (approval.status === 'approved' && !(text(approval.owner) && validDate(approval.date)
        && text(approval.revision) && text(approval.evidence))))
    error(checkpoint,'invalid owner sign-off or missing receipt');
  for (const id of sources)
    if (!Object.hasOwn(state.cursors,id)) error(checkpoint,'missing cursor for registered source');
  for (const [id,c] of Object.entries(state.cursors)) {
    if (!object(c) || !['complete','partial','failed','unavailable','excluded','pending'].includes(c.coverage)
        || ['lastSuccessfulCursor','attemptedCutoff','pending','verifiedRevision'].some(k => c[k] !== null && !text(c[k]))) {
      error(checkpoint,'invalid cursor fields');
      continue;
    }
    if (['partial','complete','failed'].includes(c.coverage) && !text(c.attemptedCutoff))
      error(checkpoint,'missing attempted cursor cutoff');
    if (c.coverage === 'complete' && (!sources.has(id) || !text(c.lastSuccessfulCursor)))
      error(checkpoint,'complete cursor needs registered evidence and position');
    if (c.coverage === 'complete' && c.pending !== null) error(checkpoint,'complete cursor still has pending work');
    if (c.coverage !== 'complete' && !text(c.pending)) error(checkpoint,'held cursor needs pending reason');
    if (text(c.lastSuccessfulCursor) !== text(c.verifiedRevision))
      error(checkpoint,'cursor and verified revision must be recorded together');
  }
}

try {
  if (!lstatSync(root).isDirectory()) throw new Error();
  collect();
  for (const file of ['wiki/index.md','wiki/current-brief.md','wiki/log.md'])
    if (!docs.has(file)) error(file,'missing page');
  checkEvidence();
  checkCheckpoint();
  for (const [file,lines] of docs) checkMarkdown(file,lines);
  if (!process.exitCode) console.log('Pack passed offline checks.');
} catch {
  error('Pack','cannot read directory or files');
}
