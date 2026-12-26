export const MODELS={
  gemini:{key:'GEMINI_API_KEY',model:'GEMINI_MODEL',fallback:'gemini-helium'},
  grok:{key:'XAI_API_KEY',model:'XAI_MODEL',fallback:'grok-4.7'}
};
export const accessCode=()=>process.env.QANOON_ACCESS_CODE||'';
export const accessConfigured=()=>accessCode().length>=12;
export const configured=p=>!!process.env[MODELS[p].key]?.trim();
export const modelName=p=>process.env[MODELS[p].model]?.trim()||MODELS[p].fallback;
export const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
