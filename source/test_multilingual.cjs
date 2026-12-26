const fs=require('fs'),vm=require('vm'),assert=require('assert'),{handle}=require('./worker.js');
const topicInfo=vm.runInNewContext(fs.readFileSync(__dirname+'/topics.js','utf8')+'\ntopicInfo');
const messages=vm.runInNewContext(fs.readFileSync(__dirname+'/strings.js','utf8')+'\nmessages');
(async()=>{
let d={type:'init'};for(let f of ['meta','bm','title'])d[f]=fs.readFileSync(__dirname+'/'+f+'.gz').toString('base64');
let ready;await handle(d,x=>ready=x);
assert.equal(ready.stats.laws,970);assert.equal(ready.topics.length,21);
for(let [id,info] of Object.entries(topicInfo)){
 for(let i=0;i<3;i++){
  let r;await handle({type:'search',query:info.q[i],method:'qanoon_sparse_section_rrf',k:5},x=>r=x);
  if(r.answer?.id!==id){console.log('FAIL',id,i,info.q[i],r.answer?.id,r.scope,r.searchQuery);process.exitCode=1}
  else {assert.equal(r.answer.refs.length,info.a.length);assert(r.answer.refs.every(x=>x.source.text));console.log('PASS',id,['en','roman','ur'][i],r.hits.length)}
 }
}
for(let q of ['biryani kaise banate hain','بریانی کیسے بناتے ہیں','پنجاب میں نکاح کی عمر']){let r;await handle({type:'search',query:q,method:'qanoon_sparse_section_rrf',k:5},x=>r=x);assert(!r.answer);console.log('safe limitation',q,r.scope)}
assert(Object.values(messages).every(v=>v.length===3&&v.every(t=>t.length>0)));console.log('Localized strings:',Object.keys(messages).length)
})().catch(e=>{console.error(e);process.exitCode=1})
