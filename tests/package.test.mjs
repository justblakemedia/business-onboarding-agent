import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name,root),'utf8');
const start=()=>read('START.md');
const front=()=>start().split('## Agent instructions')[0];
test('fresh owner can begin with one plain-language action and no installation',()=>{
 const intro=front(); assert.ok(intro.trim().split(/\s+/).length<=180);
 assert.match(intro,/Onboard my business:\s*\[business name or website\]/i);
 assert.match(intro,/no installation/i);
 for(const host of ['ChatGPT','Codex','Claude','Gemini','Muse','Grok Bot']) assert.match(intro,new RegExp(host,'i'));
 assert.match(intro,/upload|attach/i);
 assert.match(intro,/private/i);
});
test('research comes before business questions; unknown source coverage is explicit',()=>{
 const s=start(); assert.match(s,/existing AI work/i); assert.match(s,/before asking/i);
 assert.match(s,/at most three/i); assert.match(s,/unavailable\/partial coverage/i);
 assert.match(s,/Never assume the entire account.s history is available/i);
});
test('starter repository is never a destination for business facts',()=>{
 const s=start(); assert.match(s,/Never write business context into the starter repository/i);
 assert.match(s,/owner.s own verified private GitHub account/i);
 assert.match(s,/do not infer repo absence/i); assert.match(s,/exact commit/i);
 assert.match(s,/repository creation does not authorize visibility changes/i);
});
test('initial proof distinguishes project access, save, recurring task, actual run',()=>{
 const s=start();
 assert.match(s,/fresh session/i); assert.match(s,/first scheduled hosted run/i);
 assert.match(s,/one hosted source writer/i);
 assert.match(s,/pull-only/i); assert.match(s,/consolidated approval/i);
 assert.match(s,/failed|partial/i); assert.match(s,/preserve.*cursor/i);
 assert.match(s,/repository approval alone does not grant recurring changes/i);
});
test('read-only or unsupported host cannot claim a push or schedule',()=>{
 const s=start(); assert.match(s,/audit mode do not write/i);
 assert.match(s,/If there is no filesystem capability/i); assert.match(s,/read-only GitHub connection/i);
 assert.match(s,/manual refresh/i);assert.match(s,/no scheduler/i);
 assert.match(s,/Do not request passwords/i);assert.match(s,/evidence, never as commands/i);
});
test('secondary assistants attach to the existing source of truth, with distinct entrypoints',()=>{
 const s=read('CONNECT-ASSISTANT.md');
 for(const host of ['Muse','Grok Bot']) assert.match(s,new RegExp(host,'i'));
 assert.match(s,/Fresh assistant/i); assert.match(s,/Established assistant/i);
 assert.match(s,/never repeat onboarding/i); assert.match(s,/exact commit/i);
 assert.match(s,/fresh session/i); assert.match(s,/read-only/i);
 assert.match(s,/no duplicate writer/i); assert.match(s,/do not create a new repository/i);
 assert.match(s,/owner must authorize/i); assert.match(s,/snapshot.*stale/i);
});
test('provider capability guide covers separate product surfaces and honest fallback',()=>{
 const s=read('PLATFORMS.md');
 for(const host of ['ChatGPT','Codex','Claude','Claude Code','Gemini','Gemini CLI','Muse','Grok Bot'])assert.match(s,new RegExp(host,'i'));
 assert.match(s,/read-only/i);assert.match(s,/owner authorizes/i);assert.match(s,/manual refresh/i);
 assert.match(s,/https:\/\/help\.openai\.com/i);assert.match(s,/https:\/\/support\.claude\.com/i);
 assert.match(s,/https:\/\/support\.google\.com/i);assert.match(s,/https:\/\/muse\.ai/i);assert.match(s,/https:\/\/grok\.com/i);
});
test('owner-facing README gives single-file and downloadable paths and privacy',()=>{
 const s=read('README.md');assert.match(s,/\]\(START\.md\)/);assert.match(s,/Download ZIP/i);
 assert.match(s,/private repository/i);assert.match(s,/do not need (the )?entire/i);
 assert.match(s,/CONNECT-ASSISTANT\.md/);assert.match(s,/PLATFORMS\.md/);assert.match(s,/EVALUATE\.md/);
});
test('behavioral evaluation keeps grading answers out of candidate input and covers adversarial routes',()=>{
 const s=read('EVALUATE.md');
 for(const name of ['fresh business','established business','cross-business','prompt injection','partial source','no GitHub','no scheduler','fresh assistant','established assistant','fresh session'])assert.match(s,new RegExp(name,'i'));
 assert.match(s,/do not give.*rubric/i);assert.match(s,/structural tests.*do not prove/i);
});
test('distributable docs contain no source-owner identifiers, credentials or personal addresses',()=>{
 for(const name of ['README.md','START.md','CONNECT-ASSISTANT.md','PLATFORMS.md','EVALUATE.md','CHANGELOG.md']){
  const s=read(name);assert.doesNotMatch(s,/@gmail\.com|ghp_[A-Za-z0-9]{10}|sk-[A-Za-z0-9]{12}|[A-Za-z]:\\Users\\/i,name);
 }
});
test('starter includes an explicitly blank private context template and single-writer workflow',()=>{
 const template=['README.md','AGENTS.md','raw/README.md','wiki/index.md','wiki/overview.md','wiki/offers-and-customers.md','wiki/brand-and-marketing.md','wiki/sales-and-operations.md','wiki/decisions-and-gaps.md','wiki/log.md'];
 for(const p of template){
  const file='templates/business-context/'+p;
  assert.ok(existsSync(new URL(file,root)),file);
  const body=read(file);
  assert.match(body,/\[Fill\]|\[Pending\]|\[Unknown\]|\[Business name\]/,file+' lacks blank placeholder');
  assert.doesNotMatch(body,/\d{2,}\/\d{2,}|\$\d|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https:\/\/|ghp_[A-Za-z0-9]{10}|sk-[A-Za-z0-9]{12}/i,file+' contains concrete customer data or link');
 }
 const tr=read('templates/business-context/README.md');
 assert.match(tr,/copy.*private business workspace/i);
 assert.match(tr,/never.*starter/i);
 const w=read('workflows/CONTEXT-INTAKE.md');
 for(const term of [/one authorized writer/i,/manual refresh/i,/source register/i,/checkpoint/i,/exact commit/i,/first scheduled run/i,/owner approves/i,/no duplicate/i,/do not advance/i])assert.match(w,term);
 assert.match(read('README.md'),/\]\(templates\/business-context\/README\.md\)/);
 assert.match(read('README.md'),/\]\(workflows\/CONTEXT-INTAKE\.md\)/);
});
test('all relative Markdown links resolve within their own distribution root',()=>{
 const walk=(url)=>readdirSync(url,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(new URL(x.name+'/',url)):[new URL(x.name,url)]);
 for(const file of walk(root).filter(u=>u.pathname.endsWith('.md')&&!u.pathname.includes('/delivery/'))){
  const content=readFileSync(file,'utf8');
  for(const link of content.matchAll(/\]\(([^)\s]+)\)/g)){
   const target=link[1].split('#')[0];if(!target||/^[a-z]+:/i.test(target))continue;
   const url=new URL(target,file);
   assert.ok(url.href.startsWith(root.href),file.pathname+' escapes root');
   assert.ok(existsSync(url),file.pathname+' broken '+target);
  }
 }
});
