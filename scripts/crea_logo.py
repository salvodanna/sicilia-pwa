# Crea il logo dell'app e le icone dal disegno originale.
# Uso: python scripts/crea_logo.py PERCORSO/Logo_Turismo_Sicilia.png . CARTELLA_ANTEPRIME
# Serve Pillow + numpy. Le coordinate (centro 938,507 e riquadri delle lettere) valgono per il file 1920x1080.
import sys, os, numpy as np
from PIL import Image, ImageDraw
SRC, OUT, S = sys.argv[1], sys.argv[2], sys.argv[3]
CREMA=(255,247,234)
im=Image.open(SRC).convert('RGB')
cx,cy=938,507
d=ImageDraw.Draw(im)
# versione senza lettere: cancello N, S, W, E e le sigle intermedie restano (sono dentro, sottili)
senza=im.copy(); ds=ImageDraw.Draw(senza)
for box in ((905,85,985,152),(915,862,975,925),(518,465,589,530),(1308,468,1358,532)):
    ds.rectangle(box,fill=CREMA)
def crop(img,r): return img.crop((cx-r,cy-r,cx+r,cy+r))
def to_alpha(img, boost=1.0):
    a=np.asarray(img).astype(float); bg=np.array(CREMA,float)
    alpha=np.max((bg-a)/bg,axis=2).clip(0,1)
    alpha=np.where(alpha<0.03,0,alpha)
    al=np.maximum(alpha,1e-6)[...,None]
    col=((a-bg*(1-al))/al).clip(0,255)
    alpha=1-(1-alpha.clip(0,1))**boost   # rinforza i tratti sottili
    return Image.fromarray(np.dstack([col,alpha[...,None]*255]).astype(np.uint8),'RGBA')
completo=to_alpha(crop(im,425))
rosa=to_alpha(crop(senza,368),boost=2.0)
def medaglione(size, scala, rotondo=True, bordo=True):
    """rosa dei venti su un disco (o quadrato) color crema"""
    base=Image.new('RGBA',(size,size),(0,0,0,0)); dd=ImageDraw.Draw(base)
    if rotondo:
        dd.ellipse((0,0,size-1,size-1),fill=CREMA+(255,))
    else:
        dd.rectangle((0,0,size,size),fill=CREMA+(255,))
    s=round(size*scala); r=rosa.resize((s,s),Image.LANCZOS)
    base.alpha_composite(r,((size-s)//2,(size-s)//2))
    return base
os.makedirs(OUT+'/src/assets/logo',exist_ok=True)
# originali per il sito
completo.resize((640,640),Image.LANCZOS).save(OUT+'/src/assets/logo/logo-completo.png',optimize=True)
# navbar: rosa senza lettere e SENZA sfondo, in due colori
#  - logo-navbar.png: colori originali, per sfondi chiari
#  - logo-navbar-scuro.png: tratti schiariti, per tema scuro e foto del carosello
def schiarisci(img, quanto):
    a=np.asarray(img).astype(float)
    col=a[...,:3]*(1-quanto)+255*quanto
    al=(1-(1-a[...,3]/255)**1.6)*255   # tratti un po' più pieni
    out=Image.fromarray(np.dstack([col,al]).astype(np.uint8),'RGBA')
    k=img.size[0]/736; m=Image.new('L',img.size,0)
    ImageDraw.Draw(m).ellipse(((375-120)*k,(364-120)*k,(375+120)*k,(364+120)*k),fill=255)
    out.paste(img,(0,0),m)
    return out
def disco_centrale(img):
    # il disco con la Trinacria resta pieno (crema), così si riconosce anche su sfondi scuri:
    # centro (945,503) e raggio 121 misurati sull'originale, cioè (375,364) nel ritaglio r=368
    src=crop(senza,368)
    # Trinacria più marcata: i toni si allontanano dal crema (x1.9), così da piccola si riconosce
    a=np.asarray(src).astype(float); bg=np.array(CREMA,float)
    src=Image.fromarray((bg-(bg-a)*1.9).clip(0,255).astype(np.uint8),'RGB')
    out=img.copy()
    m=Image.new('L',img.size,0); ImageDraw.Draw(m).ellipse((375-120,364-120,375+120,364+120),fill=255)
    out.paste(src.convert('RGBA'),(0,0),m)
    return out
n=disco_centrale(rosa).resize((256,256),Image.LANCZOS)
n.save(OUT+'/src/assets/logo/logo-navbar.png',optimize=True)
schiarisci(n,0.5).save(OUT+'/src/assets/logo/logo-navbar-scuro.png',optimize=True)
# versione grande (640 px, WebP leggero) per la Home: logo di benvenuto e rosa dei venti sulla carta antica
g=disco_centrale(rosa).resize((640,640),Image.LANCZOS)
g.save(OUT+'/src/assets/logo/logo-grande.webp',quality=88,method=6)
schiarisci(g,0.5).save(OUT+'/src/assets/logo/logo-grande-scuro.webp',quality=88,method=6)
# icone PWA: quadrate piene (Android ritaglia la forma da solo); maskable con margine (zona sicura 80%)
ic=OUT+'/public/icons/'
medaglione(512,0.86,rotondo=False).convert('RGB').save(ic+'icon-512.png',optimize=True)
medaglione(192,0.86,rotondo=False).convert('RGB').save(ic+'icon-192.png',optimize=True)
medaglione(512,0.74,rotondo=False).convert('RGB').save(ic+'icon-maskable-512.png',optimize=True)
medaglione(180,0.86,rotondo=False).convert('RGB').save(ic+'apple-touch-icon.png',optimize=True)
# favicon: disco crema, rosa quasi a tutto disco
m=medaglione(256,0.98)
m.save(ic+'favicon.ico',sizes=[(16,16),(32,32),(48,48)])
m.resize((96,96),Image.LANCZOS).save(ic+'favicon-96.png',optimize=True)
# anteprima
ch=Image.open(OUT+'/src/assets/logo/logo-navbar.png'); sc=Image.open(OUT+'/src/assets/logo/logo-navbar-scuro.png')
pv=Image.new('RGB',(400,100),(250,246,240)); ImageDraw.Draw(pv).rectangle((200,0,400,100),fill=(40,36,33))
for img,x in ((ch,10),(sc,210)):
    for s_,dx in ((80,0),(60,95)):
        r=img.resize((s_,s_),Image.LANCZOS); pv.paste(r,(x+dx,10),r)
pv.resize((800,200),Image.NEAREST).save(S+'/navbar-prova.png')
prev=Image.new('RGB',(620,300),(255,255,255)); dp=ImageDraw.Draw(prev); dp.rectangle((0,150,620,300),fill=(33,37,41))
for y0 in (10,160):
    x=10
    for s in (16,32,48,64,96,128):
        r=medaglione(256,0.98).resize((s,s),Image.LANCZOS); prev.paste(r,(x,y0),r); x+=s+14
prev.resize((1240,600),Image.NEAREST).save(S+'/anteprima2.png')
medaglione(512,0.74,rotondo=False).save(S+'/maskable.png')
