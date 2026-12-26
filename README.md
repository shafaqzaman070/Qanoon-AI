# Qanoon AI — Gemini + Grok multilingual edition

Information Retrieval final-semester project. Search Pakistani legislation and generate a source-linked research explanation in English, Urdu script or Roman Urdu.

## Start on Windows (recommended)

<<<<<<< HEAD
1. Extract the entire ZIP. Keep the dataset ZIP inside the data folder.
2. Install Python 3.11 or 3.12 from https://www.python.org/downloads/ if Python is not installed.
3. Create your own API key(s): Gemini at https://aistudio.google.com/app/apikey ; Grok at https://console.x.ai/ . Either or both providers can be configured. Check the account's model access, available quota and billing; API calls can cost money.
4. Double-click **START_QANOON_AI.bat**. On the first run it creates a local virtual environment, installs the retrieval dependencies and runs private key setup. Paste each key at the hidden prompt; press Enter to skip an unneeded provider. Nothing is displayed while typing. The local browser page opens at http://127.0.0.1:8765/ (keep the server window open).
5. Wait for the dataset to initialize. Select the language, then Gemini or Grok under **Answer with**, type a legal query, and click Search laws. The first Python retrieval builds the index and may take a minute. Cloud answers also depend on network latency.
6. To change keys, double-click CONFIGURE_API_KEYS.bat and restart the server.

If Windows blocks the batch file, or you prefer CMD, open CMD in this extracted folder and run these commands separately:

    py -m venv .venv
    .venv\Scripts\python.exe -m pip install -r requirements-cloud.txt
    .venv\Scripts\python.exe setup_keys.py
    .venv\Scripts\python.exe server.py

On Linux/macOS, use python3 -m venv .venv and .venv/bin/python instead. You can also supply GEMINI_API_KEY or XAI_API_KEY as environment variables. Keys are NEVER embedded in HTML. setup_keys.py stores secrets in a private local .env file; existing environment variables take precedence. .env is listed in .gitignore. Never email, commit, upload or share .env. If a key is exposed, revoke and replace it through the provider. The .env.example contains no secrets.

The default model IDs are gemini-helium (Gemini Interactions API) and grok-4.7 (Grok Responses API), as documented by the providers when this integration was prepared. If a model is unavailable for your account, edit GEMINI_MODEL or XAI_MODEL in .env to the accessible model ID using the same API family, and restart. Key presence is not proof of successful authentication. No actual keys were provided or tested when packaging.

## How the cloud answer works (RAG)

- Step 1: selected provider interprets English, Roman Urdu variants, mixed input or Urdu-script question, classifies legal intent and generates concise English search terms. No answers are requested at this step.
- Step 2: the original Python retrieval engine searches the verified local dataset ZIP using the selected retrieval method. It obtains up to six candidate passages with overlapping topic terms.
- Step 3: only the question, requested language and exact selected excerpts are sent to the selected provider. It is instructed to respond **only** from these excerpts or decline if insufficient. Web search and external tools are not enabled. Both requests set store=false (provider data-handling policies still apply).
- Step 4: the server checks the returned JSON, source IDs and script, then renders the response, original Act titles, section numbers, excerpts and links from the dataset. It does not verify semantic entailment, Roman Urdu fluency, current law, or legal accuracy.
- Step 5: the offline retrieval results and any prepared summary remain accessible separately. If the cloud model fails, no fabricated replacement answer is generated. Click Request answer to retry or after changing the language/provider. A new search in configured cloud mode normally makes two API requests; out-of-scope or unmatched queries stop early. Changing language alone does not automatically send another request.

Try:
- "chori ki saza kia hy?"
- "What does Pakistan's Constitution say about freedom of speech?"
- "آن لائن ہراسانی کا قانون کیا ہے؟"
- "tankhwa time pe na mily to qanoon kya kehta hai?"
- "How can a tenant understand eviction rules?" (the snapshot may have limited coverage)

The API selector defaults to offline. Choosing a cloud provider and searching transmits your query and retrieved public-law excerpts to that provider. Do NOT enter names, ID numbers, confidential case details, or sensitive information. The server is a local demonstration only, bound to 127.0.0.1. Do not expose this server to the public internet; public deployment requires authentication, abuse controls, secure hosting and secret management.

## Offline mode

Double-click **Qanoon_AI_Multilingual.html** in desktop Chrome/Edge. The complete embedded retrieval index works without Python or internet. The original 21 prepared topics are in all three languages. Other queries return evidence; Urdu-script offline search has a limited phrase dictionary. Gemini/Grok cannot run from a standalone double-clicked HTML or GitHub Pages alone because cloud secrets require the Python backend. Optional local Qwen: install requirements-ai.txt into the environment and choose Local Qwen. It needs model weights and sufficient RAM, and was not live-tested.

## Dataset and research

Same 970 legal instruments, 41,986 article records, 41,927 indexed sections and 56,176 chunks. Dataset, notebook, original evaluation outputs and the original embedded retrieval indexes are preserved. Primarily federal research snapshot, not the complete current law of Pakistan. Some provincial law and amendments may be missing. Official names, legal excerpts, section identifiers, URLs and audit tokens are shown as authentic original data. Treat all answers as educational research drafts, not legal advice. Verify the Act with an official source such as https://pakistancode.gov.pk/.

The original experiment measured Hit@10 72.5% (BM25) vs 91.25% (combined retrieval) on 160 candidate-labeled queries, not accuracy of generated legal answers. No new model accuracy benchmark is claimed.

## Share or update GitHub

Use this complete project folder, not the ZIP nested inside your repository. Copy the newly extracted project contents into your existing Qanoon-AI repository folder, replacing old project files. Do not copy .env, .env.tmp, .qanoon_cache, .venv or Python caches. In GitHub Desktop review the changed files and ensure there are no API keys before committing and pushing. Each group member can configure their own API key and run the server locally. A static HTML can be shared separately for offline search, but not cloud answers.

## Developer tests

Run from this folder:
- python -m unittest discover -s tests -v (real local corpus + mocked Gemini/Grok transport, no API charges)
- python source/extract_data.py
- node source/test_multilingual.cjs
- node source/ui_test.cjs
- node source/test_worker.cjs
- node source/benchmark.cjs
- python source/build.py (rebuild HTML after extracting embedded payloads)

See TEST_RESULTS.md. Windows execution and real cloud model inference have not been tested here.

API documentation: https://aistudio.google.com/docs/text-generation ; https://docs.grok.com/developers/model-capabilities/text/generate-text .
Qanoon AI
=======
To share, send the single HTML file. To change the project, use the complete ZIP. Advanced developer tests: run py source/extract_data.py; node source/test_multilingual.cjs; node source/ui_test.cjs; node source/test_worker.cjs; node source/benchmark.cjs. To rebuild after changing the frontend, extract payloads first and run py source/build.py. Browser functional smoke uses a simulated DOM; actual visual browser/Windows testing unavailable in this environment.
Qanoon AI
>>>>>>> ba2c07ca9e29ccc3d13619514455465f27186e43
