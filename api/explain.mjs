import {timingSafeEqual,createHash} from 'node:crypto';
import {accessCode,accessConfigured,configured,json} from '../vercel-lib/config.mjs';
import {CloudError,groundedAnswer} from '../vercel-lib/cloud.mjs';
import {retrieve} from '../vercel-lib/retrieval.mjs';

const methods=new Set(['qanoon_sparse_section_rrf','bm25_raw','bm25_normalized','bm25_expanded']);
const digest=x=>createHash('sha256').update(x).digest();
let active=0,minuteStart=Date.now(),count=0;
function consume(){
  const now=Date.now();if(now-minuteStart>=60000){minuteStart=now;count=0}
  if(count>=8||active>=2)return false;
  count++;active++;return true;
}
export function makeHandler(search=retrieve,transport=fetch){
  return {async fetch(request){
    if(request.method!=='POST')return json({error:'Method not allowed'},405);
    // Browser must be same-origin. Code is required for every billable request.
    if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Same origin required'},403);
    if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON required'},415);
    let input;
    try{
      const size=Number(request.headers.get('content-length')||0);
      if(!Number.isFinite(size)||size>8192)throw Error();
      const text=await request.text();if(new TextEncoder().encode(text).length>8192)throw Error();
      input=JSON.parse(text);
    }catch{return json({error:'Invalid request'},400)}
    const {query,provider,method,language}=input||{};
    if(typeof query!=='string'||!query.trim()||query.length>400||!['gemini','grok'].includes(provider)||!methods.has(method)||!['en','ur','roman'].includes(language))return json({error:'Invalid request'},400);
    const base={answer:null,provider,language,sources:[]};
    if(!accessConfigured())return json({...base,status:'access_unconfigured'});
    const provided=request.headers.get('x-qanoon-access-code')||'';
    if(provided.length>256||!timingSafeEqual(digest(provided),digest(accessCode())))return json({...base,status:'access_denied'});
    if(!configured(provider))return json({...base,status:'missing_key'});
    // Demo-only, per-instance throttle. Not a global account quota.
    if(!consume())return json({...base,status:'busy'});
    try{return json(await groundedAnswer(provider,query.trim(),method,language,search,transport))}
    catch(e){return json({...base,status:e instanceof CloudError?e.message:'provider_error'})}
    finally{active--}
  }};
}
export default makeHandler();
