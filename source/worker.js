// Deterministic limited Urdu-script query conversion. The Latin-script engine is unchanged.
const urPhrases={
'حق معلومات':'right to information','حق مالومات':'right to information','معلومات کا حق':'right to information','سرکاری معلومات':'government information','حکومت سے معلومات':'government information','معلومات تک رسائی':'right to information','آن لائن ہراسانی':'online harassment','ان لائن ہراسانی':'online harassment','سائبر ہراسانی':'cyber harassment','آن لائن دھوکا دہی':'electronic fraud','آن لائن دھوکہ دہی':'electronic fraud','برقی دھوکا دہی':'electronic fraud','برقی دھوکہ دہی':'electronic fraud','آن لائن فراڈ':'online fraud','نکاح کا اندراج':'marriage registration','نکاح کے اندراج':'marriage registration','نکاح نامہ':'nikahnama','شادی کا اندراج':'marriage registration','شادی کے اندراج':'marriage registration','کم از کم اجرت':'minimum wage','کم از کم تنخواہ':'minimum wage','گھریلو کارکن':'domestic worker','گھریلو ملازم':'domestic worker','مفت تعلیم':'free education','تعلیم کا حق':'right to education','کام کی جگہ پر ہراسانی':'workplace harassment','کام کی جگہ ہراسانی':'workplace harassment','دفتر میں ہراسانی':'workplace harassment','قانونی معاہدے':'valid contract','قانونی معاہدہ':'valid contract','معاہدے کی شرائط':'valid contract','ماحول کا تحفظ':'environmental protection','فضائی آلودگی':'air pollution','ووٹ کا حق':'vote ka haq','ووٹ دینے':'vote dene','ووٹ کا اندراج':'voter enrolment','ووٹ کے اندراج':'voter enrolment','ووٹر کا اندراج':'voter enrolment','شادی کی قانونی عمر':'marriage age','شادی کی عمر':'marriage age','نکاح کی عمر':'marriage age','کم عمری کی شادی':'child marriage','آزادی اظہار':'freedom of speech','آزادیٔ اظہار':'freedom of speech','اظہار کی آزادی':'freedom of speech','حق تصنیف':'copyright','حق اشاعت':'copyright','کاپی رائٹ':'copyright','عورتوں کے حقوق':'women rights','خواتین کے حقوق':'women rights','شہریوں کی مساوات':'equality of citizens','شہریوں کی برابری':'equality of citizens','بچوں کی مزدوری':'child labour','بچوں سے مزدوری':'child labour','بچوں کی مشقت':'child labour','سرکاری ملازم کی بدعنوانی':'public servant corruption','تحفظ صارفین':'consumer protection','صارفین کے حقوق':'consumer rights','صارف کے حقوق':'consumer rights','قابل ضمانت جرم':'bailable offence','قابل ضمانت جرائم':'bailable offence','تعزیرات پاکستان':'Pakistan Penal Code','ضابطہ فوجداری':'CrPC','قتل عمد':'qatl i amd','قتلِ عمد':'qatl i amd','اسلام آباد':'Islamabad','خیبر پختونخوا':'khyber pakhtunkhwa','آزاد کشمیر':'azad kashmir','گلگت بلتستان':'gilgit baltistan','قانون پاکستان':'Pakistan law','پاکستان کا آئین':'Constitution of Pakistan'
};
const urWords={'چوری':'theft','چور':'theft','سزا':'punishment','جرمانہ':'fine','قید':'imprisonment','طلاق':'divorce','خلع':'khula','نکاح':'marriage','شادی':'marriage','اندراج':'registration','اجرت':'wage','تنخواہ':'salary','تعلیم':'education','ہراسانی':'harassment','دھوکا':'fraud','دھوکہ':'fraud','فراڈ':'fraud','معاہدہ':'contract agreement','معاہدے':'contract agreement','ماحول':'environment','آلودگی':'pollution','ووٹر':'voter','ووٹ':'vote dene','انتخابات':'election','بدعنوانی':'corruption','رشوت':'bribery','صارفین':'consumer rights','صارف':'consumer','ضمانت':'bail','ضامن':'surety','قتل':'murder','دفعہ':'section','دفعات':'sections','شق':'article','آرٹیکل':'article','قانون':'law','قوانین':'laws','قانونی':'legal','حقوق':'rights','حق':'right','معلومات':'information','پاکستان':'Pakistan','آئین':'Constitution','حکومت':'government','درخواست':'request','شکایت':'complaint','مقدمہ':'case','عدالت':'court','وراثت':'inheritance','جائیداد':'property','کرایہ':'rent','ملازمت':'employment','مزدوری':'labour','بچے':'children','بچوں':'children','خواتین':'women','عورتوں':'women','پاسپورٹ':'passport','شہریت':'citizenship','ٹیکس':'tax','صحت':'health','گرفتاری':'arrest','پنجاب':'punjab','سندھ':'sindh','بلوچستان':'balochistan','شناختی':'identity','رجسٹریشن':'registration','پولیس':'police','ملزم':'accused'};
const urStop=new Set('کا کی کے میں پر کو سے اور یا ہے ہیں تھا تھے کیا کیسے کتنی کتنا کتنے کون کونسا کونسی کون سے جو یہ وہ اس ان ایک لیے لئے بتائیں بتاؤ کریں کرنا ہوتی ہوتا ہو ہوگی ہوگی ہونی چاہیے چاہئے مجھے بارے متعلق تک نہ نہیں کب کہاں مہربانی طریقہ طریقے مطابق ملے ملتی سکتے سکتا سکتی اپنا اپنے اپنی میرے میری میرا حاصل حصول کریں ہوگی کیا ہیں کیاہے بتا دیں بارے لیے براہ کرم شرائط'.split(' '));
function urNorm(s){return s.normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200c\u200d]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹٠-٩]/g,x=>String(x.charCodeAt(0)&15)).replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
const phraseList=Object.entries(urPhrases).map(([k,v])=>[urNorm(k).split(' '),v]).sort((a,b)=>b[0].length-a[0].length);
function convertUrdu(s){if(!/[\u0600-\u06ff]/.test(s))return {query:s,used:false,unknown:[]};let words=urNorm(s).split(/\s+/).filter(Boolean),out=[],unknown=[],matched=0;
for(let i=0;i<words.length;){let part=phraseList.find(([p])=>p.every((x,j)=>words[i+j]===x));if(part){out.push(part[1]);matched++;i+=part[0].length;continue}let w=words[i++];if(Object.prototype.hasOwnProperty.call(urWords,w)){out.push(urWords[w]);matched++}else if(urStop.has(w)){}else if(!/[\u0600-\u06ff]/.test(w)){out.push(w);if(/[a-z]/i.test(w))matched++}else unknown.push(w)}
return {query:out.join(' '),used:true,unknown,matched}}

let M,B,T,common,allDict,ambig,stop,cues,provinces,groupsByLaw;
const tok=s=>String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
const uniq=a=>[...new Set(a)]; const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const split=s=>String(s).trim().split(/\s+/).filter(Boolean);
const normalizeSpaces=s=>String(s).trim().replace(/\s+/g,' ');
async function unzip(s){
 let raw;
 if(typeof Uint8Array.fromBase64==='function')raw=Uint8Array.fromBase64(s);
 else {raw=new Uint8Array(Math.floor(s.length*3/4));let pos=0;for(let i=0;i<s.length;i+=65536){let p=atob(s.slice(i,i+65536));for(let j=0;j<p.length;j++)raw[pos++]=p.charCodeAt(j)}raw=raw.subarray(0,pos)}
 return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function postings(buf){let h=new Uint32Array(buf,0,2);let n=h[0],m=h[1];return {ptr:new Uint32Array(buf,8,n),idx:new Uint32Array(buf,8+n*4,m),val:new Float32Array(buf,8+(n+m)*4,m)}}
function lcsRatio(a,b){let v=new Uint16Array(b.length+1);for(let i=0;i<a.length;i++){let prev=0;for(let j=0;j<b.length;j++){let old=v[j+1];v[j+1]=a[i]===b[j]?prev+1:Math.max(v[j],old);prev=old}}return 200*v[b.length]/(a.length+b.length)}
function audit(query){
 let original=normalizeSpaces(query),ts=tok(original),roman=ts.some(t=>own(M.variants,t)&&!ambig.has(t));
 let norm=ts.map(t=>own(M.variants,t)&&(!ambig.has(t)||roman)?M.variants[t]:t),exp=[],gloss=[],add=[],suggestions=[];
 for(let t of norm){if(own(M.terms,t))exp.push(...split(M.terms[t]));else if(roman&&!stop.has(t)&&own(M.gloss,t)&&gloss.length<4)gloss.push(M.gloss[t])}
 for(let t of ts){if(!roman||!(/^[a-z]{5,}$/).test(t)||own(M.variants,t)||own(M.terms,t)||allDict.has(t)||common.has(t))continue;
 let matches=M.fuzzy_keys.map((k,i)=>[k,lcsRatio(t,k),i]).filter(x=>x[1]>=85).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,10), best=new Map();
 for(let [form,score] of matches){let c=M.variants[form];best.set(c,Math.max(best.get(c)||0,score))}
 let ranks=[...best].sort((a,b)=>b[1]-a[1]);if(ranks.length&&ranks[0][1]>=90&&(ranks.length===1||ranks[0][1]-ranks[1][1]>=5)&&own(M.terms,ranks[0][0])){let [c,s]=ranks[0];add.push(c,...tok(M.terms[c]));suggestions.push({observed:t,candidate:c,similarity:Math.round(s*10)/10})}}
 let expanded=uniq([...norm,...exp,...gloss.flatMap(tok)]).join(' ');
 return {original,normalized:norm.join(' '),english_expansion:uniq(exp).join(' '),expanded,robust_expansion:uniq([...ts,...tok(expanded),...add]).join(' '),changes:ts.flatMap((t,i)=>t!==norm[i]?[[t,norm[i]]]:[]),suggestions,roman};
}
function top(scores,k,rep=null){let arr=[];for(let i=0;i<scores.length;i++)if(scores[i]>0)arr.push([rep?rep[i]:i,scores[i],i]);arr.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);return arr.slice(0,k)}
function sparseRank(index,vocab,terms,n,k,rep=null){
 let s=new Float32Array(n),pairs=[...terms].filter(x=>own(vocab,x[0])).map(([t,w])=>[vocab[t],w]).sort((a,b)=>a[0]-b[0]);
 for(let [t,w] of pairs)for(let j=index.ptr[t];j<index.ptr[t+1];j++){let i=index.idx[j];s[i]=Math.fround(s[i]+Math.fround(index.val[j]*w))}
 return top(s,k,rep)
}
function bm(q,k){let ts=uniq(String(q).toLowerCase().match(/[\p{L}\p{N}_]+/gu)||[]);return sparseRank(B,M.bm_vocab,ts.map(t=>[t,1]),M.docs.length,k)}
function title(q,k){let c=new Map();for(let w of split(q.toLowerCase())){w=' '+w+' ';for(let n=3;n<=5;n++){let i=0;do{let g=w.slice(i,i+n);if(own(M.title_vocab,g))c.set(g,(c.get(g)||0)+1);i++}while(i+n<=w.length);if(i===1)break}}
 let terms=[...c].map(([g,n])=>[g,Math.fround((1+Math.log(n))*M.title_idf[M.title_vocab[g]])]);let norm=Math.sqrt(terms.reduce((a,v)=>a+v[1]*v[1],0))||1;return sparseRank(T,M.title_vocab,terms.map(([g,v])=>[g,Math.fround(v/norm)]),M.reps.length,k,M.reps)}
function distinct(list,k,field=1){let seen=new Set(),a=[];for(let v of list){let g=M.docs[v[0]][field];if(!seen.has(g)){seen.add(g);a.push(v);if(a.length===k)break}}return a}
function record(i,score,rank,trace={}){let d=M.docs[i],l=M.laws[d[0]];return {id:i,rank,score,law_id:l[3],title:l[0],section:d[2],heading:d[3],text:d[4],url:d[5]||l[1],jurisdiction:l[2],trace}}
function search(query,method,k,group="section"){
 let input=query,conversion=convertUrdu(query);
 if(conversion.used&&!conversion.matched)return {query:input,searchQuery:'',method,audit:audit(''),hits:[],answer:null,scope:'urduUnknown',conversion};
 query=conversion.query;
 let a=audit(query),p=[];
 if(method==='bm25_raw'||method==='bm25_normalized'||method==='bm25_expanded'){let q=method==='bm25_raw'?a.original:method==='bm25_normalized'?a.normalized:a.expanded;p=distinct(bm(q,180),k,group==="law"?0:1).map(([i,s])=>[i,s,{}])}
 else{let map=new Map();for(let [label,ranking,weight] of [['BM25',bm(a.robust_expansion,180),1],['Title n-gram',title(a.robust_expansion,60),.5]]){distinct(ranking,60).forEach(([i],j)=>{let g=M.docs[i][1];if(!map.has(g))map.set(g,{i,s:0,trace:{}});let v=map.get(g);v.s+=weight/(61+j);v.trace[label]=j+1})}
 p=distinct([...map.values()].sort((a,b)=>b.s-a.s||a.i-b.i).map(x=>[x.i,x.s,x.trace]),k,group==="law"?0:1)}
 let hits=p.map(([i,s,t],j)=>record(i,s,j+1,t));let q=uniq([...tok(query),...tok(a.normalized)]);
 let topic=null, matched=0;
 // Explicit topic-specific lookup is separate from general ranking; no broad word-only guess when multiple topics tie.
 let hay=' '+tok(query).join(' ')+' '+a.normalized+' ';
 for(let t of M.topics){let n=0;for(let al of t.aliases)if(hay.includes(' '+al+' '))n=Math.max(n,al.split(' ').length*100+al.length);if(n>matched){topic=t;matched=n}else if(n&&n===matched){topic=null}}
 if(q.some(t=>provinces.has(t)))topic=null;
 let scope=q.some(t=>provinces.has(t))?'province':q.length<2?'clarify':!hits.length?'none':!q.some(t=>cues.has(t))&&!topic?'unclear':'review';
 let answer=topic&&scope!=='province'?{id:topic.id,topic:topic.title,refs:topic.refs.map((r,j)=>({answer:r.answer,source:record(r.doc,null,'C'+(j+1))}))}:null;
 return {query:input,searchQuery:query,method,audit:a,hits,answer,scope,conversion};
}
async function handle(data,send){
 if(data.type==='init'){let [mb,bb,tb]=await Promise.all([unzip(data.meta),unzip(data.bm),unzip(data.title)]);M=JSON.parse(new TextDecoder().decode(mb));M.topics.find(x=>x.id==='nikah')?.aliases.push('nikah ki registration');B=postings(bb);T=postings(tb);common=new Set(M.common);allDict=new Set(M.all_dict);ambig=new Set(M.ambig);stop=new Set(M.stop);cues=new Set(M.cues);provinces=new Set(M.provinces);
 groupsByLaw=Array.from({length:M.laws.length},()=>[]);for(let i of M.reps)groupsByLaw[M.docs[i][0]].push(i);
 // Exact section-ID lexical tie: browser uses compact integer group index tie instead of original opaque id. Measured independently.
 send({type:'ready',stats:M.stats,topics:M.topics.map(({id,title,example})=>({id,title,example})),laws:M.laws.map((x,i)=>({id:i,title:x[0],url:x[1],count:groupsByLaw[i].length})),metrics:M.metrics,styles:M.styles});
 }else if(data.type==='search')send({type:'result',id:data.id,...search(data.query,data.method,data.k,data.group)});
 else if(data.type==='law'){let all=groupsByLaw[data.law]||[],filter=String(data.filter||'').toLowerCase().trim();if(filter)all=all.filter(i=>[M.docs[i][2],M.docs[i][3]].some(s=>s.toLowerCase().includes(filter)));let start=Math.max(0,data.start||0);send({type:'law',id:data.id,total:all.length,rows:all.slice(start,start+30).map(i=>record(i,null,null))})}
}
if(typeof self!=='undefined')self.onmessage=async e=>{try{await handle(e.data,x=>self.postMessage(x))}catch(err){self.postMessage({type:'error',id:e.data?.id,message:String(err.message||err)})}};
if(typeof module!=='undefined')module.exports={handle};
