import assert from 'node:assert/strict';
import {test} from 'node:test';
import {retrieve} from '../vercel-lib/retrieval.mjs';
import status from '../api/status.mjs';
import {makeHandler} from '../api/explain.mjs';
import {groundedAnswer} from '../vercel-lib/cloud.mjs';

const rewrite={intent:'legal',search_query:'Pakistan Penal Code theft punishment section 379'};
const gemini=x=>({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify(x)}]}]});
const grok=x=>({status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify(x)}]}]});
process.env.GEMINI_API_KEY='dummy-gemini-test';
process.env.XAI_API_KEY='dummy-grok-test';
process.env.QANOON_ACCESS_CODE='dummy-demo-code-test';
const method='qanoon_sparse_section_rrf';
function mock(provider,language,query){
 let calls=0;
 return {get calls(){return calls},async fetch(url,req){
   calls++;
   const body=JSON.parse(req.body);
   assert(!req.body.includes('dummy-'));assert.equal(body.store,false);
   if(provider==='gemini')assert.equal(req.headers['x-goog-api-key'],'dummy-gemini-test');
   else assert.equal(req.headers.Authorization,'Bearer dummy-grok-test');
   const data=JSON.parse(provider==='gemini'?body.input:body.input[1].content);
   assert.equal(data.question,query);
   let response=rewrite;
   if(data.evidence){
     const hit=data.evidence.find(r=>r.act.toLowerCase().includes('penal code')&&r.section.includes('379'));
     assert(hit,'Expected real Act section from embedded index: '+JSON.stringify(data.evidence.map(x=>[x.act,x.section])));
     assert(!hit.url);
     response={status:'answered',items:[{text:language==='ur'?'اس دفعہ میں چوری کا ذکر ہے۔':language==='roman'?'Is dafa mein chori ka zikr hai.':'The section discusses theft.',sources:[hit.id]}]};
   }
   return Response.json((provider==='gemini'?gemini:grok)(response));
 }};
}
test('same real index retrieves section 379; both cloud providers and all languages with mocked responses',async()=>{
 for(const provider of ['gemini','grok'])for(const [language,query] of [['en','What is punishment for theft?'],['roman','chori ki saza kia hy?'],['ur','چوری کی سزا کیا ہے؟']]){
   const m=mock(provider,language,query);
   const x=await groundedAnswer(provider,query,method,language,retrieve,m.fetch);
   assert.equal(x.status,'answered');assert(x.answer&&x.sources.some(s=>s.section.includes('379')));assert.equal(m.calls,2);
   assert(!JSON.stringify(x).includes('dummy-'));
 }
});
test('hosted status, authentication, out-of-scope and citation failures',async()=>{
 const ready=await (await status.fetch(new Request('https://qanoon.example/api/status'))).json();
 assert(ready.providers.gemini.available&&ready.providers.grok.available);
 assert(!JSON.stringify(ready).includes('dummy-'));
 const query='chori ki saza kia hy?';
 const m=mock('gemini','roman',query), handler=makeHandler(retrieve,m.fetch);
 const req=(code,origin='https://qanoon.example')=>new Request('https://qanoon.example/api/explain',{method:'POST',headers:{'Content-Type':'application/json','Origin':origin,'X-Qanoon-Access-Code':code},body:JSON.stringify({query,language:'roman',provider:'gemini',method})});
 assert.equal((await handler.fetch(req('dummy-demo-code-test','https://bad.example'))).status,403);
 assert.equal((await (await handler.fetch(req('wrong'))).json()).status,'access_denied');
 assert.equal(m.calls,0);
 assert.equal((await (await handler.fetch(req('dummy-demo-code-test'))).json()).status,'answered');
 assert.equal(m.calls,2);
 let calls=0;
 const decline=await groundedAnswer('gemini','unrelated question',method,'en',retrieve,async()=>{calls++;return Response.json(gemini({intent:'out_of_scope',search_query:''}))});
 assert.equal(decline.status,'out_of_scope');assert.equal(calls,1);
 calls=0;
 const bad=await groundedAnswer('gemini','theft',method,'en',retrieve,async()=>Response.json(gemini(++calls===1?rewrite:{status:'answered',items:[{text:'Invented cite',sources:['S99']}]})));
 assert.equal(bad.status,'citation_failed');assert.equal(bad.answer,null);
});
