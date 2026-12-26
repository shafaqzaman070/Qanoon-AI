// Builds only the public website into public/. The private dataset ZIP,
// notebook, API keys, and Python files are never copied into public/.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
let html=fs.readFileSync(path.join(root,'Qanoon_AI_Multilingual.html'),'utf8');
function replace(old,next){
 if(!html.includes(old))throw Error('This add-on requires the exact Gemini+Grok project HTML. Missing marker: '+old.slice(0,100));
 html=html.replace(old,next);
}
replace('<option value="local" data-i="localOption">Local Qwen</option>','');
replace('<div id="providerPrivacy" class="hint"></div>', '<div id="hostAccess" class="providerbar hide"><label for="accessCode" data-i="hostAccess">Demo access code</label><input id="accessCode" type="password" autocomplete="off" maxlength="256" style="padding:8px;border:1px solid #d4dfd5;border-radius:8px" data-placeholder="hostAccessHint"></div><div id="providerPrivacy" class="hint"></div>');
const marker="const $=id=>document.getElementById(id);";
replace(marker,`Object.assign(messages,{
 hostAccess:['Demo access code','Demo ka rasai code','ڈیمو کا رسائی کوڈ'],
 hostAccessHint:['Enter the code shared by the project owner','Mansoobay ke malik ka diya hua code','منصوبے کے مالک کا دیا ہوا کوڈ'],
 hostAccessFail:['Enter the correct demo access code and request the answer again.','Durust demo code likhein aur dobara jawab mangwayein.','درست ڈیمو کوڈ لکھیں اور دوبارہ جواب طلب کریں۔'],
 hostAccessMissing:['Project owner must configure QANOON_ACCESS_CODE in Vercel.','Malik Vercel mein QANOON_ACCESS_CODE set kare.','مالک Vercel میں QANOON_ACCESS_CODE ترتیب دے۔'],
 hostKey:['Project owner must configure the API key in Vercel.','Malik Vercel mein API key set kare.','مالک Vercel میں API کلید ترتیب دے۔'],
 hostServer:['The hosted API is unavailable.','Online API dastiyab nahi.','آن لائن API دستیاب نہیں۔'],
 hostConnected:['Hosted API connected. AI answers require a demo access code.','Online API juda hai. AI jawab ke liye demo code chahiye.','آن لائن API منسلک ہے۔ مصنوعی ذہانت کے جوابات کے لیے ڈیمو کوڈ درکار ہے۔']
});
${marker}`);
replace("let serverConnected=false,providers={},answerRequest=null,searchChoice=null,answerCache=null;","let serverConnected=false,providers={},answerRequest=null,searchChoice=null,answerCache=null,hostAccessReady=false;");
replace("!serverConnected?'providerServer':p==='local'?(backend?'providerReady':'providerLocalDeps'):!providers[p]?.configured?'providerKey':!providers[p]?.available?'providerDeps':'providerReady'","!serverConnected?'hostServer':!hostAccessReady?'hostAccessMissing':!providers[p]?.configured?'hostKey':!providers[p]?.available?'hostServer':'providerReady'");
replace("function updateProvider(){let p=chosenProvider();","function updateProvider(){let p=chosenProvider();$('hostAccess').classList.toggle('hide',p==='offline');");
replace("const cloudStatuses={","const cloudStatuses={access_denied:'hostAccessFail',access_unconfigured:'hostAccessMissing',");
replace("missing_key:'providerKey'","missing_key:'hostKey'");
replace("headers:{'Content-Type':'application/json'},body:JSON.stringify({query:","headers:{'Content-Type':'application/json','X-Qanoon-Access-Code':$('accessCode').value},body:JSON.stringify({query:");
replace("backendKey=serverConnected?'backendOn':'backendOff'","hostAccessReady=!!x.access_configured;backendKey=serverConnected?'hostConnected':'hostServer'");
replace("['Offline mode','Baghair internet ka tareeqa','بغیر انٹرنیٹ کا طریقہ']","['Offline retrieval','Baghair AI talash','بغیر مصنوعی ذہانت تلاش']");
fs.mkdirSync(path.join(root,'public'),{recursive:true});
fs.writeFileSync(path.join(root,'public','index.html'),html);
console.log('Built public/index.html:',Buffer.byteLength(html),'bytes');
