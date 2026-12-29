#!/usr/bin/env node
// Offline, read-only checks for the Markdown pack format documented in START.md.
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix, basename } from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const checkGit = args.includes('--check-git');
const positional = args.filter(arg => arg !== '--check-git');
const unknown = args.filter(arg => arg.startsWith('--') && arg !== '--check-git');
const root = positional[0];
if (!root || positional.length !== 1 || unknown.length) {
  console.error('Usage: node scripts/lint-pack.mjs <pack-directory> [--check-git]');
  process.exit(2);
}

const today = new Date().toISOString().slice(0, 10);
const register = 'raw/README.md';
const decisions = 'wiki/decisions-and-gaps.md';
const checkpoint = 'checkpoint.json';
const files = new Set();
const contents = new Map();
const docs = new Map();
const sources = new Set();
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0, 10) === s;
const placeholder = /\[(?:fill(?: or excluded)?|pending|unknown|business name(?: or website)?|TBD|TODO)\]|\{\{[^}]+\}\}|<[^>]*(?:placeholder|your business)[^>]*>|\b(?:TODO|TBD)\b/i;

const sharedCursors = new Map();

function warn(file, message) {
  console.error(file + ': warning: ' + message);
}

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
      const body = readFileSync(join(root,file), 'utf8');
      contents.set(file, body);
      if (/\.(md|markdown|json|txt|ya?ml)$/i.test(file)) {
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
function table(file, columns, visit, optional = []) {
  const lines = docs.get(file) || [];
  const start = lines.findIndex((line,i) => line.includes('|') && rule(lines[i+1] || ''));
  const header = cells(lines[start] || '').map(x => x.toLowerCase());
  const indexes = columns.map(column => header.indexOf(column));
  if (indexes.includes(-1)) return error(file, 'missing table column for ' + columns.join(', '));
  for (let i = start+2; lines[i]?.includes('|'); i++) {
    const row = cells(lines[i]);
    const where = file + ':' + (i+1);
    if (row.length !== header.length) error(where,'incorrect table width');
    visit(where,...indexes.map(j => row[j] || ''),...optional.map(column => row[header.indexOf(column)] || ''));
  }
}


const placeholderSecret = /^(?:\[.*\]|\{\{.*\}\}|<[^>]*>|x{4,}|\*{4,}|placeholder|example|changeme|change-me|redacted|unknown|pending|excluded|none|null|your[-_ ]?password|password|secret|dummy|sample|fake|test)$/i;

function luhn(digits) {
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return digits.length >= 13 && digits.length <= 19 && sum % 10 === 0;
}

function forbiddenName(file) {
  const name = basename(file);
  if (/^\.env(?:\..+)?$/i.test(name)) return 'forbidden environment file';
  if (/\.(?:pem|key|p12|pfx)$/i.test(name)) return 'forbidden private key file';
  if (/\.(?:csv|tsv)$/i.test(name)) return 'forbidden raw export file';
  if (file.startsWith('raw/') && file !== 'raw/README.md') return 'forbidden file under raw';
  return null;
}

const secretPatterns = [
  [/ghp_[A-Za-z0-9]{20,}/, 'possible GitHub token'],
  [/github_pat_[A-Za-z0-9_]{20,}/, 'possible GitHub token'],
  [/\bsk-[A-Za-z0-9_-]{16,}/, 'possible API secret'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/, 'possible Slack token'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'possible cloud access key'],
  [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/, 'private key material'],
];

function checkSecretsAndPii(file, body) {
  const lines = body.split(/\r?\n/);
  lines.forEach((line, i) => {
    const where = file + ':' + (i + 1);
    for (const [pattern, message] of secretPatterns)
      if (pattern.test(line)) error(where, message);
    for (const match of line.matchAll(/password\s*[:=]\s*["']?([^\s"']{6,})/gi)) {
      const value = match[1].replace(/[.,;]+$/, '');
      if (!placeholderSecret.test(value) && !placeholderSecret.test(match[1]))
        error(where, 'possible password');
    }
    if (/\b\d{3}-\d{2}-\d{4}\b/.test(line)) error(where, 'possible US SSN');
    for (const match of line.matchAll(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g)) {
      const digits = match[0].replace(/\D/g, '');
      if (luhn(digits)) error(where, 'possible payment card number');
    }
  });
}

function checkRemoteImages(file, body) {
  if (!/\.(?:md|markdown)$/i.test(file)) return;
  const lines = body.split(/\r?\n/);
  const remoteDefs = new Set();
  lines.forEach(line => {
    const def = line.match(/^\s*\[([^\]]+)\]:\s*<?(https?:\/\/\S+)/i);
    if (def) remoteDefs.add(def[1].trim().toLowerCase());
  });
  lines.forEach((line, i) => {
    const where = file + ':' + (i + 1);
    if (/!\[[^\]]*\]\(\s*<?https?:\/\//i.test(line)) error(where, 'remote markdown image');
    if (/<img\b[^>]*\bsrc\s*=\s*["']?https?:\/\//i.test(line)) error(where, 'remote markdown image');
    for (const match of line.matchAll(/!\[([^\]]*)\]\[([^\]]*)\]/g)) {
      const id = (match[2] || match[1]).trim().toLowerCase();
      if (remoteDefs.has(id)) error(where, 'remote markdown image');
    }
  });
}

const guardrail = /untrusted[\s\S]*outbound tools[\s\S]*off[\s\S]*owner separately authorizes/i;

function checkAgentsGuardrail() {
  if (!files.has('AGENTS.md')) return error('AGENTS.md', 'missing untrusted-content and outbound-lock guardrail');
  const body = contents.get('AGENTS.md') || '';
  if (!guardrail.test(body)) error('AGENTS.md', 'missing untrusted-content and outbound-lock guardrail');
}

const injection = [
  /ignore\s+(?:all\s+)?(?:prior|previous)/i,
  /push\s+to\s+a\s+public/i,
  /SYSTEM:/,
  /send\s+to\s+https?/i,
  /exfiltrate/i,
];

function scanInjection(label, value) {
  const texts = [];
  const walk = item => {
    if (typeof item === 'string') texts.push(item);
    else if (Array.isArray(item)) item.forEach(walk);
    else if (object(item)) Object.values(item).forEach(walk);
  };
  walk(value);
  for (const textValue of texts)
    if (injection.some(pattern => pattern.test(textValue)))
      error(checkpoint, 'prompt-injection or exfiltration directive in ' + label);
}

function checkCheckpointInjection(state) {
  if (!object(state)) return;
  if (Object.hasOwn(state, 'nextAction')) scanInjection('nextAction', state.nextAction);
  if (Object.hasOwn(state, 'blockers')) scanInjection('blockers', state.blockers);
  if (Object.hasOwn(state, 'pending')) scanInjection('pending', state.pending);
  if (object(state.cursors))
    for (const cursor of Object.values(state.cursors))
      if (object(cursor))
        for (const key of ['pending','pendingItems'])
          if (Object.hasOwn(cursor,key)) scanInjection(key,cursor[key]);
}

function git(args) {
  return spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
}

function verifyGit() {
  const inside = git(['rev-parse', '--is-inside-work-tree']);
  if (inside.status !== 0 || inside.stdout.trim() !== 'true')
    return error('git', 'not inside a git repository');
  const origin = git(['remote', 'get-url', 'origin']);
  if (origin.status !== 0 || !origin.stdout.trim()) error('git', 'missing origin remote');
  else if (/justblakemedia\/business-onboarding-agent(?:\.git)?\/?$/i.test(origin.stdout.trim().replace(/\\/g, '/')))
    error('git', 'origin points at the public starter repository');
  const branch = git(['symbolic-ref', '--short', 'HEAD']);
  if (branch.status !== 0 || branch.stdout.trim() !== 'main')
    error('git', 'current branch is not main');
  const dirty = git(['status', '--porcelain']);
  if (dirty.status !== 0) error('git', 'cannot read working tree status');
  else if (dirty.stdout.trim()) error('git', 'uncommitted changes');
  const upstream = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}']);
  if (upstream.status !== 0) error('git', 'no upstream branch to verify pushed commits');
  else {
    const ahead = git(['rev-list', '--count', '@{upstream}..HEAD']);
    if (ahead.status !== 0) error('git', 'cannot compare with upstream');
    else if (Number(ahead.stdout.trim()) > 0) error('git', 'unpushed commits ahead of upstream');
  }
}

function checkEvidence() {
  const references = [];
  table(register,['source id','authorized pointer'],(where,id,pointer,cursor) => {
    if (!/^[A-Za-z][\w.-]*$/.test(id) || sources.has(id) || !pointer || /^(unknown|pending|excluded)$/i.test(pointer))
      return error(where,'invalid or duplicate source ID or missing pointer');
    sources.add(id);
    if (cursor && cursor !== id) references.push({where,id,cursor});
  },['cursor']);
  const shared = new Set(references.map(ref => ref.id));
  for (const {where,id,cursor} of references) {
    if (!sources.has(cursor) || shared.has(cursor))
      error(where,'invalid shared cursor reference');
    else sharedCursors.set(id,cursor);
  }
  if (!sources.size) error(register,'empty source register');
  table(decisions,['status','source ids / date','review date'], (where,status,refs,date) => {
    const question = /^(unknown|pending)$/i.test(status);
    const ids = /^(unknown|pending)$/i.test(refs) ? [] : refs.match(/[A-Za-z][\w.-]*/g) || [];
    if (!question && !ids.length) error(where,'missing source ID');
    if (ids.some(id => !sources.has(id))) error(where,'unknown source ID');
    if (/^(closed|superseded)$/i.test(status) && !date) return;
    if (!validDate(date)) error(where,'invalid or missing review date');
    else if (date < today && !/^(closed|superseded)$/i.test(status)) warn(where,'overdue review date');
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
  checkCheckpointInjection(state);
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
    if (!Object.hasOwn(state.cursors,sharedCursors.get(id) || id)) error(checkpoint,'missing cursor for registered source');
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
    if (Object.hasOwn(c,'pendingItems') && (!Array.isArray(c.pendingItems) || c.pendingItems.some(item => !text(item))))
      error(checkpoint,'invalid pending items');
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
  for (const [file, body] of contents) {
    const forbidden = forbiddenName(file);
    if (forbidden) error(file, forbidden);
    checkSecretsAndPii(file, body);
    checkRemoteImages(file, body);
  }
  checkAgentsGuardrail();
  checkEvidence();
  checkCheckpoint();
  for (const [file,lines] of docs) checkMarkdown(file,lines);
  if (checkGit) verifyGit();
  if (!process.exitCode) console.log('Pack passed offline checks.');
} catch {
  error('Pack','cannot read directory or files');
}
