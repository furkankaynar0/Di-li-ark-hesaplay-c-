# WebView'e hata ayıklama kanalından bağlanır (yalnız deneme derlemesi), bütün türleri ve kaydetmeyi dener.
import json,subprocess,sys,time,urllib.request,websocket
o=sys.argv[1];sh=lambda *a:subprocess.check_output(a,text=True).strip()
pid=sh('adb','shell','pidof','com.dislicark.app');sh('adb','forward','tcp:9333',f'localabstract:webview_devtools_remote_{pid}')
t=json.load(urllib.request.urlopen('http://127.0.0.1:9333/json'))[0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],suppress_origin=True,timeout=120);n=0
def js(e):
    global n;n+=1;ws.send(json.dumps({'id':n,'method':'Runtime.evaluate','params':{'expression':e,'returnByValue':True,'awaitPromise':True}}))
    while True:
        m=json.loads(ws.recv())
        if m.get('id')==n:
            if 'exceptionDetails' in m['result']:raise SystemExit('JS hatası: '+json.dumps(m['result']['exceptionDetails'],ensure_ascii=False)[:800])
            return m['result']['result'].get('value')
r={'webview':js('navigator.userAgent'),'turler':js('deneme()'),'foto':js('denemeFoto()')}
for k in('step','dxf','pdf'):js(f"document.getElementById('{k}').click()");time.sleep(4);r[k]=js("document.getElementById('note').textContent");assert 'İndirilenler' in r[k],r
js("document.querySelector('[data-k=konik]').click();document.querySelector('[data-p=\"2\"]').click();document.getElementById('v3').click()");time.sleep(6)
r['ucboyut']=js("!!document.querySelector('#three canvas')&&!document.getElementById('three').hidden");open(o+'/2.png','wb').write(subprocess.check_output(['adb','exec-out','screencap','-p']))
js("document.getElementById('v2').click();document.getElementById('t-foto').click();document.querySelector('.panel').scrollIntoView()");time.sleep(2);open(o+'/3.png','wb').write(subprocess.check_output(['adb','exec-out','screencap','-p']))
# Dosya seçicinin açıldığını denetle (gerçek dokunuş gerekir), sonra kapat
b=js("(()=>{const e=document.getElementById('fsec');e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]})()");time.sleep(1)
for k in('touchStart','touchEnd'):
    n+=1;ws.send(json.dumps({'id':n,'method':'Input.dispatchTouchEvent','params':{'type':k,'touchPoints':[{'x':b[0],'y':b[1]}] if k=='touchStart' else []}}))
time.sleep(5);r['secici']=[l.strip() for l in sh('adb','shell','dumpsys','activity','activities').splitlines() if 'ResumedActivity' in l][:2];open(o+'/4.png','wb').write(subprocess.check_output(['adb','exec-out','screencap','-p']))
print(json.dumps(r,ensure_ascii=False,indent=1));assert len(r['turler'])==11 and r['ucboyut'] and not any('dislicark' in l for l in r['secici'])
