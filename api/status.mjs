import {MODELS,accessConfigured,configured,modelName,json} from '../vercel-lib/config.mjs';
// Compatibility marker for the existing GUI, not an indication of localhost.
export default {fetch(request) {
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  return json({service:'qanoon-local',multilingual:true,generator_available:false,hosted:true,access_configured:accessConfigured(),
    providers:Object.fromEntries(Object.keys(MODELS).map(p=>[p,{configured:configured(p),available:configured(p)&&accessConfigured(),model:modelName(p)}]))});
}};
