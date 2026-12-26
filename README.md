# Qanoon AI — multilingual edition

Open Qanoon_AI_Multilingual.html directly in a current desktop Chrome or Edge browser. Wait for the corpus to initialize. Choose English, اردو or Roman Urdu from the language menu. The interface and localized prepared explanations switch immediately; Urdu uses right-to-left layout. No Python or internet is required for offline searching. Download the HTML before opening rather than relying on a cloud-drive preview.

- Same 970 instruments, 41,986 article records, 41,927 indexed sections and 56,176 chunks, exact original embedded BM25 and character n-gram matrices.
- 21 prepared, source-based answer topics, each available in all three languages.
- Urdu script input uses a limited offline legal phrase and word dictionary: e.g. چوری کی سزا کیا ہے؟ / طلاق کا قانونی طریقہ کیا ہے؟ / آن لائن ہراسانی کا قانون کیا ہے؟
- English/Roman Urdu original retrieval unchanged; no general Urdu neural translator is claimed.
- Original official legal names, section IDs, quoted passages, technical tokens and source URLs remain unchanged and labeled as original-source data. Common cited law titles have localized display names; other names remain in original form in the browsing library. This preserves source integrity and avoids false translation. Users can inspect source wording through expandable panels.
- Unsupported answer topics display localized limitation messages and original ranked evidence. Offline explanations are prepared summaries, not legal advice or unrestricted AI-generated answers. Laws are a dated research snapshot, not verified current law.
- For optional AI generation across additional questions, install Python 3.11/3.12, then in CMD in this folder run: py -m pip install -r requirements-ai.txt ; then py server.py . The server uses localhost only and Qwen requires model weights and sufficient RAM, Internet on first generation. The selected language is requested, with a basic script check and original source-ID validation; generated language, citation grounding and legal accuracy still require review. No model inference tested here. No public deployment.
- Original byte-identical dataset ZIP, original Kaggle notebook, source frontend, Python backend, test scripts and original research outputs included.

To share, send the single HTML file. To change the project, use the complete ZIP. Advanced developer tests: run py source/extract_data.py; node source/test_multilingual.cjs; node source/ui_test.cjs; node source/test_worker.cjs; node source/benchmark.cjs. To rebuild after changing the frontend, extract payloads first and run py source/build.py. Browser functional smoke uses a simulated DOM; actual visual browser/Windows testing unavailable in this environment.
Qanoon AI
