# Qanoon AI — deploy from GitHub to Vercel

This small add-on is for the **Qanoon_AI_Gemini_Grok_Project** folder previously delivered. It does not replace the dataset, Kaggle notebook, original HTML, original Python server or research results. It uses the existing browser retrieval worker and embedded index on Vercel's Node.js runtime, so no heavy Python libraries or local server are needed in the hosted deployment.

## 1. GitHub Desktop

1. Extract the original Gemini + Grok project.
2. Extract this add-on into the same project folder (merge directories and replace .gitignore if asked). Do not place the entire add-on folder inside the project.
3. Copy/merge the project contents into the existing GitHub repository's root. At root there must be Qanoon_AI_Multilingual.html, package.json, vercel.json, deploy-vercel.cjs, api/, vercel-lib/, source/, data/, and notebook/. If GitHub already contains a different version, use the matching Gemini+Grok version first.
4. DO NOT copy .env, .env.tmp, .venv, .qanoon_cache, __pycache__, node_modules, public, or any API keys. Review changes. .gitignore does not remove previously tracked secrets; if you ever committed a real key, revoke/rotate it.
5. In GitHub Desktop choose Changes, summary "Add Qanoon AI hosted deployment", Commit to main, Push origin (or Publish repository if the repo has never been published). The 87 MB HTML exceeds the GitHub browser uploader limit but is below GitHub Desktop's 100 MiB single file limit. Do not commit a duplicate complete package ZIP. Verify on github.com.

## 2. Vercel

1. Open https://vercel.com/new and sign in with GitHub. Authorize the repository if it is not visible.
2. Import the Qanoon-AI repository. Choose the root containing vercel.json. If asked, choose Framework Preset **Other** and Node.js **24.x**. Build settings from vercel.json are Build Command: node deploy-vercel.cjs and Output Directory: public. No package dependencies are needed. Use Git import, not the CLI, because your complete source folder is larger than the Hobby CLI upload allowance.
3. Under Environment Variables, add private server variables:

   - GEMINI_API_KEY = your own Gemini API key (optional)
   - XAI_API_KEY = your own Grok API key (optional)
   - QANOON_ACCESS_CODE = choose a strong private demo access code **at least 12 characters** (recommend 20+ random letters/numbers). Share this code privately only with your group/teacher, not the API keys.

   If needed, custom model names GEMINI_MODEL and XAI_MODEL override the existing defaults gemini-helium and grok-4.7. Select the production environment. Do not prefix keys with PUBLIC_ or NEXT_PUBLIC_.
4. Select Deploy. Wait for a successful deployment. Click Visit to open the generated .vercel.app URL. If variables changed after deployment, redeploy.
5. Select a language and Gemini or Grok, enter the demo access code in the page, search. Unrelated or unsupported questions should not produce an invented answer. Offline search is visible to anyone with the URL and does not require a code.

Only the generated public/index.html is served as a static asset. The API reads the original index on the server and uses the provider keys only in outbound authorization headers. The same original corpus/index is used. The Kaggle notebook and original dataset stay in GitHub, not in the public website directory.

## Limitations and safety

- The hosted backend reuses the original JavaScript retrieval worker (same embedded BM25/title matching data, not the Python ranker); original notebook evaluation remains unchanged. No local Qwen on Vercel.
- The browser sends the query and demo code over HTTPS to your server, and the server sends query/evidence to the selected provider. Never enter confidential case details or personal information.
- For a student demonstration only. The demo code protects paid generation; it is not account authentication, and the in-memory 8 calls/minute and 2 concurrent calls limits apply per function instance only, not globally. Set strict spending/usage limits on your API provider accounts, rotate the demo code as needed, and do not share it publicly. Public production deployment needs stronger auth and distributed usage controls.
- Initial server index loading may take several seconds and API calls depend on provider network/access. Vercel Hobby function max duration is set to 300 seconds; a low-resource or incompatible plan may fail.
- Real Vercel deployment, API credentials and live generation were not tested here. See local tests. No legal accuracy guarantee; snapshot may omit current amendments and provincial laws. If Vercel fails, inspect deployment logs and send the exact error (without API keys).
