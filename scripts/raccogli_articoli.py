#!/usr/bin/env python3
"""
Raccoglie articoli a tema turismo dai feed RSS di testate e magazine siciliani
e li salva in public/data/articoli.json, il file che la PWA legge nella pagina Notizie.

Adattato da Rassegna Sicilia (https://github.com/Ghostbiter/rassegna-sicilia).
Usa solo la libreria standard di Python (3.9+): su GitHub Actions non serve installare nulla.

Uso in locale:   python scripts/raccogli_articoli.py
Variabili d'ambiente facoltative:
  ARTICOLI_PRECEDENTI  URL o percorso del file già pubblicato: gli articoli dei giri
                       precedenti vengono conservati e uniti a quelli nuovi
  GIORNI               quanti giorni di articoli tenere (default 10)
"""
import hashlib
import html
import json
import os
import re
import sys
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

CARTELLA = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(CARTELLA, "..", "public", "data", "articoli.json")

GIORNI = int(os.environ.get("GIORNI", 10))
MASSIMO_ARTICOLI = 300
MAX_IMMAGINI_PER_GIRO = 40   # pagine da aprire per cercare l'immagine mancante
USER_AGENT = "Mozilla/5.0 (compatible; SiciliaPWA/1.0)"

# ---------------------------------------------------------------------------
# FONTI
# "filtra": True  -> testata generalista: si tengono solo gli articoli a tema turismo
#           False -> sito già turistico/culturale: si scarta solo la cronaca nera e la politica
# Per aggiungere una fonte basta una riga in più. Gli indirizzi dei feed di solito
# sono /feed, /rss o /feed/rss: si trovano anche cercando "nome sito feed rss".
# ---------------------------------------------------------------------------
FONTI = [
    {"nome": "Balarm",           "url": "http://www.balarm.it/rss",                          "filtra": False},
    {"nome": "PalermoToday",     "url": "https://www.palermotoday.it/rss",                   "filtra": True},
    {"nome": "CataniaToday",     "url": "https://www.cataniatoday.it/rss",                   "filtra": True},
    {"nome": "AgrigentoNotizie", "url": "https://www.agrigentonotizie.it/rss",               "filtra": True},
    {"nome": "BlogSicilia",      "url": "https://www.blogsicilia.it/feed/",                  "filtra": True},
    {"nome": "LiveSicilia",      "url": "https://livesicilia.it/feed/",                      "filtra": True},
    {"nome": "ilSicilia",        "url": "https://www.ilsicilia.it/feed/",                    "filtra": True},
    {"nome": "ANSA Sicilia",     "url": "https://www.ansa.it/sicilia/notizie/sicilia_rss.xml", "filtra": True},
    {"nome":"VisitSicily",       "url": "https://www.visitsicily.info/",                     "filtra": True},
]

# ---------------------------------------------------------------------------
# TEMI: ogni parola è l'inizio di una parola nel testo ("archeolog" trova
# archeologia, archeologico...). Con \b alla fine deve essere la parola intera
# ("mare\b" non trova "maresciallo"). Sono espressioni regolari.
# ---------------------------------------------------------------------------
TEMI = {
    "Eventi": [r"festival", r"concert", r"teatr", r"spettacol", r"mostr[ae]\b", r"sagr[ae]\b",
               r"rassegn", r"event[oi]\b", r"cinema", r"musica", r"jazz", r"opera\b", r"balletto",
               r"presep", r"mercatin", r"carnevale", r"capodanno", r"festa\b", r"feste\b",
               r"festino", r"cartellone", r"inaugura", r"manifestazion", r"in scena"],
    "Arte e cultura": [r"muse[oi]\b", r"archeolog", r"patrimonio", r"unesco", r"chies[ae]\b",
                       r"cattedrale", r"palazz[oi]\b", r"castell[oi]\b", r"storia\b", r"storic",
                       r"tradizion", r"monument", r"arte\b", r"artist", r"restaur",
                       r"visite guidate", r"vie dei tesori", r"barocc", r"cultura", r"libr[oi]\b",
                       r"scrittor", r"tesori"],
    "Natura e mare": [r"spiagg", r"mare\b", r"riserva", r"parco\b", r"escursion", r"trekking",
                      r"sentier", r"isol[ae]\b", r"etna\b", r"vulcan", r"montagn", r"neve\b",
                      r"snorkel", r"bandiera blu", r"natura", r"grott[ae]\b", r"lag[oh]i?\b",
                      r"bosc[oh]i?\b", r"camminat", r"cammino", r"faraglion", r"costa\b",
                      r"madonie", r"nebrodi", r"eolie", r"egadi"],
    "Cibo e vino": [r"vin[oi]\b", r"cantin", r"ristorant", r"cucina", r"street food", r"cannol",
                    r"arancin", r"granit[ae]\b", r"gastronom", r"chef\b", r"degustazion", r"olio\b",
                    r"formagg", r"dolc[ei]\b", r"pasticc", r"pizz[ae]\b", r"enogastronom",
                    r"terra e sapori", r"aperitiv", r"trattori", r"gelat", r"cous cous", r"sapori",
                    r"ricett", r"piatt[oi] tipic"],
    "Viaggi e turismo": [r"turist", r"turism", r"viagg", r"aeroport", r"vol[oi]\b", r"crocier",
                         r"hotel", r"albergh", r"b&b", r"visitator", r"itinerar", r"borg[oh]i?\b",
                         r"weekend", r"gite?\b", r"gita\b", r"vacanz", r"destinazion",
                         r"da visitare", r"cosa fare", r"luoghi", r"scoprire", r"tour\b"],
}

# Argomenti da escludere (cronaca nera, politica, sport). Un articolo viene scartato se
# queste parole pesano almeno quanto quelle turistiche.
ESCLUDI = [r"arrest", r"omicid", r"uccis", r"mort[oie]\b", r"rapin", r"furt[oi]\b", r"spaccio",r"ferit[aeio] \b", r"denunc",
           r"drog[ah]", r"mafi", r"carabinier", r"polizia", r"procura", r"indagat", r"indagin",
           r"condann", r"process[oi]\b", r"sequestr", r"incident", r"ferit[oia]\b", r"aggredit",
           r"aggression", r"violenz", r"truff", r"spar[ao]\b", r"sparatori", r"incendi",
           r"annegat", r"scompars", r"tribunale", r"giudice", r"consiglio comunale", r"giunta",
           r"elezion", r"assessor", r"deputat", r"partito", r"calcio\b", r"serie [abcd]\b",
           r"campionato", r"allenator", r"rosanero", r"rossazzurr", r"maltempo", r"allerta",
           r"fc\b", r"volley", r"basket", r"derby", r"tifos", r"ospedal"]

# Province e località principali (dall'elenco di Rassegna Sicilia, ridotto)
PROVINCE = {
    "Palermo": ["Palermo", "Bagheria", "Monreale", "Cefalù", "Termini Imerese", "Mondello",
                "Ustica", "Corleone", "Castelbuono", "Petralia", "Madonie", "Isola delle Femmine"],
    "Catania": ["Catania", "Acireale", "Caltagirone", "Aci Castello", "Aci Trezza", "Bronte",
                "Randazzo", "Zafferana", "Etna", "Nicolosi"],
    "Messina": ["Messina", "Taormina", "Milazzo", "Lipari", "Eolie", "Stromboli", "Salina",
                "Vulcano", "Giardini Naxos", "Tindari", "Capo d'Orlando", "Nebrodi", "Savoca"],
    "Siracusa": ["Siracusa", "Ortigia", "Noto", "Marzamemi", "Avola", "Pachino", "Vendicari",
                 "Palazzolo Acreide", "Pantalica"],
    "Ragusa": ["Ragusa", "Modica", "Scicli", "Ibla", "Vittoria", "Pozzallo", "Marina di Ragusa",
               "Punta Secca", "Ispica"],
    "Trapani": ["Trapani", "Erice", "Marsala", "Mazara", "San Vito Lo Capo", "Favignana",
                "Egadi", "Pantelleria", "Segesta", "Selinunte", "Castellammare del Golfo",
                "Scopello", "Zingaro", "Mozia"],
    "Agrigento": ["Agrigento", "Valle dei Templi", "Scala dei Turchi", "Sciacca", "Lampedusa",
                  "Linosa", "Licata", "Realmonte", "Porto Empedocle"],
    "Caltanissetta": ["Caltanissetta", "Gela", "Butera", "Mussomeli"],
    "Enna": ["Enna", "Piazza Armerina", "Villa Romana del Casale", "Pergusa", "Nicosia",
             "Troina", "Sperlinga"],
}


def compila(diz):
    """Per ogni voce: un'unica espressione regolare che conta le parole trovate."""
    return {k: re.compile(r"\b(?:" + "|".join(v) + ")", re.IGNORECASE) for k, v in diz.items()}


R_TEMI = compila(TEMI)
R_ESCLUDI = re.compile(r"\b(?:" + "|".join(ESCLUDI) + ")", re.IGNORECASE)
R_PROVINCE = compila({p: [re.escape(x) + r"\b" for x in luoghi] for p, luoghi in PROVINCE.items()})


# ---------------------------------------------------------------------------
# Lettura dei feed (RSS 2.0 e Atom)
# ---------------------------------------------------------------------------
NS = {"media": "http://search.yahoo.com/mrss/",
      "content": "http://purl.org/rss/1.0/modules/content/",
      "atom": "http://www.w3.org/2005/Atom"}


def scarica(url, limite=3_000_000, timeout=20):
    if not url.startswith(("http://", "https://")):   # file locale
        with open(url, "rb") as f:
            return f.read()
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(limite)


def testo_pulito(s):
    s = re.sub(r"<[^>]+>", " ", html.unescape(s or ""))
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def accorcia(s, n=200):
    if len(s) <= n:
        return s
    return s[:n].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def https(u):
    """Le immagini http verrebbero bloccate su un sito https."""
    if not u:
        return None
    u = html.unescape(u.strip())
    if u.startswith("//"):
        u = "https:" + u
    return "https://" + u[7:] if u.startswith("http://") else u


def immagine(it):
    for tag in ("media:content", "media:thumbnail"):
        for e in it.findall(tag, NS):
            if e.get("url") and (e.get("medium") in (None, "image") or tag.endswith("thumbnail")):
                return e.get("url")
    e = it.find("enclosure")
    if e is not None and "image" in (e.get("type") or "image"):
        return e.get("url")
    for t in ("content:encoded", "description", "atom:content", "atom:summary"):
        m = re.search(r'<img[^>]+src=["\']([^"\']+)', it.findtext(t, "", NS) or "")
        if m:
            return m.group(1)
    return None


def data_iso(testo):
    testo = (testo or "").strip()
    if not testo:
        return None
    try:
        d = parsedate_to_datetime(testo)                     # formato RSS
    except Exception:
        try:
            d = datetime.fromisoformat(testo.replace("Z", "+00:00"))   # formato Atom
        except Exception:
            return None
    if not d.tzinfo:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc).isoformat(timespec="minutes")


def leggi_feed(fonte):
    try:
        root = ET.fromstring(scarica(fonte["url"]).strip())
    except Exception as e:
        print(f"ERRORE {fonte['nome']}: {str(e)[:80]}")
        return fonte, []
    articoli = []
    voci = list(root.iter("item")) or list(root.iter("{%s}entry" % NS["atom"]))
    for it in voci:
        atom = it.tag.startswith("{")
        titolo = testo_pulito(it.findtext("atom:title" if atom else "title", "", NS))
        if atom:
            l = it.find("atom:link[@rel='alternate']", NS)
            if l is None:
                l = it.find("atom:link", NS)
            link = l.get("href") if l is not None else ""
            data = data_iso(it.findtext("atom:published", "", NS) or it.findtext("atom:updated", "", NS))
            desc = it.findtext("atom:summary", "", NS) or it.findtext("atom:content", "", NS)
            categorie = [c.get("term", "") for c in it.findall("atom:category", NS)]
        else:
            link = (it.findtext("link") or "").strip()
            data = data_iso(it.findtext("pubDate") or it.findtext("{http://purl.org/dc/elements/1.1/}date"))
            desc = it.findtext("description") or ""
            categorie = [c.text or "" for c in it.findall("category")]
        if not titolo or not link.startswith("http") or not data:
            continue
        articoli.append({"titolo": titolo, "link": link.strip(), "fonte": fonte["nome"],
                         "data": data, "desc": accorcia(testo_pulito(desc)),
                         "img": https(immagine(it)), "_categorie": " ".join(categorie),
                         "_filtra": fonte["filtra"]})
    print(f"ok     {fonte['nome']}: {len(articoli)} articoli nel feed")
    return fonte, articoli


# ---------------------------------------------------------------------------
# Classificazione
# ---------------------------------------------------------------------------
def classifica(a):
    """Assegna tema e provincia. Restituisce None se l'articolo non è a tema turismo."""
    testo = f"{a['titolo']} {a['titolo']} {a['desc']} {a.pop('_categorie')}"   # il titolo conta doppio
    punti = {t: len(r.findall(testo)) for t, r in R_TEMI.items()}
    turismo = sum(punti.values())
    escluse = len(R_ESCLUDI.findall(testo))
    filtra = a.pop("_filtra")
    if filtra and turismo == 0:
        return None
    if escluse and escluse >= turismo:
        return None
    a["tema"] = max(punti, key=punti.get) if turismo else "Viaggi e turismo"
    prov = {p: len(r.findall(testo)) for p, r in R_PROVINCE.items()}
    a["provincia"] = max(prov, key=prov.get) if max(prov.values()) else "Sicilia"
    a["id"] = hashlib.sha1(re.sub(r"\W+", "", a["titolo"].lower()).encode()).hexdigest()[:12]
    return a


# ---------------------------------------------------------------------------
# Geolocalizzazione: il comune (o la località) citato nell'articolo -> coordinate.
# Elenco dei 391 comuni e delle località turistiche in scripts/comuni_sicilia.json.
# ---------------------------------------------------------------------------
# Comuni il cui nome è anche un cognome o una parola comune (Ficarra e Picone, il pittore
# Ribera, il Castello Maniace, "Noto per..."): valgono solo se preceduti da "a", "in", "per",
# "tra", "fra", "verso" (es. "a Ribera") oppure all'inizio del titolo seguiti da virgola o
# due punti (es. "Noto, la Cattedrale..."). Si possono aggiungere altri nomi.
SERVE_CONTESTO = {
    "Alì", "Alia", "Aragona", "Burgio", "Butera", "Cammarata", "Capizzi", "Cassaro", "Cerami",
    "Cerda", "Delia", "Falcone", "Ficarra", "Floresta", "Furnari", "Gaggi", "Giuliana", "Graniti",
    "Gratteri", "Grotte", "Itala", "Leni", "Limina", "Longi", "Malfa", "Maniace", "Mazzarino",
    "Merì", "Milena", "Milo", "Mirto", "Naso", "Noto", "Oliveri", "Pagliara", "Patti", "Petrosino",
    "Poggioreale", "Pollina", "Ribera", "Sciara", "Sinagra", "Spadafora", "Sutera", "Torretta",
    "Valverde", "Vicari", "Villarosa", "Vita", "Vittoria",
}
# Frasi da ignorare prima di cercare i luoghi (non indicano dove si svolge la notizia)
NON_LUOGHI = re.compile(r"Tomasi di Lampedusa|Messina Denaro|[Aa]eroporto Falcone")

with open(os.path.join(CARTELLA, "comuni_sicilia.json"), encoding="utf-8") as _f:
    _GEO = json.load(_f)
_COMUNI = {c["nome"]: c for c in _GEO["comuni"]}
LUOGHI = {}      # nome scritto nel testo -> {luogo, comune, provincia, lat, lon}
_CONTESTO = set()


def _senza_accenti(s):
    return "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")


def _aggiungi(nome, comune, lat, lon, contesto):
    voce = {"luogo": nome, "comune": comune["nome"], "provincia": comune["provincia"],
            "lat": lat, "lon": lon}
    varianti = {nome}
    if nome[-1] in "àèéìòù":                     # Paternò -> Paterno' e Paterno
        varianti |= {nome[:-1] + _senza_accenti(nome[-1]) + "'", _senza_accenti(nome)}
    for v in varianti:
        LUOGHI[v] = voce
        if contesto:
            _CONTESTO.add(v)


for _c in _GEO["comuni"]:
    _aggiungi(_c["nome"], _c, _c["lat"], _c["lon"], _c["nome"] in SERVE_CONTESTO)
for _l in _GEO["localita"]:
    _c = _COMUNI[_l["comune"]]
    _aggiungi(_l["nome"], _c, _l.get("lat", _c["lat"]), _l.get("lon", _c["lon"]), _l.get("contesto", False))


def _alternativa(nomi):
    # i nomi più lunghi prima: "Santa Domenica Vittoria" deve vincere su "Vittoria"
    return "|".join(re.escape(n) for n in sorted(nomi, key=len, reverse=True))


# Le maiuscole contano: "Noto" è un comune, "noto" un aggettivo
R_LUOGHI = re.compile(r"(?<![\w'])(" + _alternativa(set(LUOGHI) - _CONTESTO) + r")(?!\w)")
R_LUOGHI_CONTESTO = re.compile(r"(?i:\b(?:a|ad|in|per|tra|fra|verso))\s+("
                               + _alternativa(_CONTESTO) + r")(?!\w)"
                               + r"|^\s*(" + _alternativa(_CONTESTO) + r")\s*[,:–—-]")


PRIMA_MAIUSCOLA = re.compile(r"\b([A-ZÀ-Ý][\w']*)[ \t]+$")
# parole con la maiuscola che non fanno parte del nome del luogo ("Le Isole Eolie", "A Noto")
PAROLINE = set("""le la il lo gli i l' un una uno a ad in da di per tra fra su con al allo alla ai agli
    alle dal dallo dalla dai dagli dalle del dello della dei degli delle nel nello nella nei negli
    nelle sul sullo sulla sui sugli sulle e ed anche ma ecco verso oggi domani tutta tutto""".split())


def trova_luogo(titolo, desc):
    """Il luogo più citato (il titolo vale 3 volte la descrizione), o None."""
    punti = Counter()
    for testo, peso in ((titolo, 3), (desc, 1)):
        testo = NON_LUOGHI.sub(" ", testo.replace("’", "'").replace("‘", "'"))
        for r in (R_LUOGHI, R_LUOGHI_CONTESTO):
            for m in r.finditer(testo):
                # parte di un nome più lungo ("San Gavino Monreale", "Teatro Vittoria")? si salta
                prima = PRIMA_MAIUSCOLA.search(testo, 0, m.start())
                if r is R_LUOGHI and prima and prima.group(1).lower() not in PAROLINE:
                    continue
                nome = m.group(1) or m.group(2)
                punti[LUOGHI[nome]["luogo"]] += peso
    if not punti:
        return None
    migliore = max(punti, key=punti.get)          # a parità vince il primo trovato
    return next(v for v in LUOGHI.values() if v["luogo"] == migliore)


def geolocalizza(a):
    for k in ("luogo", "comune", "lat", "lon"):
        a.pop(k, None)
    luogo = trova_luogo(a["titolo"], a.get("desc", ""))
    if luogo:
        a.update({k: luogo[k] for k in ("luogo", "comune", "lat", "lon")})
        a["provincia"] = luogo["provincia"]
    return a


def parole(t):
    return {w for w in re.findall(r"\w+", t.lower()) if len(w) > 3}


def togli_doppioni(articoli):
    """Titoli con metà delle parole in comune = stessa notizia: resta la prima (la più recente)."""
    tenuti = []
    for a in articoli:
        p = parole(a["titolo"])
        doppio = next((t for t in tenuti
                       if p and len(p & t["_p"]) / len(p | t["_p"]) >= 0.5), None)
        if doppio:
            if not doppio.get("img") and a.get("img"):
                doppio["img"] = a["img"]
            continue
        a["_p"] = p
        tenuti.append(a)
    for t in tenuti:
        t.pop("_p", None)
    return tenuti


# ---------------------------------------------------------------------------
# Immagine mancante: si prende la copertina (og:image) dalla pagina dell'articolo
# ---------------------------------------------------------------------------
def og_image(url):
    try:
        h = scarica(url, limite=300_000, timeout=15).decode("utf8", "ignore")
        h = h.split("</head>")[0]
        for pat in (r'<meta[^>]+property=["\']og:image(?::url)?["\'][^>]*content=["\']([^"\']+)',
                    r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*property=["\']og:image',
                    r'<meta[^>]+name=["\']twitter:image["\'][^>]*content=["\']([^"\']+)'):
            m = re.search(pat, h, re.I)
            if m and not re.search(r"logo|placeholder|default", m.group(1), re.I):
                return https(m.group(1))
    except Exception:
        pass
    return None


def articoli_precedenti():
    sorgente = os.environ.get("ARTICOLI_PRECEDENTI") or USCITA
    try:
        dati = json.loads(scarica(sorgente, timeout=15))
        print(f"precedenti: {len(dati.get('articoli', []))} articoli da {sorgente}")
        return dati.get("articoli", [])
    except Exception as e:
        print(f"precedenti: nessuno ({str(e)[:60]})")
        return []


def main():
    with ThreadPoolExecutor(8) as ex:
        risultati = list(ex.map(leggi_feed, FONTI))

    nuovi = [c for _, lista in risultati for a in lista if (c := classifica(a))]
    vecchi = articoli_precedenti()
    print(f"nuovi a tema turismo: {len(nuovi)}")

    # Gli articoli già noti conservano i dati (es. l'immagine trovata in un giro precedente)
    noti = {a["id"] for a in vecchi}
    tutti = vecchi + [a for a in nuovi if a["id"] not in noti]

    limite = (datetime.now(timezone.utc) - timedelta(days=GIORNI)).isoformat(timespec="minutes")
    tutti = [a for a in tutti if a["data"] >= limite]
    tutti.sort(key=lambda a: a["data"], reverse=True)
    tutti = togli_doppioni(tutti)[:MASSIMO_ARTICOLI]
    # Il luogo si ricalcola per tutti, così le correzioni all'elenco valgono anche per i vecchi articoli
    for a in tutti:
        geolocalizza(a)
    print(f"con un luogo sulla mappa: {sum(1 for a in tutti if 'lat' in a)} su {len(tutti)}")

    senza_img = [a for a in tutti if not a.get("img") and not a.get("img_cercata")][:MAX_IMMAGINI_PER_GIRO]
    with ThreadPoolExecutor(8) as ex:
        for a, img in zip(senza_img, ex.map(lambda a: og_image(a["link"]), senza_img)):
            a["img"] = img
            a["img_cercata"] = 1          # non riprovare a ogni giro

    adesso = datetime.now(timezone.utc).isoformat(timespec="minutes")
    uscita = {
        "aggiornato": adesso,
        "fonti": [{"nome": f["nome"], "articoli_nel_feed": len(l), "ok": bool(l)} for f, l in risultati],
        "temi": list(TEMI),
        "articoli": tutti,
    }
    os.makedirs(os.path.dirname(USCITA), exist_ok=True)
    with open(USCITA, "w", encoding="utf-8") as f:
        json.dump(uscita, f, ensure_ascii=False, separators=(",", ":"))
    print(f"salvati {len(tutti)} articoli in {os.path.normpath(USCITA)}")
    print("per tema:", dict(Counter(a["tema"] for a in tutti)))

    if not any(l for _, l in risultati):
        print("ATTENZIONE: nessun feed raggiungibile")
        if not vecchi:
            sys.exit(1)


if __name__ == "__main__":
    main()
