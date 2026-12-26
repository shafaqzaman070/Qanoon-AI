"""Offline integration tests using real corpus and simulated provider responses.
No billable requests, no actual API keys, no claim of evaluated AI accuracy.
Run from project folder: py -m unittest discover -s tests -v
"""
import json
import os
import threading
import unittest
import urllib.request
import urllib.error
from unittest.mock import patch
import cloud_ai
import server
from engine import QanoonEngine

def gemini(obj):
    return {"status":"completed","steps":[{"type":"thought","content":[{"type":"text","text":"ignore"}]},
            {"type":"model_output","content":[{"type":"text","text":json.dumps(obj,ensure_ascii=False)}]}]}
def grok(obj):
    return {"status":"completed","output":[{"type":"reasoning","summary":[]},
            {"type":"message","role":"assistant","content":[{"type":"output_text","text":json.dumps(obj,ensure_ascii=False)}]}]}
def reply(provider,obj): return (gemini if provider=="gemini" else grok)(obj)
rewrite={"intent":"legal","search_query":"Pakistan Penal Code theft punishment section 379"}

class CloudTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine=QanoonEngine()
        print("REAL DATASET:",cls.engine.stats)
    def setUp(self):
        self.keys=patch.dict(os.environ,{"GEMINI_API_KEY":"fake-gemini-test-only","XAI_API_KEY":"fake-grok-test-only"})
        self.keys.start()
        self.addCleanup(self.keys.stop)
    def test_both_providers_all_languages(self):
        samples={"en":("What is the penalty for theft?","The retrieved section describes punishment for theft."),
                 "roman":("chori ki saza kia hy?","Is dafa mein chori ki saza ka zikr hai."),
                 "ur":("چوری کی سزا کیا ہے؟","اس دفعہ میں چوری کی سزا کا ذکر ہے۔")}
        for provider in ("gemini","grok"):
            for language,(query,answer) in samples.items():
                with self.subTest(provider=provider,language=language):
                    def simulated(url,headers,body):
                        self.assertNotIn("fake-",json.dumps(body))
                        self.assertFalse(body["store"])
                        if provider=="gemini":
                            self.assertIn("googleapis.com",url)
                            self.assertEqual(headers["x-goog-api-key"],"fake-gemini-test-only")
                            payload=json.loads(body["input"])
                        else:
                            self.assertEqual(url,"https://api.grok.com/v1/responses")
                            self.assertEqual(headers["Authorization"],"Bearer fake-grok-test-only")
                            payload=json.loads(body["input"][1]["content"])
                        if "evidence" not in payload:
                            self.assertEqual(payload["question"],query)
                            return reply(provider,rewrite)
                        sources=payload["evidence"]
                        self.assertEqual(payload["output_language"],cloud_ai.LANGUAGES[language])
                        self.assertTrue(sources)
                        self.assertTrue(all("url" not in s for s in sources))
                        # Cite the actual retrieved PPC section 379, not an invented ID.
                        matches=[s for s in sources if "penal code" in s["act"].lower() and "379" in s["section"]]
                        self.assertTrue(matches,repr([(s["act"],s["section"]) for s in sources]))
                        return reply(provider,{"status":"answered","items":[{"text":answer,"sources":[matches[0]["id"]]}]})
                    with patch.object(cloud_ai,"request_json",side_effect=simulated) as call:
                        x=cloud_ai.grounded_answer(self.engine,provider,query,"qanoon_sparse_section_rrf",language)
                        self.assertEqual(call.call_count,2)
                    self.assertEqual(x["status"],"answered")
                    self.assertIn(answer,x["answer"])
                    self.assertIn("379",x["sources"][0]["section"])
                    self.assertIn("["+x["sources"][0]["rank"]+"]",x["answer"])
                    self.assertTrue(x["sources"][0]["text"])
                    self.assertNotIn("fake-",json.dumps(x))
    def test_refuses_out_of_scope_after_one_call(self):
        with patch.object(cloud_ai,"request_json",return_value=gemini({"intent":"out_of_scope","search_query":""})) as call:
            x=cloud_ai.grounded_answer(self.engine,"gemini","how to cook biryani","qanoon_sparse_section_rrf","en")
            self.assertEqual(x["status"],"out_of_scope")
            self.assertIsNone(x["answer"])
            self.assertEqual(call.call_count,1)
    def test_no_match_no_generation(self):
        with patch.object(cloud_ai,"request_json",return_value=gemini({"intent":"legal","search_query":"zzzxxyy nonexistenceterm"})) as call:
            x=cloud_ai.grounded_answer(self.engine,"gemini","unmatched","qanoon_sparse_section_rrf","en")
            self.assertEqual(x["status"],"insufficient")
            self.assertEqual(call.call_count,1)
    def test_insufficient_or_invalid_response(self):
        for draft,status in [
            ({"status":"insufficient","items":[]},"insufficient"),
            ({"status":"answered","items":[{"text":"Test","sources":["S99"]}]},"citation_failed"),
            ({"status":"answered","items":[{"text":"Test","sources":[]}]},"citation_failed"),
            ({"status":"answered","items":[{"text":"Test","sources":["S1"]}]},"language_failed"),
        ]:
            with self.subTest(status=status),patch.object(cloud_ai,"request_json",side_effect=[grok(rewrite),grok(draft)]):
                x=cloud_ai.grounded_answer(self.engine,"grok","چوری کی سزا کیا ہے؟","qanoon_sparse_section_rrf","ur")
                self.assertEqual(x["status"],status)
                self.assertIsNone(x["answer"])
    def test_local_http_status_and_errors(self):
        # Use a real loopback HTTP server, with mocked transport and loaded corpus.
        http=server.ThreadingHTTPServer(("127.0.0.1",0),server.Handler)
        port=http.server_address[1]
        old=server.PORT
        server.PORT=port
        old_engine=server.engine
        server.engine=self.engine
        thread=threading.Thread(target=http.serve_forever,daemon=True); thread.start()
        base=f"http://127.0.0.1:{port}"
        def post(body,origin=base):
            req=urllib.request.Request(base+"/api/explain",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","Origin":origin})
            with urllib.request.urlopen(req,timeout=15) as r:return json.load(r)
        try:
            with urllib.request.urlopen(base+"/api/status",timeout=5) as r: status=json.load(r)
            self.assertTrue(status["providers"]["gemini"]["available"])
            self.assertNotIn("fake-",json.dumps(status))
            with self.assertRaises(urllib.error.HTTPError) as cm: post({"query":"theft","provider":"gemini"},"https://example.org")
            self.assertEqual(cm.exception.code,403)
            with self.assertRaises(urllib.error.HTTPError) as cm: post({"query":"theft","provider":"other"})
            self.assertEqual(cm.exception.code,400)
            with patch.dict(os.environ,{"XAI_API_KEY":""}):
                self.assertEqual(post({"query":"theft","provider":"grok"})["status"],"missing_key")
            with patch.object(cloud_ai,"request_json",side_effect=cloud_ai.CloudError("api_quota")):
                self.assertEqual(post({"query":"theft","provider":"gemini"})["status"],"api_quota")
            with patch.object(cloud_ai,"request_json",side_effect=[gemini(rewrite),gemini({"status":"answered","items":[{"text":"Source-based explanation.","sources":["S1"]}]})]):
                x=post({"query":"theft","provider":"gemini","language":"en"})
                self.assertEqual(x["status"],"answered")
                self.assertTrue(x["sources"])
                self.assertNotIn("fake-",json.dumps(x))
        finally:
            http.shutdown(); http.server_close(); server.PORT=old;server.engine=old_engine
if __name__=="__main__":unittest.main()
