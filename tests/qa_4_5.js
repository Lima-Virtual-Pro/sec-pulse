'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=process.argv[2]||'index.html';
const html=fs.readFileSync(path,'utf8');
assert.match(html,/version:\s*'4\.5\.0'/,'release version must be 4.5.0');
assert.match(html,/id="audit-remediation-panel"/,'Correction Lab UI must exist');
assert.match(html,/report\.findings=Array\.isArray\(report\.findings\)/,'audit findings must be normalized defensively');
assert.doesNotMatch(html,/register\(['"]sw\.js['"]\)/,'do not register a missing service worker');
function extractFunction(name){
  const re=name==='auditFindingKey'
    ? /function auditFindingKey\\(f\\)\\{[^\\n]*\\}/
    : new RegExp('function '+name+'\\\\s*\\\\([^)]*\\\\)\\\\s*\\\\{[\\\\s\\\\S]*?\\\\n\\\\}');
  const m=html.match(re);
  assert.ok(m, 'Function '+name+' must exist in the product HTML');
  return m[0];
}
const patchFn=vm.runInNewContext(extractFunction('auditPrepareSafeFixes')+'; auditPrepareSafeFixes',{Error});
const base={executionStatus:'completed'};
let r=patchFn({...base,source:'<a href="/page" target="_blank">Open</a>'});
assert.equal(r.count,1,'adds rel protection to target blank link');
assert.match(r.source,/rel="noopener noreferrer"/,'writes noopener and noreferrer');
assert.match(r.source,/<a href="\/page" target="_blank" rel="noopener noreferrer">/,'preserves the original link and adds protection');
r=patchFn({...base,source:'<a target="_blank" rel="external noreferrer" href="/x">X</a>'});
assert.equal(r.count,1,'augments existing rel');
assert.match(r.source,/rel="external noreferrer noopener"/,'preserves existing rel tokens and adds noopener');
assert.equal((r.source.match(/noreferrer/g)||[]).length,1,'does not duplicate noreferrer token');
r=patchFn({...base,source:'<a target="_blank" rel="noopener" href="/x">X</a>'});
assert.equal(r.count,0,'does not alter already protected link');
assert.equal(r.source,'<a target="_blank" rel="noopener" href="/x">X</a>','preserves already protected source');
r=patchFn({...base,source:'<a target="_blank" href="/1">1</a><a target="_blank" href="/2">2</a><a href="/3">3</a>'});
assert.equal(r.count,2,'patches multiple eligible links only');
assert.match(r.source,/<a href="\/3">3<\/a>/,'leaves links without target blank untouched');
assert.throws(()=>patchFn({executionStatus:'failed',source:'<a target="_blank">'}),/relatório concluído/,'rejects failed report');
const compareSource=extractFunction('auditFindingKey')+'\n'+extractFunction('auditCompareFindings')+'\n auditCompareFindings';
const compare=vm.runInNewContext(compareSource,{Map});
const c=compare([null,{title:'A',severity:'Alta'},'bad'],[null,{title:'A',severity:'Alta'},{title:'B',severity:'Média'}]);
assert.equal(c.persistent.length,1);
assert.equal(c.newFindings.length,1);
assert.equal(c.resolved.length,0);
const empty=compare(null,[null]);
assert.equal(empty.persistent.length+empty.newFindings.length+empty.resolved.length,0);
console.log('SecPulse 4.5 QA unit checks: PASS (safe patch + malformed comparison inputs)');
