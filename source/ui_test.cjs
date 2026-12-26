const fs=require('fs'),vm=require('vm'),assert=require('assert'),{handle}=require('./worker.js');
const html=fs.readFileSync(__dirname+'/template.html','utf8');
class E{constructor(tag,id=''){this.tagName=tag;this.id=id;this.children=[];this.dataset={};this.style={};this.value='';this.textContent='';this.className='';this.attrs={};this.classList={toggle(){},remove(){}}}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}addEventListener(){}remove(){}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}click(){if(this.onclick)this.onclick({})}closest(){return null}}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),elems=new Map(ids.map(id=>[id,new E('div',id)]));elems.get('method').value='qanoon_sparse_section_rrf';elems.get('count').value='5';elems.get('group').value='section';
const staticNodes=[];for(let m of html.matchAll(/<([\w]+)([^>]*?\bdata-(i|placeholder|label)="([^"]+)"[^>]*)>/g)){let id=m[2].match(/\bid="([^"]+)"/)?.[1];let e=id?elems.get(id):new E(m[1]);for(let a of m[2].matchAll(/data-(i|placeholder|label)="([^"]+)"/g))e.dataset[a[1]]=a[2];staticNodes.push(e)}
for(let n of ['meta','bm','title'])elems.get('data-'+n).textContent=fs.readFileSync(__dirname+'/'+n+'.gz').toString('base64');elems.get('workerCode').textContent=fs.readFileSync(__dirname+'/worker.js','utf8');
let pending=[];class FakeWorker{postMessage(d){pending.push(handle(d,v=>this.onmessage({data:v})))}}
let doc={documentElement:new E('html'),getElementById:id=>{if(!elems.has(id))throw Error('missing id '+id);return elems.get(id)},querySelectorAll:s=>s.startsWith('[data-')?staticNodes.filter(e=>Object.hasOwn(e.dataset,s.slice(6,-1))):[],createElement:t=>new E(t)};
let ctx={document:doc,window:{scrollTo(){}},location:{protocol:'file:'},Blob,URL,Worker:FakeWorker,DecompressionStream,AbortSignal,setTimeout:fn=>fn(),console,Number};
vm.createContext(ctx);vm.runInContext(['strings.js','topics.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'),ctx);
let walk=e=>[e.textContent,...e.children.flatMap(walk)].join(' '), run=s=>vm.runInContext(s,ctx);
(async()=>{await pending.shift();assert.equal(elems.get('statLaws').textContent,'970');assert.equal(elems.get('searchBtn').disabled,false);
run("searchNow('theft punishment')");await pending.shift();assert(walk(elems.get('results')).includes('Section 379 of the PPC'));assert.equal(elems.get('searchBtn').textContent,'Search laws');
run("setLanguage('ur')");assert.equal(doc.documentElement.attrs.dir,'rtl');assert.equal(elems.get('searchBtn').textContent,'قانون تلاش کریں');assert(walk(elems.get('results')).includes('دفعہ 379'));
run("searchNow('چوری کی سزا کیا ہے؟')");await pending.shift();assert(walk(elems.get('results')).includes('دفعہ 379'));
run("setLanguage('roman')");assert.equal(doc.documentElement.attrs.dir,'ltr');assert(walk(elems.get('results')).includes('Tazeerat-e-Pakistan ki dafa 379'));assert.equal(elems.get('searchBtn').textContent,'Qanoon talash karein');
run("selectedLaw=laws[0];fetchLaw()");await pending.shift();assert(elems.get('lawSections').children.length);
run("setLanguage('ur')");assert.equal(doc.documentElement.attrs.dir,'rtl');assert(walk(elems.get('lawSections')).includes('اصل قانونی نام'));
assert(walk(elems.get('chart')).includes('91.25%'));
run("searchNow('بریانی کیسے بناتے ہیں')");await pending.shift();assert(walk(elems.get('results')).includes('اردو لغت'));
let calls=[];ctx.fetch=async (url,opts)=>{
  assert.equal(url,'/api/explain');
  let body=JSON.parse(opts.body);calls.push(body);
  let answer=body.language==='ur'?'اس دفعہ میں قانونی معلومات موجود ہیں۔':'Is dafa mein qanooni maloomat hain.';
  return {ok:true,json:async()=>({provider:body.provider,language:body.language,status:'answered',answer:answer+' [S1]',sources:[{rank:'S1',title:'Example Act (mock)',section:'1',text:'Mock evidence, not a legal claim.',url:'https://example.org'}]})};
};
run("serverConnected=true;providers={gemini:{configured:true,available:true},grok:{configured:true,available:true}};$('provider').value='gemini';updateProvider()");
run("setLanguage('roman');searchNow('ajrki nokri se mutaliq qanoni haqooq?')");await pending.shift();await new Promise(resolve=>setImmediate(resolve));
assert.equal(calls.length,1);assert.equal(calls[0].query,'ajrki nokri se mutaliq qanoni haqooq?');assert.equal(calls[0].provider,'gemini');assert.equal(calls[0].language,'roman');
assert(walk(elems.get('results')).includes('Is dafa mein qanooni maloomat hain. [S1]'));assert(walk(elems.get('results')).includes('Example Act (mock)'));
run("setLanguage('ur')");assert.equal(calls.length,1);assert(!walk(elems.get('results')).includes('Is dafa mein qanooni maloomat hain. [S1]'));
run("$('provider').value='grok';$('provider').onchange();searchNow('غیر مانوس قانونی سوال')");await pending.shift();await new Promise(resolve=>setImmediate(resolve));
assert.equal(calls.length,2);assert.equal(calls[1].provider,'grok');assert.equal(calls[1].query,'غیر مانوس قانونی سوال');assert(walk(elems.get('results')).includes('اس دفعہ میں قانونی معلومات موجود ہیں۔ [S1]'));
run("$('provider').value='offline';$('provider').onchange();searchNow('theft punishment')");await pending.shift();assert.equal(calls.length,2);
console.log('PASS cloud GUI: automatic request on search only, original query retained, provider selection, language switching without duplicate billing, cited evidence, offline mode');
console.log('PASS multilingual GUI simulated DOM: static labels, language switching on current result, right-to-left, Urdu search, source details, law library, chart, fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
