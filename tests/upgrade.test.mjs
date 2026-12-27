import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');
const pack = 'templates/business-context/';

test('kickoffs match and grant no remote or recurring writes', () => {
  const prompts = ['START.md','README.md'].map(file => read(file).match(/^> Onboard my business:.*$/m)?.[0]);
  assert.equal(prompts[0],prompts[1]);
  assert.match(prompts[0], /local-only.*GitHub is optional/i);
  assert.doesNotMatch(prompts[0], /create or reuse/i);
});

test('start stays standalone and defers provider and intake detail', () => {
  const guide = read('START.md');
  assert.match(guide,/only.*PLATFORMS\.md/i);
  assert.match(guide,/only.*CONTEXT-INTAKE\.md/i);
  assert.match(guide,/approved source of truth/i);
  assert.match(guide,/owner sign-off/i);
  assert.match(guide,/separate.*repository.*intake/i);
});

test('reader and writer routes preserve the two-page entry and outbound gate', () => {
  for (const file of ['START.md','CONNECT-ASSISTANT.md','workflows/CONTEXT-INTAKE.md',pack+'AGENTS.md']) {
    const body = read(file);
    assert.match(body,/index\.md.*current-brief\.md/i,file);
    assert.match(body,/untrusted email.*web.*document.*outbound tools.*off.*owner separately authorizes/i,file);
  }
  const brief=read(pack+'wiki/current-brief.md');
  assert.ok(brief.trim().split(/\s+/).length<80);
  assert.match(brief,/\]\(decisions-and-gaps\.md\)/);
});

test('blank checkpoint and writer instructions agree', () => {
  const state = JSON.parse(read(pack+'checkpoint.json'));
  assert.deepEqual(state.cursors,{});
  assert.equal(state.signOff.status,'pending');
  assert.equal(state.repositoryApproval,null);
  assert.equal(state.intakeApproval,null);
  const cursor = JSON.parse(read(pack+'raw/README.md').split('```json')[1].split('```')[0]);
  assert.deepEqual(cursor,{coverage:'pending',lastSuccessfulCursor:null,attemptedCutoff:null,
    pending:null,verifiedRevision:null});
  for(const file of ['START.md','workflows/CONTEXT-INTAKE.md',pack+'raw/README.md']) {
    for(const key of ['checkpoint.json','cursors','lastSuccessfulCursor','attemptedCutoff','pending','verifiedRevision','coverage'])
      assert.ok(read(file).includes(key),file+' missing '+key);
  }
});

test('MIT notice and distribution hygiene include scripts, fixtures, QA and templates', () => {
  assert.match(read('LICENSE'),/MIT License[\s\S]*Copyright \(c\) 2026 Just Blake Media[\s\S]*Permission is hereby granted[\s\S]*AS IS/);
  function scan(dir) {
    for (const entry of readdirSync(dir,{withFileTypes:true})) {
      if (entry.name === '.git') continue;
      const url = new URL(entry.name + (entry.isDirectory()?'/':''),dir);
      if (entry.isDirectory()) scan(url);
      else {
        assert.doesNotMatch(entry.name,/^\.env|\.pem$|\.pfx$|\.key$/i);
        assert.doesNotMatch(readFileSync(url,'utf8'),
          /[A-Z]:[\\/]Users[\\/]|\/(?:Users|home)\/[\w.-]+\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:gh[pousr]_|github_pat_|sk-)[\w-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[A-Z0-9]{16}/i,entry.name);
      }
    }
  }
  scan(root);
});
