# Multilingual edition checks

- 117 interface message keys with translations in English, Roman Urdu and Urdu script.
- The 21 prepared answer topics have source-linked summaries in each mode.
- Actual retrieval worker: all 63 topic/language example pairs selected the intended topic and had five ranked records. Source passages present. Unknown Urdu/Latin unrelated query and provincial query returned no curated answer.
- Simulated DOM smoke passed: readiness, English result, switching to Urdu with RTL, Urdu-script query, switching to Roman Urdu with the same result, localized library/source panels, graph and unsupported-query message.
- HTML parsed with unique IDs and all three mode options; JavaScript and Python syntax checks passed.
- API status and appropriate language-specific unavailable fallback checked. The Qwen model itself was not downloaded or run; generated language and correctness not verified.
- Original dataset, notebook and embedded index payloads preserved. Original distinct-law benchmark 72.5% raw BM25 and 91.25% combined retrieval on 160 authored candidate queries. Urdu-script benchmark is not measured; the new Urdu input is a limited dictionary.
- Actual Chrome/Edge visual and Windows tests unavailable. Source names, legal text, acronyms and query audit tokens remain authentic source data, not fabricated translations.
