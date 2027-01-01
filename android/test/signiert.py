# Signierte Fassung: installieren, benutzen, mit neuerer Nummer aktualisieren, Daten müssen bleiben. Bedienung nur über den Bildschirm.
import subprocess,time,re,os,xml.etree.ElementTree as ET
PK='io.github.sophrosynelight.laufdo'; AK=PK+'/.MainActivity'; H=os.path.dirname(os.path.abspath(__file__)); E='/tmp/erg/'; V=H+'/../signiert/'
def sh(*a,t=90): r=subprocess.run(['adb',*a],capture_output=True,text=True,timeout=t); return (r.stdout+r.stderr).strip()
def ok(n,c,x=''): print('OK  ' if c else 'FEHL',n,x,flush=True)
def bild(n): open(E+n+'.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True,timeout=60).stdout)
def baum():
    for _ in range(5):
        sh('shell','uiautomator','dump','/sdcard/b.xml'); x=sh('shell','cat','/sdcard/b.xml')
        try: return [(n.get('text') or '',n.get('content-desc') or '',n.get('bounds')) for n in ET.fromstring(x[x.index('<'):]).iter('node')]
        except Exception: time.sleep(1)
    return []
def sieht(m,t=25):
    e=time.time()+t
    while time.time()<e:
        for a,d,b in baum():
            if re.search(m,a) or re.search(m,d): return (a or d),b
        time.sleep(1)
    print('   nicht gesehen:',m,[a or d for a,d,_ in baum() if a or d][:30]); return None
def tippe(m,t=25):
    v=sieht(m,t)
    if v: x=list(map(int,re.findall(r'\d+',v[1]))); sh('shell','input','tap',str((x[0]+x[2])//2),str((x[1]+x[3])//2)); time.sleep(1.5)
    return bool(v)
sh('shell','settings','put','global','window_animation_scale','0'); r=sh('install',V+'laufdo-130.apk',t=180); ok('Installiert',r.endswith('Success'),r[-60:]); sh('push',H+'/beispiel-1.fit','/sdcard/Download/beispiel-1.fit')
sh('shell','am','start','-W','-n',AK); ok('Startet',bool(sieht('Noch keine Aktivitäten'))); tippe('^FIT importieren')
if not tippe(r'^beispiel-1\.fit$',6): tippe('Show roots'); tippe('^Downloads?$'); tippe(r'^beispiel-1\.fit$')
ok('Import',bool(sieht('Import fertig'))); tippe('^Fertig$'); ok('Ort',bool(sieht('Luzern, via Horw'))); time.sleep(4); sh('shell','am','force-stop',PK)
r=sh('install','-r',V+'laufdo-131.apk',t=180); ok('Aktualisiert über die alte Version',r.endswith('Success'),r[-60:]); print('   ',sh('shell','dumpsys package '+PK+' | grep -m1 versionCode')); sh('shell','am','start','-W','-n',AK); ok('Daten nach dem Aktualisieren da',bool(sieht('1 Aktivität'))); bild('9-aktualisiert')
ok('Kein Debug-Zugang','debuggable' not in sh('shell','dumpsys package '+PK+' | grep -i "flags="').lower()); ok('Cloud-Sicherung aus','ALLOW_BACKUP' not in sh('shell','dumpsys package '+PK+' | grep -i "flags="'))
sh('shell','cmd','uimode','night','yes'); time.sleep(4); bild('10-dunkel')
print('    Fehler im Protokoll:',sh('shell','logcat -d | grep -E "AndroidRuntime.*laufdo|FATAL" | tail -3') or 'keine')
