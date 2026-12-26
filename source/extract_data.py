"""Extract byte-identical embedded corpus/index payloads for source tests."""
import re,base64
from pathlib import Path
p=Path(__file__).resolve().parent
s=(p.parent/'Qanoon_AI_Multilingual.html').read_text(encoding='utf-8')
for name in ('meta','bm','title'):
    match=re.search(r'<script id="data-'+name+r'" type="application/octet-stream">([A-Za-z0-9+/=]+)</script>',s)
    if not match: raise ValueError('Missing embedded payload: '+name)
    (p/(name+'.gz')).write_bytes(base64.b64decode(match.group(1),validate=True))
print('Embedded corpus and indexes extracted.')
