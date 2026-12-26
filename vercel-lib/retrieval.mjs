// Reuse the original browser-side retrieval engine and byte-identical index.
import fs from 'node:fs/promises';
import path from 'node:path';
import worker from '../source/worker.js';
let initialized;
async function initialize(){
  if(!initialized){
    initialized=(async()=>{
      const file=path.join(process.cwd(),'Qanoon_AI_Multilingual.html');
      const html=await fs.readFile(file,'utf8');
      const data={type:'init'};
      for (const name of ['meta','bm','title']){
        const marker='<script id="data-'+name+'" type="application/octet-stream">';
        const i=html.indexOf(marker);
        const j=html.indexOf('</script>',i+marker.length);
        if(i<0||j<0)throw Error('Missing index');
        data[name]=html.slice(i+marker.length,j);
      }
      await worker.handle(data,()=>{});
    })();
    initialized.catch(()=>{initialized=undefined});
  }
  return initialized;
}
export async function retrieve(query,method) {
  await initialize();
  let result;
  await worker.handle({type:'search',query,method,k:8,group:'section'},x=>result=x);
  return result.hits;
}
