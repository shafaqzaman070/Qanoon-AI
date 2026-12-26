"""Local-only Qanoon AI endpoint. Cloud keys never reach the browser."""
import importlib.util
import json
import os
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from cloud_ai import CONFIG, CloudError, configured, grounded_answer, load_env, model_name
load_env()

ROOT=Path(__file__).resolve().parent
INDEX=ROOT/'Qanoon_AI_Multilingual.html'
PORT=int(os.environ.get('QANOON_PORT','8765'))
engine=None
engine_lock=threading.Lock()
allowed_methods={'qanoon_sparse_section_rrf','bm25_raw','bm25_normalized','bm25_expanded'}
def retrieval_available():
    return all(importlib.util.find_spec(x) is not None for x in ('numpy','pandas','scipy','sklearn','rapidfuzz','pyarrow'))
def available():
    return retrieval_available() and all(importlib.util.find_spec(x) is not None for x in ('torch','transformers'))
cloud_slots=threading.BoundedSemaphore(2)
def get_engine():
    global engine
    with engine_lock:
        if engine is None:
            from engine import QanoonEngine
            print('Loading original dataset and building Python indexes…',flush=True)
            engine=QanoonEngine()
    return engine
class Handler(BaseHTTPRequestHandler):
    def authorized(self):
        # Local only; no permissive cross-origin request or network bind.
        return self.headers.get('Host','') in {f'127.0.0.1:{PORT}',f'localhost:{PORT}'} and self.headers.get('Origin') in {None,f'http://127.0.0.1:{PORT}',f'http://localhost:{PORT}'}
    def send_json(self,x,code=200):
        b=json.dumps(x,ensure_ascii=False,allow_nan=False).encode('utf-8')
        self.send_response(code); self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        if not self.authorized():return self.send_json({'error':'Localhost only'},403)
        path=urlparse(self.path).path
        if path=='/api/status':return self.send_json({'service':'qanoon-local','generator_available':available(),'multilingual':True,
            'retrieval_available':retrieval_available(),'providers':{p:{'configured':configured(p),'available':configured(p) and retrieval_available(),'model':model_name(p)} for p in CONFIG}})
        if path not in ('/','/Qanoon_AI_Multilingual.html'):return self.send_json({'error':'Not found'},404)
        self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(INDEX.stat().st_size));self.send_header('Cache-Control','no-cache');self.end_headers()
        with INDEX.open('rb') as f:
            while chunk:=f.read(1024*1024):
                try:self.wfile.write(chunk)
                except (BrokenPipeError,ConnectionResetError):break
    def do_POST(self):
        if not self.authorized():return self.send_json({'error':'Localhost only'},403)
        if urlparse(self.path).path!='/api/explain':return self.send_json({'error':'Not found'},404)
        # Require same-origin browser POSTs (including origin header) and JSON.
        if self.headers.get('Origin') not in {f'http://127.0.0.1:{PORT}',f'http://localhost:{PORT}'} or self.headers.get_content_type()!='application/json':
            return self.send_json({'error':'Same-origin JSON request required'},403)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=8192:raise ValueError()
            x=json.loads(self.rfile.read(length))
            q=x.get('query','');m=x.get('method','qanoon_sparse_section_rrf'); lang=x.get('language','roman'); provider=x.get('provider','local')
            if not isinstance(q,str) or not 0<len(q.strip())<=400 or m not in allowed_methods or lang not in ('en','ur','roman') or provider not in ('gemini','grok','local'):raise ValueError()
        except Exception:return self.send_json({'error':'Invalid query or method'},400)
        if provider in CONFIG:
            base={'answer':None,'language':lang,'provider':provider,'sources':[]}
            if not configured(provider):return self.send_json({**base,'status':'missing_key'})
            if not retrieval_available():return self.send_json({**base,'status':'dependencies'})
            if not cloud_slots.acquire(blocking=False):return self.send_json({**base,'status':'busy'})
            try:
                result=grounded_answer(get_engine(),provider,q.strip(),m,lang)
                return self.send_json(result)
            except CloudError as exc:
                return self.send_json({**base,'status':str(exc)})
            except Exception as exc:
                print('Cloud answer failed:',type(exc).__name__,flush=True)
                return self.send_json({**base,'status':'provider_error'})
            finally:
                cloud_slots.release()
        if not available():return self.send_json({'answer':None,'language':lang,'message':'Install requirements-ai.txt and restart this server.'})
        try:
            from engine import GATE_MESSAGES
            e=get_engine();hits=e.retrieve(q,k=5,method=m);draft=e.explain(q,hits,language=lang)
            # Return actual Python sources for its separate AI answer, not browser-ranked IDs.
            sources=[dict(rank='S'+str(r.rank),title=str(r.law_title),section=str(r.section),text=str(r.text),url=str(r.source_url),score=float(r.score),trace={}) for r in hits.head(3).itertuples(index=False)]
            return self.send_json({'answer':draft.get('roman_urdu'),'language':lang,'provider':'local','message':GATE_MESSAGES.get(draft.get('status'),'AI draft unavailable.'),'status':draft.get('status'),'sources':sources})
        except Exception as exc:
            print(type(exc).__name__,flush=True)
            return self.send_json({'answer':None,'language':lang,'message':'AI model failed to load or generate. Check internet access, model weights, RAM and the local console.'})
if __name__=='__main__':
    if not INDEX.is_file():raise SystemExit('Qanoon_AI_Multilingual.html missing; extract the complete project.')
    server=ThreadingHTTPServer(('127.0.0.1',PORT),Handler)
    url=f'http://127.0.0.1:{PORT}/'
    print('Gemini:', 'configured' if configured('gemini') else 'not configured', '| Grok:', 'configured' if configured('grok') else 'not configured')
    print('Qanoon AI local server:',url,'\nKeep this window open. Ctrl+C stops it.',flush=True)
    if '--no-browser' not in __import__('sys').argv:threading.Timer(.5,lambda:webbrowser.open(url)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
