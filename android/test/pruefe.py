# Prüft das Test-APK im Emulator: echte Android-Dialoge, echte Kartenserver, nur erfundene Strecken
import subprocess,time,json,re,urllib.request,zipfile,glob,os,websocket,xml.etree.ElementTree as ET
PK='io.github.sophrosynelight.laufdo.test'; AK=PK+'/io.github.sophrosynelight.laufdo.MainActivity'; H=os.path.dirname(os.path.abspath(__file__)); E='/tmp/erg/'
def sh(*a,t=60): return subprocess.run(['adb',*a],capture_output=True,text=True,timeout=t).stdout.strip()
def ok(n,c,x=''): print('OK  ' if c else 'FEHL',n,x,flush=True)
def bild(n): open(E+n+'.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True,timeout=60).stdout)
class Seite:
    def __init__(s):
        for _ in range(40):
            try:
                pid=sh('shell','pidof',PK).split()[0]; sh('forward','tcp:9333',f'localabstract:webview_devtools_remote_{pid}'); l=json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=5)); u=[x for x in l if x['type']=='page'][0]['webSocketDebuggerUrl']; s.w=websocket.create_connection(u,timeout=90,suppress_origin=True); s.n=0; return
            except Exception as e: f=e; time.sleep(1.5)
        raise f
    def js(s,c,geste=False):
        s.n+=1; s.w.send(json.dumps({'id':s.n,'method':'Runtime.evaluate','params':{'expression':c,'awaitPromise':True,'returnByValue':True,'userGesture':geste}}))
        while True:
            r=json.loads(s.w.recv())
            if r.get('id')==s.n: r=r['result']; return r['result'].get('value') if 'exceptionDetails' not in r else 'JS-FEHLER '+json.dumps(r['exceptionDetails'])[:300]
    def bis(s,c,t=30):
        e=time.time()+t
        while time.time()<e:
            v=s.js(c)
            if v and not str(v).startswith('JS-FEHLER'): return v
            time.sleep(.5)
        return None
def baum():
    for _ in range(4):
        sh('shell','uiautomator','dump','/sdcard/b.xml'); x=sh('shell','cat','/sdcard/b.xml')
        try: return [(n.get('text') or '',n.get('content-desc') or '',n.get('bounds')) for n in ET.fromstring(x).iter('node')]
        except Exception: time.sleep(1)
    return []
def tippe(muster,t=20):
    e=time.time()+t
    while time.time()<e:
        for a,d,b in baum():
            if re.fullmatch(muster,a) or re.fullmatch(muster,d): x=list(map(int,re.findall(r'\d+',b))); sh('shell','input','tap',str((x[0]+x[2])//2),str((x[1]+x[3])//2)); return True
        time.sleep(1)
    print('   nicht gefunden:',muster,[a or d for a,d,_ in baum() if a or d][:40]); return False
start=lambda: sh('shell','am','start','-W','-n',AK)
sh('shell','settings','put','global','window_animation_scale','0'); print(sh('install','-r',E+'laufdo-test.apk',t=180)); sh('shell','input','keyevent','82'); [sh('push',f'{H}/beispiel-{i}.fit',f'/sdcard/Download/beispiel-{i}.fit') for i in(1,2)]; sh('shell','content','call','--uri','content://media','--method','scan_volume','--arg','external_primary'); start(); s=Seite()
v=s.bis("!/geladen/.test(document.querySelector('#stand').textContent)&&document.querySelector('main h2')?.textContent"); ok('App startet',v=='Noch keine Aktivitäten',v); print('   ',s.js("navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]+', sicher: '+isSecureContext+', Schrift: '+document.fonts.check('16px Laufdo')+', Farben: '+CSS.supports('color','light-dark(#000,#fff)')")); bild('1-start')
s.js("document.querySelector('header button').click()",True); time.sleep(3); bild('2-dateiwahl')
if not tippe(r'beispiel-1\.fit',8): tippe('Show roots'); tippe('Downloads?'); tippe(r'beispiel-1\.fit')
v=s.bis("document.querySelector('dialog[open] h2')?.textContent.includes('Import fertig')&&document.querySelector('dialog').innerText"); ok('Import über die Dateiauswahl',bool(v),(v or '')[:90].replace('\n',' ')); s.js("document.querySelector('dialog .ende button').click()"); time.sleep(6)
ok('Ort',s.js("document.querySelector('p.ort')?.textContent")=='Luzern, via Horw',s.js("document.querySelector('p.ort')?.textContent")); ANZ="new Promise(r=>{const q=indexedDB.open('laufdo-karte');q.onsuccess=()=>{const c=q.result.transaction('k').objectStore('k').count();c.onsuccess=()=>{q.result.close();r(c.result)}}})"
n=s.js(ANZ); ok('Landeskarte vom echten Server',isinstance(n,int) and n>0 and not s.js("document.querySelector('#warum')?.textContent"),f"{n} Bilder, Hinweis: {s.js('document.querySelector(chr).textContent'.replace('chr',repr('#warum')))!r}"); s.js("document.querySelector('#karte').scrollIntoView({block:'center'})"); time.sleep(2); bild('3-karte')
s.js("location.hash='daten'"); time.sleep(1); s.js("document.querySelector('[data-tu=karten]').click()",True); v=s.bis("/Karten laden|nicht geladen|vollständig|Keine/.test(document.querySelector('dialog[open] h2')?.textContent||'')&&document.querySelector('dialog').innerText",120); print('   Archiv:',(v or 'keine Antwort')[:260].replace('\n',' ')); ok('Offline-Archiv lesbar','Karten laden?' in (v or ''))
if 'Karten laden?' in (v or ''): s.js("document.querySelector('dialog [value=ja]').click()",True); v=s.bis("/gespeichert|nicht geladen/.test(document.querySelector('dialog[open] h2')?.textContent||'')&&document.querySelector('dialog').innerText",240); ok('Karten offline gespeichert','Karten gespeichert' in (v or ''),(v or '')[:140].replace('\n',' ')); s.js("document.querySelector('dialog .ende button').click()"); print('    Kartenbilder:',s.js(ANZ))
# Ganze Schweiz: genaue Grössen aller Stufen, dann die Übersicht wirklich laden
H2="(document.querySelector('dialog[open] h2')?.textContent||'')"; INH="document.querySelector('dialog').innerText"
s.js("location.hash='daten'"); time.sleep(1); print('    Speicher frei laut Browser:',s.js("navigator.storage.estimate().then(e=>Math.round((e.quota-e.usage)/1e6)+' MB')"))
for z in(16,15,14,13):
    s.js(f"document.querySelector('#kst').value='{z}'"); t0=time.time(); s.js("document.querySelector('[data-tu=schweiz]').click()",True); v=s.bis(f"/Ganze Schweiz laden|nicht geladen|Zu wenig|vollständig/.test({H2})&&{INH}",300); print(f'    Stufe {z}:',(v or 'keine Antwort')[:190].replace('\n',' '),round(time.time()-t0),'s',flush=True)
    if z>13: s.js("document.querySelector('dialog button').click()"); time.sleep(1)
if 'Ganze Schweiz laden?' in (v or ''): t0=time.time(); s.js("document.querySelector('dialog [value=ja]').click()",True); time.sleep(4); bild('7-laden'); print('    Bildschirm bleibt an:','KEEP_SCREEN_ON' in sh('shell','dumpsys window windows | grep -i keep_screen')); v=s.bis(f"/gespeichert|nicht geladen/.test({H2})&&{INH}",600); ok('Ganze Schweiz geladen','Karten gespeichert' in (v or ''),(v or '')[:120].replace('\n',' ')+f' {round(time.time()-t0)} s'); print('    Kartenbilder:',s.js(ANZ)); s.js("document.querySelector('dialog .ende button')?.click()")
time.sleep(1); s.js("if(!document.querySelector('#still').checked)document.querySelector('#still').click()"); ok('Nur gespeicherte Karten ein',s.js("document.querySelector('#still').checked")); s.js("document.querySelector('#still').scrollIntoView({block:'center'})"); time.sleep(1); bild('8-daten')
time.sleep(1); s.js("document.querySelector('main [data-tu=backup]').click()",True); time.sleep(3); bild('4-speichern'); tippe('(?i)save|speichern'); v=s.bis("/Backup (erstellt|fehl)/.test(document.querySelector('dialog[open] h2')?.textContent||'')&&document.querySelector('dialog').innerText",60); ok('Backup speichern','Backup erstellt' in (v or ''),(v or '')[:110].replace('\n',' ')); s.js("document.querySelector('dialog .ende button')?.click()")
f=[x for x in sh('shell','ls','/sdcard/Download').split('\n') if x.startswith('laufdo-backup')]; print('   ',f)
if f:
    sh('pull','/sdcard/Download/'+f[0].strip(),'/tmp/b.zip')
    try: z=zipfile.ZipFile('/tmp/b.zip'); ok('Backup vollständig',z.testzip() is None and len(json.loads(z.read('laufdo.json'))['akt'])==1,len(z.namelist()))
    except Exception as e: ok('Backup vollständig',False,e)
m=re.search(r'_id=(\d+)',sh('shell',"content query --uri content://media/external/file --projection _id --where \"_display_name='beispiel-2.fit'\""))
if m: print('   ',sh('shell','am','start','-a','android.intent.action.SEND','-t','image/fits','-d',f'content://media/external/file/{m[1]}','--eu','android.intent.extra.STREAM',f'content://media/external/file/{m[1]}','--grant-read-uri-permission','-n',AK)[:160]); v=s.bis("document.querySelector('dialog[open] h2')?.textContent.includes('mport')&&document.querySelector('dialog').innerText",20); ok('Teilen an Laufdo','Import fertig' in (v or ''),(v or '')[:120].replace('\n',' ')); s.js("document.querySelector('dialog .ende button')?.click()")
else: print('    Teilen nicht prüfbar')
time.sleep(1); alt=s.js("document.querySelector('#stand').textContent"); sh('shell','svc','wifi','disable'); sh('shell','svc','data','disable'); sh('shell','cmd','connectivity','airplane-mode','enable'); time.sleep(4); print('    Netz weg:','100% packet loss' in sh('shell','ping','-c','1','-W','2','8.8.8.8') or sh('shell','ping','-c','1','-W','2','8.8.8.8')[:60]); sh('shell','am','force-stop',PK); time.sleep(3); start(); s=Seite(); v=s.bis("document.querySelector('#stand').textContent.match(/\\d+ Aktivit/)&&document.querySelector('#stand').textContent"); ok('Daten bleiben nach Neustart, ohne Internet',v==alt,v)
s.js("location.hash='aktivitaeten'"); time.sleep(1); bild('5-liste'); s.js("[...document.querySelectorAll('#res a')].find(a=>a.textContent.includes('Horw')).click()"); time.sleep(3); ok('Karte ohne Internet',s.js("fetch('https://wmts.geo.admin.ch/',{mode:'no-cors'}).then(()=>1,()=>0)")==0 and not s.js("document.querySelector('#warum')?.textContent"),f"online: {s.js('navigator.onLine')}"); s.js("document.querySelector('#karte').scrollIntoView({block:'center'})"); time.sleep(1); bild('6-offline')
ok('Nur gespeicherte bleibt nach Neustart',s.js("location.hash='daten',new Promise(r=>setTimeout(()=>r(document.querySelector('#still').checked),800))")==True)
