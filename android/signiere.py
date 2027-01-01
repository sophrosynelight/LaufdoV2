# Signiert ein APK nach «APK Signature Scheme v2» (source.android.com/docs/security/features/apksigning/v2). Aufruf: signiere.py ein.apk aus.apk schluessel.p12 passwortdatei
import sys,struct,hashlib
from cryptography.hazmat.primitives import hashes,serialization as S
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12
ein,aus,p12,pw=sys.argv[1:5]; A=open(ein,'rb').read(); k,c,_=pkcs12.load_key_and_certificates(open(p12,'rb').read(),open(pw).read().strip().encode())
e=A.rfind(b'PK\5\6'); assert e>=0 and e+22+struct.unpack_from('<H',A,e+20)[0]==len(A); cd=struct.unpack_from('<I',A,e+16)[0]; assert A[cd-16:cd]!=b'APK Sig Block 42','schon signiert'
inhalt,verz,ende=A[:cd],A[cd:e],A[e:]
pad=(-len(inhalt))%4096; inhalt+=b'\0'*pad  # Signaturblock auf 4096 Byte ausrichten
ende0=ende[:16]+struct.pack('<I',len(inhalt))+ende[20:]  # beim Prüfen gilt als Verzeichnisanfang der Anfang des Signaturblocks
M=1<<20; st=[b'\xa5'+struct.pack('<I',len(t))+t for s in(inhalt,verz,ende0) for t in(s[i:i+M] for i in range(0,len(s),M))]
dig=hashlib.sha256(b'\x5a'+struct.pack('<I',len(st))+b''.join(hashlib.sha256(x).digest() for x in st)).digest()
L=lambda b:struct.pack('<I',len(b))+b; ALG=0x0103  # RSASSA-PKCS1-v1_5 mit SHA2-256
daten=L(L(struct.pack('<I',ALG)+L(dig)))+L(L(c.public_bytes(S.Encoding.DER)))+L(b'')
sig=k.sign(daten,padding.PKCS1v15(),hashes.SHA256()); pub=k.public_key().public_bytes(S.Encoding.DER,S.PublicFormat.SubjectPublicKeyInfo)
v2=L(L(L(daten)+L(L(struct.pack('<I',ALG)+L(sig)))+L(pub)))
paar=lambda i,w:struct.pack('<QI',len(w)+4,i)+w; P=paar(0x7109871a,v2); n=len(P)+24; f=(-(n+8))%4096
if f: f=f if f>=12 else f+4096; P+=paar(0x42726577,b'\0'*(f-12)); n=len(P)+24
block=struct.pack('<Q',n)+P+struct.pack('<Q',n)+b'APK Sig Block 42'; neu=len(inhalt)+len(block)
open(aus,'wb').write(inhalt+block+verz+ende[:16]+struct.pack('<I',neu)+ende[20:]); print('signiert',aus,'Zertifikat',c.fingerprint(hashes.SHA256()).hex()[:16]+'…')
