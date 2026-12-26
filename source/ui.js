'use strict';
const $=id=>document.getElementById(id);
let lang='en',page='search',worker,ready=false,seq=0,lastSearch=0,lastLaw=0,laws=[],selectedLaw=null,lawStart=0,latest=null,latestLaw=null,backend=false,backendKey='backendOff',stats=null,topicList=[],metrics=[],styles=[],statusKey='opening',statusMode='loading',loadError=false,searching=false;
let serverConnected=false,providers={},answerRequest=null,searchChoice=null,answerCache=null;
const chosenProvider=()=>$('provider').value||'offline';
const providerName=p=>p==='gemini'?'Gemini':p==='grok'?'Grok':p==='local'?'Qwen':t('offlineOption');
const providerStatus=p=>p==='offline'?'providerOffline':!serverConnected?'providerServer':p==='local'?(backend?'providerReady':'providerLocalDeps'):!providers[p]?.configured?'providerKey':!providers[p]?.available?'providerDeps':'providerReady';
const providerAvailable=p=>serverConnected&&(p==='local'?backend:!!providers[p]?.available);
function updateProvider(){let p=chosenProvider();$('providerState').textContent=t(providerStatus(p));$('providerPrivacy').textContent=p==='offline'?'':t(p==='local'?'providerLocalPrivacy':'providerPrivacy')}
$('provider').onchange=()=>{updateProvider();if(latest)render(latest)};
const ix=()=>lang==='en'?0:lang==='roman'?1:2, t=k=>{if(!messages[k])throw Error('Missing UI translation '+k);return messages[k][ix()]};
const fmt=n=>Number(n).toLocaleString(lang==='ur'?'ur-PK':'en-US');
const node=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function link(url,label){let a=node('a','',label);try{let u=new URL(url);if(['https:','http:'].includes(u.protocol)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}}catch{}return node('span','fine',t('urlUnavailable'))}
function btn(text,fn,cls='smallbtn'){let b=node('button',cls,text);b.type='button';b.onclick=fn;return b}
function status(key,mode=''){statusKey=key;statusMode=mode;$('status').className='status '+mode;$('statusText').textContent=t(key)}
function showPage(id){page=id;document.querySelectorAll('.panel').forEach(e=>e.classList.toggle('active',e.id===id));document.querySelectorAll('.nav button').forEach(e=>{e.classList.toggle('active',e.dataset.page===id);if(e.dataset.page===id)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current')});$('pageLabel').textContent=t(id);window.scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
function languageName(){return lang==='en'?'English':lang==='roman'?'Roman Urdu':'اردو'}
function titleFor(title,unknownLabel=t('legalRecord')){if(lang==='en')return title;return lawTitles[title]?.[lang==='roman'?0:1]||unknownLabel}
function topicTitle(id){return topicInfo[id]?.title[ix()]||t('answer')}
function translatedAnswer(ref,r,i){let a=topicInfo[r.answer.id]?.a[i];return lang==='roman'?romanAnswers[r.answer.id]?.[i]:lang==='en'?a?.[0]:a?.[1]}
function updateStatic(){
 document.documentElement.setAttribute('lang',lang==='ur'?'ur':lang==='roman'?'ur-Latn':'en');document.documentElement.setAttribute('dir',lang==='ur'?'rtl':'ltr');document.title=t('brand')+' — '+t('search');
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
 document.querySelectorAll('[data-placeholder]').forEach(e=>e.setAttribute('placeholder',t(e.dataset.placeholder)));
 document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.label)));
 $('nav').setAttribute('aria-label',t('nav'));$('language').setAttribute('aria-label',t('language'));$('activeLang').textContent=languageName();$('pageLabel').textContent=t(page);
 updateProvider();status(statusKey,statusMode);$('backendInfo').textContent=t(backendKey);$('loadingHint').textContent=t(loadError?'browser':ready?'readyHint':'loadingHint');
 if(stats){$('statLaws').textContent=fmt(stats.laws);$('statArticles').textContent=fmt(stats.source_records);$('statTopics').textContent=fmt(topicList.length)}
}
function renderTopics(){
 let quick=$('quick');let list=topicList.length?topicList:Object.keys(topicInfo).map(id=>({id}));
 let topicButton=o=>{let ti=topicInfo[o.id];return btn(ti?ti.title[ix()]:o.title,()=>{let q=ti?ti.q[ix()]:o.example;$('query').value=q;if(ready)searchNow(q)},'chip')};
 let more=node('details','more-topics'),body=node('div');body.append(...list.slice(6).map(topicButton));more.append(node('summary','',t('more')+' ('+fmt(Math.max(0,list.length-6))+')'),body);quick.replaceChildren(...list.slice(0,6).map(topicButton),more)
}
function setLanguage(value){if(!['en','ur','roman'].includes(value))return;lang=value;$('language').value=value;updateStatic();renderTopics();renderLaws();renderResearch();if(selectedLaw){renderSelectedLaw();if(latestLaw)showLaw(latestLaw);else $('lawSections').replaceChildren(node('p','loadingtext spinning',t('loadingSections')))}
 if(latest)render(latest);else if(searching)$('results').replaceChildren(node('div','loadingtext spinning',t('searching')));else $('results').replaceChildren(node('div',loadError?'note':'empty',t(loadError?'retry':'initial')));
}
$('language').onchange=e=>setLanguage(e.target.value);
function error(){loadError=true;status('loadFailure','error');$('loadingHint').textContent=t('browser');$('results').replaceChildren(node('div','note',t('retry')))}
function searchNow(q){if(!ready)return;$('query').value=q;showPage('search');let query=q.trim();if(!query)return;lastSearch=++seq;latest=null;answerCache=null;answerRequest=null;searchChoice={provider:chosenProvider(),language:lang};searching=true;$('searchBtn').disabled=true;$('results').replaceChildren(node('div','loadingtext spinning',t('searching')));worker.postMessage({type:'search',id:lastSearch,query,method:$('method').value,group:$('group').value,k:Number($('count').value)})}
$('queryForm').onsubmit=e=>{e.preventDefault();searchNow($('query').value)};
function originalDetails(h,label=t('original')){
 let det=node('details');let evidence=node('div','original-evidence');evidence.setAttribute('dir','auto');
 evidence.append(node('h3','official-name',h.title),node('p','section',h.section||''),node('p','textbody',h.text||''));
 det.append(node('summary','',label),evidence,link(h.url,t('openSite')));return det
}
function sourceCard(h,rankLabel=true){let d=node('article','source');if(rankLabel)d.append(node('span','rank',h.rank!==null&&h.rank!==undefined?t('source')+' '+h.rank:t('sourceSection')));
 let display=titleFor(h.title);d.append(node('h3','',display));if(lang==='en')d.append(node('div','section',h.section));
 d.append(originalDetails(h));let f=node('div','footer');if(typeof h.score==='number')f.append(node('span','',t('score')+': '+h.score.toFixed(5)));if(h.trace&&Object.keys(h.trace).length)f.append(node('span','',Object.entries(h.trace).map(([k,v])=>(k==='BM25'?'BM25':t('titleNgram'))+' · '+t('rank')+' '+fmt(v)).join(' · ')));d.append(f);return d}
function topicAnswer(r){let box=node('div','answer');box.append(node('div','type',t('offlineAnswer')),node('h2','',topicTitle(r.answer.id)));
 r.answer.refs.forEach((ref,j)=>{let txt=translatedAnswer(ref,r,j);let p=node('p','',txt||t('review'));p.append(node('span','ref',' ['+ref.source.rank+']'));box.append(p,originalDetails(ref.source,'['+ref.source.rank+'] '+t('original')))});box.append(node('div','hint',t('topicNote')));return box}
function download(r){let s=t('brand')+' — '+t('search')+'\n'+t('question')+': '+r.query+'\n\n';if(answerCache?.r===r&&answerCache.language===lang&&answerCache.provider===chosenProvider()&&answerCache.data.answer){s+=providerName(answerCache.provider)+' — '+t('providerAsk')+'\n'+answerCache.data.answer+'\n'+t('cloudDisclaimer')+'\n';for(let h of answerCache.data.sources||[])s+='['+h.rank+'] '+h.title+' | '+h.section+'\n'+h.text+'\n'+h.url+'\n\n'}if(r.answer)r.answer.refs.forEach((ref,j)=>s+=(translatedAnswer(ref,r,j)||t('review'))+' ['+ref.source.rank+']\n'+t('original')+': '+ref.source.title+' | '+ref.source.section+'\n'+ref.source.url+'\n\n');r.hits.forEach(h=>s+='[S'+h.rank+'] '+t('official')+': '+h.title+' | '+h.section+'\n'+h.text+'\n'+h.url+'\n\n');let a=node('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}));a.download='qanoon-search-'+lang+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const cloudStatuses={insufficient:'cloudInsufficient',out_of_scope:'cloudScope',clarify:'cloudClarify',api_auth:'cloudAuth',api_quota:'cloudQuota',api_model:'cloudModel',missing_key:'providerKey',dependencies:'providerDeps',busy:'cloudBusy',invalid_output:'cloudInvalid',citation_failed:'cloudInvalid',language_failed:'cloudInvalid'};
function aiBox(r){
 let p=chosenProvider();if(p==='offline')return null;
 let box=node('div','answer cloud-answer');box.append(node('div','type',providerName(p)),node('h2','',t('providerAsk')));
 if(!providerAvailable(p)){box.append(node('p','note',t(providerStatus(p))));return box}
 let active=answerRequest&&answerRequest.r===r&&answerRequest.provider===p&&answerRequest.language===lang;
 let cached=answerCache&&answerCache.r===r&&answerCache.provider===p&&answerCache.language===lang?answerCache.data:null;
 if(active||answerRequest){box.append(node('p','loadingtext spinning',t('cloudWorking')));return box}
 if(cached){
   if(cached.answer){box.append(node('p','ai-prose',cached.answer),node('p','hint',t('cloudDisclaimer')))}
   else box.append(node('p','note',t(cloudStatuses[cached.status]||'aiUnavailable')));
   if(cached.search_query){let d=node('details','audit');d.append(node('summary','',t('cloudRewrite')),node('p','original-evidence',cached.search_query));box.append(d)}
   if(cached.sources?.length){box.append(node('h3','',t(cached.answer?'cloudEvidence':'cloudRetrieved')));for(let h of cached.sources){let d=node('details','cloud-source');let title=titleFor(h.title,h.title);d.append(node('summary','', '['+h.rank+'] '+title+' · '+h.section),node('p','original-evidence',h.title+' | '+h.section+'\n'+h.text),link(h.url,t('openSite')));box.append(d)}}
   if(cached.answer)return box;
 }
 box.append(node('p','fine',t(p==='local'?'generateHint':'providerHint')),btn(t('cloudRetry'),()=>generate(r,p,lang),'primary'));
 return box;
}
async function generate(r,provider,requested){
 if(!providerAvailable(provider)||provider==='offline'||latest!==r||answerRequest)return;
 let request={r,provider,language:requested};answerRequest=request;answerCache=null;render(r);
 try{
  let res=await fetch('/api/explain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:provider==='local'?(r.searchQuery||r.query):r.query,method:r.method,language:requested,provider}),signal:AbortSignal.timeout(330000)});
  if(!res.ok)throw Error();
  let x=await res.json();
  if(x.language!==requested||x.provider!==provider)throw Error();
  if(answerRequest===request&&latest===r)answerCache={...request,data:x};
 }catch{if(answerRequest===request&&latest===r)answerCache={...request,data:{status:'provider_error',answer:null,sources:[]}}}
 finally{if(answerRequest===request){answerRequest=null;if(latest===r)render(r)}}
}
function onSearchResult(r){render(r);const c=searchChoice;searchChoice=null;if(c&&c.provider!=='offline'&&c.provider===chosenProvider()&&c.language===lang&&providerAvailable(c.provider))generate(r,c.provider,c.language)}
function render(r){latest=r;searching=false;$('searchBtn').disabled=false;let root=$('results');root.replaceChildren();
 let ai=aiBox(r);if(ai)root.append(ai,node('p','fine',t('cloudFallback')));
 if(r.answer)root.append(topicAnswer(r));else {let b=node('div','answer');b.append(node('div','type',t('answerStatus')),node('h2','',t('answer')),node('p','',t(messages[r.scope]?r.scope:'review')));root.append(b)}
 if(r.conversion?.used&&r.scope!=='urduUnknown')root.append(node('div','note',t('urduPartial')));

 let ar=node('details','audit');ar.append(node('summary','',t('audit')),node('p','fine',t('auditNote')));for(let [key,value] of [['normalized',r.audit.normalized],['englishTerms',r.audit.english_expansion],['expanded',r.audit.robust_expansion]]) {ar.append(node('p','',t(key)));let pre=node('pre','original-evidence',value||'—');ar.append(pre)}
 if(r.conversion?.used)ar.append(node('p','',t('converted')),node('pre','original-evidence',r.searchQuery||'—'));root.append(ar);
 let h=node('div','rowhead');h.append(node('h2','',t('ranked')),btn(t('save'),()=>download(r)));root.append(h,node('p','fine',fmt(r.hits.length)+' '+t('rankedNote')));
 if(['unclear','province'].includes(r.scope))root.append(node('div','note',t('irrelevant')));r.hits.forEach(h=>root.append(sourceCard(h)));
}
function renderLaws(){let f=$('lawFilter').value.toLowerCase(),list=laws.filter(l=>l.title.toLowerCase().includes(f)||titleFor(l.title,'').toLowerCase().includes(f));$('lawCount').textContent=fmt(list.length)+' '+t('matching');let el=$('lawList');el.replaceChildren();list.slice(0,160).forEach(l=>{let title=titleFor(l.title,'');let b=btn(title||l.title,()=>{selectedLaw=l;lawStart=0;$('sectionFilter').value='';renderLaws();fetchLaw()},'lawbtn'+(selectedLaw?.id===l.id?' selected':''));if(!title&&lang!=='en')b.setAttribute('dir','auto');b.append(node('small','',fmt(l.count)+' '+t('indexed')));el.append(b)});if(list.length>160)el.append(node('p','hint',t('first')))}
$('lawFilter').oninput=renderLaws;$('sectionFilter').oninput=()=>{lawStart=0;fetchLaw()};
function renderSelectedLaw(){if(!selectedLaw)return;$('lawTitle').textContent=titleFor(selectedLaw.title);$('lawInfo').textContent=fmt(selectedLaw.count)+' '+t('indexed');$('sectionFilter').classList.remove('hide');let de=node('details');de.append(node('summary','',t('originalDisclosure')),node('p','original-evidence',selectedLaw.title),link(selectedLaw.url,t('openSite')));$('lawSource').replaceChildren(de)}
function fetchLaw(){if(!selectedLaw||!ready)return;latestLaw=null;renderSelectedLaw();lastLaw=++seq;$('lawSections').replaceChildren(node('p','loadingtext spinning',t('loadingSections')));worker.postMessage({type:'law',id:lastLaw,law:selectedLaw.id,filter:$('sectionFilter').value,start:lawStart})}
function showLaw(r){latestLaw=r;$('lawSections').replaceChildren(...r.rows.map(h=>sourceCard(h,false)));if(!r.rows.length)$('lawSections').append(node('p','empty',t('noSections')));let p=$('lawPager');p.replaceChildren(node('span','fine',r.total?(fmt(lawStart+1)+'–'+fmt(Math.min(lawStart+30,r.total))+' '+t('of')+' '+fmt(r.total)):'0 '+t('section')));if(lawStart>0)p.append(btn(t('previous'),()=>{lawStart=Math.max(0,lawStart-30);fetchLaw()}));if(lawStart+30<r.total)p.append(btn(t('next'),()=>{lawStart+=30;fetchLaw()}))}
function bar(label,v,best){let line=node('div','barline'),base=node('div','barbase'),fill=node('div','barfill'+(best?' best':''));fill.style.width=v*100+'%';base.append(fill);line.append(node('span','',label),base,node('b','',(v*100).toFixed(2)+'%'));return line}
function renderResearch(){$('chart').replaceChildren();$('styles').replaceChildren();let map={bm25_raw:'raw',bm25_normalized:'norm',bm25_expanded:'expand',qanoon_sparse_section_rrf:'fusion'};for(let m of metrics)$('chart').append(bar(t(map[m.method]),m.hit_at_10,m.method==='qanoon_sparse_section_rrf'));let s=styles.find(x=>x.method==='qanoon_sparse_section_rrf');if(s)for(let [key,title] of [['english','english'],['roman_urdu','roman'],['informal_roman_urdu','informal'],['code_switched','mixed']])$('styles').append(bar(t(title),s[key],true))}
async function checkBackend(){if(!/^https?:$/.test(location.protocol))return;try{let r=await fetch('/api/status',{signal:AbortSignal.timeout(3000)});if(r.ok){let x=await r.json();serverConnected=x.service==='qanoon-local'&&x.multilingual===true;backend=serverConnected&&x.generator_available;providers=serverConnected?x.providers||{}:{};backendKey=serverConnected?'backendOn':'backendOff';$('backendInfo').textContent=t(backendKey);updateProvider();if(latest)render(latest)}}catch{}}
function boot(){setLanguage('en');if(typeof Worker==='undefined'||typeof DecompressionStream==='undefined'){error();return}
 try{let blob=new Blob([$ ('workerCode').textContent],{type:'text/javascript'});worker=new Worker(URL.createObjectURL(blob));worker.onmessage=e=>{let r=e.data;if(r.type==='ready'){ready=true;laws=r.laws;stats=r.stats;topicList=r.topics;metrics=r.metrics;styles=r.styles;status('ready');$('searchBtn').disabled=false;setLanguage(lang);checkBackend()}else if(r.type==='result'&&r.id===lastSearch)onSearchResult(r);else if(r.type==='law'&&r.id===lastLaw)showLaw(r);else if(r.type==='error'){if(!ready)error();else if(r.id===lastSearch){searching=false;$('searchBtn').disabled=false;$('results').replaceChildren(node('div','note',t('retry')))}else if(r.id===lastLaw)$('lawSections').replaceChildren(node('div','note',t('retry')))}};worker.onerror=()=>error();let data={type:'init'};for(let k of ['meta','bm','title']){let el=$('data-'+k);data[k]=el.textContent.trim();el.remove()}worker.postMessage(data)}catch(e){console.error(e);error()}}
setTimeout(boot,30);
