#!/usr/bin/env python3
"""
Scarica una foto per ogni meta di src/data/mete.js da Wikipedia / Wikimedia Commons
(licenze libere) e ne salva autore e licenza, che vanno citati nella scheda.

  python scripts/foto_mete.py           scarica solo le foto che mancano
  python scripts/foto_mete.py --tutte   riscarica tutto (es. dopo aver cambiato "wiki" o "foto")
  python scripts/foto_mete.py etna      riscarica solo quella meta

Per ogni meta usa il campo "foto" (un file di Commons, es. "File:Etna.jpg") se c'è,
altrimenti l'immagine principale della pagina "wiki" di Wikipedia in italiano.
Le foto finiscono in src/assets/mete/ in formato WebP, in due misure: <id>.webp (1280 px,
per la scheda) e <id>-card.webp (640 px, per le card); i crediti in src/data/fotoMete.json.
Serve Pillow (pip install pillow). Lo script si lancia a mano, non a ogni pubblicazione.
"""
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from io import BytesIO

try:
    from PIL import Image
except ImportError:
    sys.exit("Serve Pillow per convertire le foto: pip install pillow")

CARTELLA = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.join(CARTELLA, "..")
METE = os.path.join(RADICE, "src", "data", "mete.js")
FOTO = os.path.join(RADICE, "src", "assets", "mete")
CREDITI = os.path.join(RADICE, "src", "data", "fotoMete.json")
LARGHEZZA = 1280   # una delle larghezze che Wikimedia tiene già pronte (più veloce, meno limiti)
MISURE = {"": 1280, "-card": 640}   # suffisso del file -> larghezza massima
QUALITA_WEBP = 78
PAUSA = 2          # secondi tra una meta e l'altra: Wikimedia blocca le richieste troppo fitte
# Wikimedia chiede un User-Agent che descriva lo script
USER_AGENT = "SiciliaPWA/1.0 (script foto delle mete; uso con citazione delle licenze)"


def scarica(url, limite=20_000_000, tentativi=4):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for n in range(tentativi):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read(limite)
        except urllib.error.HTTPError as e:
            if e.code != 429 or n == tentativi - 1:
                raise
            attesa = int(e.headers.get("Retry-After") or 0) or 10 * (n + 1)
            print(f"       troppe richieste, attendo {attesa} s…")
            time.sleep(attesa)


def json_da(url):
    return json.loads(scarica(url))


def leggi_mete():
    """id, wiki e foto di ogni meta, letti dal file JavaScript."""
    testo = open(METE, encoding="utf-8").read()
    mete = []
    for blocco in re.split(r"\n  \{", testo.split("export const mete")[1])[1:]:
        campo = lambda nome: (re.search(nome + r"""\s*:\s*(['"])(.*?)\1""", blocco) or [None, None, None])[2]
        mete.append({"id": campo("id"), "wiki": campo("wiki"), "foto": campo("foto")})
    return mete


def file_da_wikipedia(titolo):
    """Il file dell'immagine principale della pagina, es. "File:Palermo-Cattedrale.jpg"."""
    url = "https://it.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(titolo.replace(" ", "_"))
    dati = json_da(url)
    sorgente = (dati.get("originalimage") or dati.get("thumbnail") or {}).get("source")
    if not sorgente:
        return None
    sorgente = sorgente.split("?")[0]   # toglie i parametri aggiunti da Wikipedia (?utm_source=...)
    # .../commons/a/ab/Nome_file.jpg  oppure  .../commons/thumb/a/ab/Nome_file.jpg/320px-...
    m = re.search(r"/(?:commons|it)/(?:thumb/)?[0-9a-f]/[0-9a-f]{2}/([^/]+)", sorgente)
    return "File:" + urllib.parse.unquote(m.group(1)) if m else None


def testo_semplice(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def info_file(nome_file):
    url = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo"
           f"&iiprop=url|extmetadata|mime&iiurlwidth={LARGHEZZA}&titles=" + urllib.parse.quote(nome_file))
    pagine = json_da(url)["query"]["pages"]
    info = next(iter(pagine.values())).get("imageinfo", [None])[0]
    if not info:
        return None
    meta = info.get("extmetadata", {})
    valore = lambda k: testo_semplice(meta.get(k, {}).get("value", ""))
    return {
        "url": info.get("thumburl") or info["url"],
        "mime": info.get("mime", ""),
        "pagina": info.get("descriptionurl"),
        "autore": valore("Artist") or "autore sconosciuto",
        "licenza": valore("LicenseShortName") or "licenza non indicata",
        "url_licenza": meta.get("LicenseUrl", {}).get("value"),
    }


def salva_webp(dati, mid):
    """La foto scaricata -> <id>.webp e <id>-card.webp, più leggere di un JPEG."""
    foto = Image.open(BytesIO(dati)).convert("RGB")
    for suffisso, larghezza in MISURE.items():
        copia = foto.copy()
        copia.thumbnail((larghezza, larghezza * 2), Image.LANCZOS)
        copia.save(os.path.join(FOTO, f"{mid}{suffisso}.webp"), "WEBP", quality=QUALITA_WEBP, method=6)
    vecchio = os.path.join(FOTO, f"{mid}.jpg")     # versione precedente dello script
    if os.path.exists(vecchio):
        os.remove(vecchio)


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    argomenti = sys.argv[1:]
    tutte = "--tutte" in argomenti
    solo = [a for a in argomenti if not a.startswith("--")]
    os.makedirs(FOTO, exist_ok=True)
    crediti = json.load(open(CREDITI, encoding="utf-8")) if os.path.exists(CREDITI) else {}

    for meta in leggi_mete():
        mid = meta["id"]
        destinazione = os.path.join(FOTO, f"{mid}.webp")
        if solo and mid not in solo:
            continue
        if not tutte and not solo and os.path.exists(destinazione) and mid in crediti:
            continue
        try:
            nome_file = meta["foto"] or (meta["wiki"] and file_da_wikipedia(meta["wiki"]))
            if not nome_file:
                print(f"--     {mid}: nessuna immagine nella pagina «{meta['wiki']}»")
                continue
            info = info_file(nome_file)
            if not info or not info["mime"].startswith("image/") or "svg" in info["mime"]:
                print(f"--     {mid}: {nome_file} non è una foto ({info and info['mime']}), indica un 'foto' in mete.js")
                continue
            salva_webp(scarica(info["url"]), mid)
            crediti[mid] = {"file": nome_file, "autore": info["autore"], "licenza": info["licenza"],
                            "url_licenza": info["url_licenza"], "pagina": info["pagina"]}
            print(f"ok     {mid}: {nome_file} ({info['licenza']}, {info['autore'][:40]})")
            time.sleep(PAUSA)
        except Exception as e:
            print(f"ERRORE {mid}: {str(e)[:120]}")

    with open(CREDITI, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(crediti.items())), f, ensure_ascii=False, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
