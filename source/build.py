from pathlib import Path
import base64
p=Path(__file__).resolve().parent
out=p.parent/'Qanoon_AI_Multilingual.html'
template=(p/'template.html').read_text(encoding='utf-8')
for name,file in [('CSS','style.css'),('WORKER','worker.js'),('STRINGS','strings.js'),('TOPICS','topics.js'),('UI','ui.js')]:
 template=template.replace('@@'+name+'@@',(p/file).read_text(encoding='utf-8'))
for name in ('meta','bm','title'):
 template=template.replace('@@'+name.upper()+'@@',base64.b64encode((p/(name+'.gz')).read_bytes()).decode())
out.write_text(template,encoding='utf-8')
print(out, out.stat().st_size)
