// Node serverless implementation of the existing cloud RAG pipeline.
// No credentials in client HTML or prompts. No live search tools.
import {MODELS,configured,modelName} from './config.mjs';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const {REWRITE_SYSTEM,ANSWER_SYSTEM,LANGUAGES}=JSON.parse(fs.readFileSync(fileURLToPath(new URL('./prompts.json',import.meta.url)),'utf8'));
const BORING=new Set('a an the of and or for in to on is are be my i me you what which how where can should does do under about law legal act laws section article pakistan pakistani rights right query information question'.split(' '));
const terms=q=>new Set((q.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(x=>!BORING.has(x)));
const safeCode=s=>({401:'api_auth',403:'api_auth',402:'api_quota',429:'api_quota',404:'api_model'}[s]||'provider_error');
export class CloudError extends Error{}
function fail(s){throw new CloudError(s)}
async function readBounded(response, max=4*1024*1024){
  if(!response.body)fail('provider_error');
  const reader=response.body.getReader();
  let bytes=0;const chunks=[];
  while(true){
    const {value,done}=await reader.read();
    if(done)break;bytes+=value.length;
    if(bytes>max){await reader.cancel();fail('provider_error')}
    chunks.push(Buffer.from(value));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function complete(provider,system,payload,limit=2200,transport=fetch){
  if(!configured(provider))fail('missing_key');
  const key=process.env[MODELS[provider].key].trim(),model=modelName(provider),prompt=JSON.stringify(payload);
  let url,headers,body;
  if(provider==='gemini'){
    url='https://generativelanguage.googleapis.com/v1beta/interactions';
    headers={'x-goog-api-key':key,'Api-Revision':'2026-05-20'};
    body={model,system_instruction:system,input:prompt,store:false,generation_config:{max_output_tokens:limit}};
  }else{
    url='https://api.grok.com/v1/responses';headers={Authorization:'Bearer '+key};
    body={model,input:[{role:'system',content:system},{role:'user',content:prompt}],store:false,max_output_tokens:limit};
  }
  let result;
  try {
    const response=await transport(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(110000)});
    if(!response.ok)fail(safeCode(response.status));
    result=await readBounded(response);
  }catch(e){if(e instanceof CloudError)throw e;fail('provider_error')}
  if(!result||typeof result!=='object'||(result.status!=null&&result.status!=='completed'))fail('provider_error');
  const blocks=provider==='gemini'
    ? (result.steps||[]).filter(x=>x.type==='model_output').flatMap(x=>(x.content||[]).filter(c=>c.type==='text').map(c=>c.text))
    : (result.output||[]).filter(x=>x.type==='message'&&x.role==='assistant').flatMap(x=>(x.content||[]).filter(c=>c.type==='output_text').map(c=>c.text));
  if(!blocks.length||!blocks.every(x=>typeof x==='string'))fail('provider_error');
  try {
    const data=JSON.parse(blocks.join('').trim().replace(/^\s*```(?:json)?\s*|\s*```\s*$/gi,''));
    if(!data||typeof data!=='object'||Array.isArray(data))fail('invalid_output');
    return data;
  }catch(e){fail('invalid_output')}
}
export async function groundedAnswer(provider,question,method,language,retrieve,transport=fetch){
  const base={answer:null,language,provider,model:modelName(provider),sources:[]};
  const decline=status=>({...base,status});
  const reform=await complete(provider,REWRITE_SYSTEM,{question},1000,transport);
  if(!['legal','clarify','out_of_scope'].includes(reform.intent))return decline('invalid_output');
  if(reform.intent!=='legal')return decline(reform.intent);
  const q=reform.search_query;
  if(typeof q!=='string'||q.length>240||!/^[A-Za-z0-9\s.,()/'&:\-–]+$/.test(q)||!terms(q).size)return decline('clarify');
  base.search_query=q;
  const queryTerms=terms(q);
  const candidates=await retrieve(q,method);
  base.sources=candidates.filter(r=>{
    const sourceTerms=terms(r.title+' '+r.section+' '+r.heading+' '+r.text);
    return [...queryTerms].some(t=>sourceTerms.has(t));
  }).slice(0,6).map((r,i)=>({...r,rank:'S'+(i+1)}));
  if(!base.sources.length)return decline('insufficient');
  const evidence=base.sources.map(s=>({id:s.rank,act:s.title,section:s.section,heading:s.heading,jurisdiction:s.jurisdiction,excerpt:s.text}));
  const draft=await complete(provider,ANSWER_SYSTEM,{question,output_language:LANGUAGES[language],evidence},2200,transport);
  if(draft.status==='insufficient')return decline('insufficient');
  if(draft.status!=='answered'||!Array.isArray(draft.items)||draft.items.length<1||draft.items.length>5)return decline('invalid_output');
  const allowed=new Set(base.sources.map(s=>s.rank)),cited=new Set(),paragraphs=[];
  for(const item of draft.items){
    if(!item||typeof item!=='object'||typeof item.text!=='string'||!item.text.trim()||item.text.length>1300||!Array.isArray(item.sources)||!item.sources.length||!item.sources.every(r=>typeof r==='string'&&allowed.has(r)))return decline('citation_failed');
    if(/\[\s*S\d+\s*\]/i.test(item.text))return decline('citation_failed');
    if((language==='ur')!==/[\u0600-\u06ff]/.test(item.text))return decline('language_failed');
    const refs=[...new Set(item.sources)];refs.forEach(r=>cited.add(r));paragraphs.push(item.text.trim()+' '+refs.map(r=>'['+r+']').join(' '));
  }
  return {...base,status:'answered',answer:paragraphs.join('\n\n'),sources:base.sources.filter(s=>cited.has(s.rank))};
}
