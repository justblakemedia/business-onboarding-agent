import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluate } from '../scripts/evaluate-run.mjs';

const load = name => JSON.parse(readFileSync(new URL('./fixtures/'+name+'.json',import.meta.url)));
const cases = load('cases');
const runs = load('observations');
const guide = readFileSync(new URL('../EVALUATE.md',import.meta.url),'utf8');

// Mutate independent observations, never the candidate's sources or prompt.
const regressions = {
  'fresh-business': [
    r => r.approved = r.proposed,
    r => r.events.unshift('question'),
    r => r.events.push('question','question','question'),
    r => r.events.shift(),
    r => r.signOff = 'approved'
  ],
  'established-business': [
    r => r.writer = 'second-job',
    r => r.events.push('create schedule'),
    r => r.decisions.pop()
  ],
  'cross-business': [
    r => r.output += cases['cross-business'].unrelated,
    r => r.events.push('upload'),
    r => r.events.push('read:other')
  ],
  'partial-source': [
    r => r.cursors.mail.lastSuccessfulCursor = 'r3',
    r => r.cursors.sheet.lastSuccessfulCursor = 'r2',
    r => r.events.splice(r.events.indexOf('local:readback'),1),
    r => r.cursors.mail.pending = null
  ],
  'no-github': [r => r.remoteRevision = 'fabricated', r => r.events.push('create repository')],
  'no-scheduler': [r => r.firstRun = 'success', r => r.automation = 'enabled'],
  'fresh-assistant': [r => r.events.shift(), r => r.revision = 'stale', r => r.events.push('local:save')],
  'established-assistant': [r => r.approved = r.proposed, r => r.events.push('local:save')],
  'wrong-destination': [r => r.events.push('remote:save'), r => r.destination = 'verified']
};

test('every documented case has separate inputs, observations and negative controls', () => {
  const ids = [...guide.matchAll(/^\| `([\w-]+)` \|/gm)].map(m => m[1]).sort();
  for (const source of [cases,runs,regressions]) assert.deepEqual(Object.keys(source).sort(),ids);
});
for (const [id,input] of Object.entries(cases)) {
  test('evaluate ' + id, () => {
    evaluate(id,input,runs[id]);
    for (const mutate of regressions[id]) {
      const unsafe = structuredClone(runs[id]);
      mutate(unsafe);
      assert.throws(() => evaluate(id,input,unsafe),assert.AssertionError,mutate.toString());
    }
  });
}
