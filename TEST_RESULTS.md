# Multilingual edition checks

- 117 interface message keys with translations in English, Roman Urdu and Urdu script.
- The 21 prepared answer topics have source-linked summaries in each mode.
- Actual retrieval worker: all 63 topic/language example pairs selected the intended topic and had five ranked records. Source passages present. Unknown Urdu/Latin unrelated query and provincial query returned no curated answer.
- Simulated DOM smoke passed: readiness, English result, switching to Urdu with RTL, Urdu-script query, switching to Roman Urdu with the same result, localized library/source panels, graph and unsupported-query message.
- HTML parsed with unique IDs and all three mode options; JavaScript and Python syntax checks passed.
- API status and appropriate language-specific unavailable fallback checked. The Qwen model itself was not downloaded or run; generated language and correctness not verified.
- Original dataset, notebook and embedded index payloads preserved. Original distinct-law benchmark 72.5% raw BM25 and 91.25% combined retrieval on 160 authored candidate queries. Urdu-script benchmark is not measured; the new Urdu input is a limited dictionary.
- Actual Chrome/Edge visual and Windows tests unavailable. Source names, legal text, acronyms and query audit tokens remain authentic source data, not fabricated translations.

# Gemini + Grok cloud extension checks

- Original dataset/index stats verified from the actual Python engine: 970 laws, 41,986 article records, 41,927 unique indexed sections, 56,176 chunks, 20,116 Roman Urdu rows, 230 spelling forms, 130 expansion entries.
- Five automated integration test methods passed, including six provider/language combinations (Gemini/Grok × English/Roman Urdu/Urdu). Actual Python retrieval found the relevant Pakistan Penal Code section 379 in each simulation; mocked provider transport cited that passage. API key headers separate from request body; no returned keys.
- Mock tests confirmed rejected non-legal questions, no generation on zero matches, insufficient evidence, invalid IDs, uncited text, wrong script, missing keys, quota error, and local HTTP rejection of foreign-origin or invalid provider requests.
- 63 offline topic/language cases and three safe-limitation queries passed again. 145 translated UI message keys.
- Simulated GUI verified automatic provider request on new search, retention of original question, cloud evidence display, language changes without duplicate API calls, and zero cloud calls in offline mode.
- The API transport responses were simulated; model access, account keys, live output, costs, language fluency and legal accuracy are not verified. No real API call was made. Browser visuals and Windows batch files were not tested on Windows.
