#!/usr/bin/env python3
"""
Raccoglie articoli a tema turismo dai feed RSS di testate e magazine siciliani
e li salva in public/data/articoli.json, il file che la PWA legge nella pagina Notizie.

Adattato da Rassegna Sicilia (https://github.com/Ghostbiter/rassegna-sicilia).
Usa solo la libreria standard di Python (3.9+): su GitHub Actions non serve installare nulla.

Uso in locale:   python scripts/raccogli_articoli.py
Verifica senza salvare nulla:
  python scripts/raccogli_articoli.py --prova --dettagli         tutte le fonti, articolo per articolo
  python scripts/raccogli_articoli.py --fonte balarm --dettagli  una sola fonte
  python scripts/raccogli_articoli.py --feed URL --dettagli      un feed non ancora in elenco
  (--dettagli senza --prova/--fonte/--feed salva il file come sempre)
Variabili d'ambiente facoltative:
  ARTICOLI_PRECEDENTI  URL o percorso del file già pubblicato: gli articoli dei giri
                       precedenti vengono conservati e uniti a quelli nuovi
  GIORNI               quanti giorni di articoli tenere (default 10)
  AZZERA_ARCHIVIO=1    ignora gli articoli dei giri precedenti e riparte da zero
"""
import argparse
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

import dettagli_evento   # scripts/dettagli_evento.py: data, ora e posto dell'evento dalla pagina

CARTELLA = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.join(CARTELLA, "..", "public", "data", "articoli.json")

GIORNI = int(os.environ.get("GIORNI", 10))
MASSIMO_ARTICOLI = 300
GIORNI_SENZA_FILTRO = 90     # per le fonti con "nessun_filtro" (vedi FONTI)
MAX_PAGINE_PER_GIRO = 80     # pagine di articoli da aprire a ogni giro (data dell'evento, immagine)
USER_AGENT = "Mozilla/5.0 (compatible; SiciliaPWA/1.0)"

# ---------------------------------------------------------------------------
# FONTI
# "filtra": True  -> testata generalista: si tengono solo gli articoli a tema turismo
#           False -> sito già turistico/culturale: si scarta solo la cronaca nera e la politica
# "pagine": N -> legge anche le pagine successive del feed (WordPress ne mostra 10 per pagina)
# "ignora_categorie_escluse": True -> per siti che mettono "Cronaca" su tutto: decidono le parole
# "nessun_filtro": True -> fonte ufficiale (Visit Sicily): si tiene TUTTO, senza filtri di
#           parole o categorie e senza il limite dei GIORNI. Gli articoli restano finché
#           sono nel feed, finché l'evento non è finito, o per GIORNI_SENZA_FILTRO giorni.
# Per aggiungere una fonte basta una riga in più. Gli indirizzi dei feed di solito
# sono /feed, /rss o /feed/rss: si trovano anche cercando "nome sito feed rss".
# ---------------------------------------------------------------------------
FONTI = [
    {"nome": "Balarm",           "url": "http://www.balarm.it/rss",                          "filtra": False},
    {"nome": "PalermoToday",     "url": "https://www.palermotoday.it/rss",                   "filtra": True,
     # esempi di filtri per categoria solo per questa fonte (vedi CATEGORIE più sotto):
     # "escludi_categorie": ["Economia"],
     # "solo_categorie": ["Eventi", "Cultura"],
     },
    {"nome": "CataniaToday",     "url": "https://www.cataniatoday.it/rss",                   "filtra": True},
    {"nome": "AgrigentoNotizie", "url": "https://www.agrigentonotizie.it/rss",               "filtra": True},
    {"nome": "BlogSicilia",      "url": "https://www.blogsicilia.it/feed/",                  "filtra": True},
    {"nome": "LiveSicilia",      "url": "https://livesicilia.it/feed/",                      "filtra": True},
    # ilSicilia: il feed generale è quasi solo cronaca e politica, e il sito mette "Cronaca"
    # su tutti gli articoli (anche sui concerti): si leggono le sezioni Cultura e Turismo
    # e si decide solo con le parole, ignorando CATEGORIE_ESCLUSE
    {"nome": "ilSicilia",        "url": "https://ilsicilia.it/cultura/feed/",                "filtra": True,
     "ignora_categorie_escluse": True},
    {"nome": "ilSicilia Turismo", "url": "https://ilsicilia.it/turismo/feed/",               "filtra": True,
     "ignora_categorie_escluse": True},
    {"nome": "ANSA Sicilia",     "url": "https://www.ansa.it/sicilia/notizie/sicilia_rss.xml", "filtra": True},
    {"nome": "MessinaToday",     "url": "https://www.messinatoday.it/rss",                   "filtra": True},
    {"nome": "SiracusaNews",     "url": "https://www.siracusanews.it/feed/",                 "filtra": True},
    {"nome": "EnnaPress",        "url": "https://www.ennapress.it/feed/",                    "filtra": True},
    {"nome": "il Fatto Nisseno", "url": "https://www.ilfattonisseno.it/feed/",               "filtra": True,
     # notizie nazionali d'agenzia ripubblicate dal sito
     "escludi_categorie": ["Top News Italpress", "adnkronos", "Ultim'ora", "ultimora"]},
    # Siti turistici e locali (Madonie, Cefalù)
    # "in_evidenza": testo del badge; nella pagina Eventi questi articoli stanno in cima
    {"nome": "Visit Sicily",     "url": "https://www.visitsicily.info/feed/",                "filtra": False,
     "nessun_filtro": True,
     "in_evidenza": "Visit Sicily"},
    {"nome": "Visit Sicily Eventi", "url": "https://www.visitsicily.info/evento-new/feed/",   "filtra": False,
     "nessun_filtro": True,
     "pagine": 4,                # il feed mostra 10 eventi per pagina: si leggono i 40 più recenti
     "in_evidenza": "Visit Sicily"},
    {"nome": "SiciliaFan",       "url": "https://www.siciliafan.it/feed/",                   "filtra": False},
    {"nome": "Madonie Press",    "url": "https://www.madoniepress.it/feed/",                 "filtra": True,
     "escludi_categorie": ["Sicilia by Italpress"]},
    {"nome": "Madonie Live",     "url": "https://www.madonielive.com/feed/",                 "filtra": True},
    {"nome": "CefalùNews",       "url": "https://www.cefalunews.org/feed/",                  "filtra": True},
]
FONTI_SENZA_FILTRO = {f["nome"] for f in FONTI if f.get("nessun_filtro")}

# ---------------------------------------------------------------------------
# CATEGORIE DEI FEED
# Molti feed indicano la sezione del giornale di ogni articolo (<category>Cronaca</category>).
# È il filtro più affidabile: la categoria la sceglie la redazione.
#
# CATEGORIE_ESCLUSE vale per tutte le fonti: un articolo in una di queste categorie viene
# scartato, qualunque parola contenga.
# In FONTI, per una singola testata, si possono aggiungere:
#   "escludi_categorie": [...]  altre categorie da scartare solo per quella fonte
#   "solo_categorie":    [...]  tiene SOLO gli articoli di queste categorie; per questi non
#                               servono parole turistiche (resta valido ESCLUDI_SEMPRE)
#
# Maiuscole e accenti non contano ("Attualità" = "attualita"), e "Cronaca" vale anche per
# "Cronaca Palermo" o "Cronaca nera". Gli articoli senza categoria passano al filtro per
# parole come prima. Per vedere le categorie usate da ogni fonte:
#   python scripts/raccogli_articoli.py --prova
# ---------------------------------------------------------------------------
CATEGORIE_ESCLUSE = ["Cronaca", "Attualità", "Politica", "Sport", "Necrologi", "Necrologie",
                     "Giudiziaria", "Giustizia",
                     # articoli d'agenzia che il sito stesso segna da non indicizzare
                     "noindex"]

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

# ---------------------------------------------------------------------------
# ESCLUSIONI, in due elenchi:
#
# ESCLUDI_SEMPRE: basta UNA di queste parole e l'articolo viene scartato, qualunque
# cosa ci sia scritto. Per argomenti che non c'entrano mai con il turismo.
ESCLUDI_SEMPRE = [r"emergenz", r"ospedal", r"arrest", r"omicid", r"uccis", r"rapin", r"spaccio", r"drog[ah]",
                  r"indagat", r"condann", r"sequestr", r"aggredit", r"aggression", r"violenz",
                  r"truff", r"sparatori", r"annegat", r"tribunale", r"giudice", r"consiglio comunale",
                  r"elezion", r"campionato", r"allenator", r"serie [abcd]\b", r"fc\b", r"derby", r"sanità", r"tomb", r"accordo", r"carburant", r"dissest", r"muor", r"finanz", r"sovrappes", r"stress",r"burnout",r"inflazion"]

# ESCLUDI: parole che possono comparire anche in articoli turistici ("Festa dei Morti",
# "museo antimafia", "l'assessore presenta il calendario degli eventi"). Scartano
# l'articolo solo se pesano almeno quanto le parole turistiche trovate.
# Se una parola di qui fa passare articoli sbagliati, spostala in ESCLUDI_SEMPRE.
ESCLUDI = [r"mort[oie]\b", r"furt[oi]\b", r"mafi", r"carabinier", r"polizia", r"procura",
           r"indagin", r"process[oi]\b", r"incident", r"ferit[oia]\b", r"spar[ao]\b", r"incendi",
           r"scompars", r"giunta", r"assessor", r"deputat", r"partito", r"calcio\b", r"rosanero",
           r"rossazzurr", r"maltempo", r"allerta", r"volley", r"basket", r"tifos"]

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
R_ESCLUDI_SEMPRE = re.compile(r"\b(?:" + "|".join(ESCLUDI_SEMPRE) + ")", re.IGNORECASE)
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


# Frase automatica di WordPress (es. Visit Sicily) che finisce nell'anteprima: si toglie
# (sempre in fondo; anche già tagliata a metà dall'anteprima accorciata)
R_WORDPRESS = re.compile(r"(?is)\s*(?:<p>\s*)?The post \S.*$")


def pagine_feed(fonte):
    """Le voci del feed. Con "pagine": N si leggono anche le pagine successive
    (WordPress: ?paged=2, ?paged=3...), perché il feed mostra solo gli ultimi 10 articoli."""
    voci = []
    for n in range(1, fonte.get("pagine", 1) + 1):
        url = fonte["url"] if n == 1 else fonte["url"] + ("&" if "?" in fonte["url"] else "?") + f"paged={n}"
        try:
            root = ET.fromstring(scarica(url).strip())
        except Exception:
            if n == 1:
                raise                     # la prima pagina deve esserci
            break                         # pagine finite (di solito un 404)
        nuove = list(root.iter("item")) or list(root.iter("{%s}entry" % NS["atom"]))
        if not nuove:
            break
        voci += nuove
    return voci


def leggi_feed(fonte):
    try:
        voci = pagine_feed(fonte)
    except Exception as e:
        errore = str(e)[:100]
        print(f"ERRORE {fonte['nome']}: {errore}")
        return fonte, [], errore
    articoli = []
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
        desc = R_WORDPRESS.sub("", desc)
        if not titolo or not link.startswith("http") or not data:
            continue
        articoli.append({"titolo": titolo, "link": link.strip(), "fonte": fonte["nome"],
                         "data": data, "desc": accorcia(testo_pulito(desc)),
                         "img": https(immagine(it)), "_categorie": " ".join(categorie),
                         "_cat": list(dict.fromkeys(c.strip() for c in categorie if c and c.strip())),
                         "_fonte": fonte})
    print(f"ok     {fonte['nome']}: {len(articoli)} articoli nel feed")
    return fonte, articoli, None if articoli else "feed letto ma senza articoli validi"


# ---------------------------------------------------------------------------
# Classificazione
# ---------------------------------------------------------------------------
def parole_trovate(r, testo):
    """Le parole intere che corrispondono (es. "archeolog" -> "archeologico")."""
    return [testo[m.start():m.end() + len(re.match(r"\w*", testo[m.end():]).group())].lower()
            for m in r.finditer(testo)]


def _norm(s):
    s = "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s).strip().lower()


def categoria_in(categorie, elenco):
    """La prima categoria dell'articolo che è nell'elenco ("Cronaca" vale anche per
    "Cronaca Palermo"), oppure None."""
    voci = [_norm(v) for v in elenco]
    for c in categorie:
        n = _norm(c)
        if any(n == v or n.startswith(v + " ") for v in voci):
            return c
    return None


def classifica(a):
    """Assegna tema e provincia. Restituisce None se l'articolo non è a tema turismo
    (il motivo resta in a["_motivo"], le parole trovate in a["_parole"])."""
    testo = f"{a['titolo']} {a['titolo']} {a['desc']} {a.pop('_categorie')}"   # il titolo conta doppio
    trovate = {t: parole_trovate(r, testo) for t, r in R_TEMI.items()}
    punti = {t: len(v) for t, v in trovate.items()}
    turismo = sum(punti.values())
    sempre = parole_trovate(R_ESCLUDI_SEMPRE, testo)
    escluse = parole_trovate(R_ESCLUDI, testo)
    fonte = a.pop("_fonte")
    categorie = a.pop("_cat")
    filtra = fonte.get("filtra", True)
    a["_parole"] = (sorted({w for v in trovate.values() for w in v}), sorted(set(sempre + escluse)))
    # Fonte ufficiale (es. Visit Sicily): si tiene tutto, nessun filtro qui sotto vale
    ammessa = bool(fonte.get("nessun_filtro"))

    if not ammessa and sempre:
        a["_motivo"] = "parola sempre esclusa"
        return None

    # Filtro per categoria del feed
    escluse_qui = ([] if fonte.get("ignora_categorie_escluse") else CATEGORIE_ESCLUSE) + fonte.get("escludi_categorie", [])
    if not ammessa and categoria_in(categorie, escluse_qui):
        a["_motivo"] = "categoria esclusa"
        return None
    if not ammessa and fonte.get("solo_categorie") and categorie:
        if not categoria_in(categorie, fonte["solo_categorie"]):
            a["_motivo"] = "categoria non tra quelle ammesse"
            return None
        ammessa = True            # scelta dalla redazione: non servono parole turistiche

    if not ammessa and filtra and turismo == 0:
        a["_motivo"] = "nessuna parola turistica"
        return None
    if not ammessa and escluse and len(escluse) >= turismo:
        a["_motivo"] = "parole escluse più forti di quelle turistiche"
        return None
    a["tema"] = max(punti, key=punti.get) if turismo else "Viaggi e turismo"
    if fonte.get("in_evidenza"):
        a["in_evidenza"] = fonte["in_evidenza"]
    else:
        a.pop("in_evidenza", None)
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


CAPOLUOGHI = {"Agrigento", "Caltanissetta", "Catania", "Enna", "Messina", "Palermo", "Ragusa",
              "Siracusa", "Trapani"}


def luogo_da_dove(dove):
    """Il luogo dal campo "dove" letto nella pagina (es. "Erice, Trapani" o l'elenco dei
    comuni di un festival). Il capoluogo spesso è solo la provincia: se c'è un solo altro
    comune vince quello; con più comuni vince il capoluogo, se c'è, se no il primo."""
    voci = [LUOGHI[v] for v in re.split(r"\s*[,;]\s*", dove or "") if v in LUOGHI]
    if not voci:
        return None
    altri = [v for v in voci if v["comune"] not in CAPOLUOGHI]
    capoluoghi = [v for v in voci if v["comune"] in CAPOLUOGHI]
    if len(altri) == 1 or (altri and not capoluoghi):
        return altri[0]
    return capoluoghi[0]


def geolocalizza(a):
    for k in ("luogo", "comune", "lat", "lon"):
        a.pop(k, None)
    # prima il titolo e l'anteprima; se non bastano, il luogo dell'evento letto nella pagina
    luogo = trova_luogo(a["titolo"], a.get("desc", "")) or luogo_da_dove(a.get("dove"))
    if luogo:
        a.update({k: luogo[k] for k in ("luogo", "comune", "lat", "lon")})
        a["provincia"] = luogo["provincia"]
    return a


def parole(t):
    return {w for w in re.findall(r"\w+", t.lower()) if len(w) > 3}


def senza_filtro(a):
    """L'articolo viene da una fonte con "nessun_filtro" (es. Visit Sicily)?"""
    return a.get("fonte") in FONTI_SENZA_FILTRO


def evento_non_finito(a, oggi):
    """L'evento descritto dall'articolo è ancora da venire o in corso?"""
    q = a.get("quando") or {}
    giorno = (q.get("fine") or q.get("inizio") or "")[:10]
    return bool(giorno) and giorno >= oggi


def togli_doppioni(articoli):
    """Titoli con metà delle parole in comune = stessa notizia: resta la prima (la più recente),
    a meno che l'altra venga da una fonte in evidenza (es. Visit Sicily)."""
    tenuti = []
    for a in articoli:
        p = parole(a["titolo"])
        doppio = next((t for t in tenuti
                       if p and len(p & t["_p"]) / len(p | t["_p"]) >= 0.5), None)
        if doppio and senza_filtro(a) and senza_filtro(doppio) and a["id"] != doppio["id"]:
            doppio = None             # due articoli diversi della fonte ufficiale: restano entrambi
        if doppio:
            if a.get("in_evidenza") and not doppio.get("in_evidenza"):
                a["_p"] = doppio["_p"]
                a["img"] = a.get("img") or doppio.get("img")
                tenuti[tenuti.index(doppio)] = a
            elif not doppio.get("img") and a.get("img"):
                doppio["img"] = a["img"]
            continue
        a["_p"] = p
        tenuti.append(a)
    for t in tenuti:
        t.pop("_p", None)
    return tenuti


# ---------------------------------------------------------------------------
# Pagina dell'articolo, aperta una volta sola per articolo: data, ora e posto dell'evento,
# un estratto per la scheda nella PWA e, se manca, la copertina (og:image)
# ---------------------------------------------------------------------------
def og_image(pagina):
    h = pagina.split("</head>")[0]
    for pat in (r'<meta[^>]+property=["\']og:image(?::url)?["\'][^>]*content=["\']([^"\']+)',
                r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*property=["\']og:image',
                r'<meta[^>]+name=["\']twitter:image["\'][^>]*content=["\']([^"\']+)'):
        m = re.search(pat, h, re.I)
        # niente loghi o intestazioni del sito ("cropped-...-header.jpg" su WordPress)
        if m and not re.search(r"logo|placeholder|default|header|site-?icon", m.group(1), re.I):
            return https(m.group(1))
    return None


def leggi_pagina(a):
    """Aggiunge all'articolo quando/dove/estratto. Restituisce False se la pagina non si apre."""
    try:
        pagina = scarica(a["link"], limite=2_000_000, timeout=20).decode("utf8", "ignore")
    except Exception:
        a["pagina_errori"] = a.get("pagina_errori", 0) + 1
        return False
    if not a.get("img") or re.search(r"cropped-.*header|logo", a["img"], re.I):
        a["img"] = og_image(pagina)
    try:
        trovati = dettagli_evento.dettagli(pagina, a["titolo"], a.get("desc", ""), a["data"][:10], a.get("tema"))
    except Exception as e:                       # un sito strano non deve fermare la raccolta
        print(f"dettagli non letti ({str(e)[:60]}): {a['link']}")
        trovati = {}
    for k in ("quando", "dove", "estratto"):
        a.pop(k, None)
    a.update(trovati)
    # "Gangi, Palermo" (Visit Sicily elenca anche la provincia): basta il comune
    if a.get("dove") and "," in a["dove"]:
        parti = [p for p in a["dove"].split(", ") if p != a.get("provincia")]
        a["dove"] = ", ".join(parti) or a["dove"]
    a["dettagli_cercati"] = 1                    # non riaprire la pagina a ogni giro
    a.pop("pagina_errori", None)
    return True


def ancora_valido(a):
    """Ripassa un articolo dei giri precedenti dai filtri ATTUALI (parole, categorie, fonti):
    così una parola aggiunta oggi a ESCLUDI_SEMPRE toglie anche gli articoli già salvati.
    Restituisce il motivo per cui va tolto, oppure None se resta."""
    fonte = next((f for f in FONTI if f["nome"] == a.get("fonte")), None)
    if fonte is None:
        return "fonte non più in elenco"
    categorie = a.get("categorie", [])     # presenti solo negli articoli salvati da ora in poi
    copia = {"titolo": a["titolo"], "desc": a.get("desc", ""), "_categorie": " ".join(categorie),
             "_cat": list(categorie), "_fonte": fonte}
    if classifica(copia) is None:
        return copia["_motivo"]
    a["tema"] = copia["tema"]              # il tema segue le parole attuali
    a["desc"] = R_WORDPRESS.sub("", a.get("desc", "")).strip()
    if "in_evidenza" in copia:             # anche l'evidenza segue l'elenco FONTI attuale
        a["in_evidenza"] = copia["in_evidenza"]
    else:
        a.pop("in_evidenza", None)
    return None


def articoli_precedenti():
    if os.environ.get("AZZERA_ARCHIVIO") == "1":
        print("precedenti: archivio azzerato, si riparte solo dagli articoli presenti nei feed")
        return []
    sorgente = os.environ.get("ARTICOLI_PRECEDENTI") or USCITA
    try:
        dati = json.loads(scarica(sorgente, timeout=15))
        print(f"precedenti: {len(dati.get('articoli', []))} articoli da {sorgente}")
        return dati.get("articoli", [])
    except Exception as e:
        print(f"precedenti: nessuno ({str(e)[:60]})")
        return []


class _Conta(dict):
    """{categoria: [articoli, tenuti]} con most_common() ordinato per numero di articoli."""
    def most_common(self, n=None):
        return sorted(self.items(), key=lambda kv: -kv[1][0])[:n]


def conta_categorie(esiti):
    per_fonte = {}
    for e in esiti:
        cat = per_fonte.setdefault(e["fonte"], _Conta())
        for c in e["categorie"] or ["(senza categoria)"]:
            n = cat.setdefault(c, [0, 0])
            n[0] += 1
            n[1] += e["esito"] == "tenuto"
    return per_fonte


# ---------------------------------------------------------------------------
# Riepilogo: per fonte e (con --dettagli) per articolo. Su GitHub Actions finisce anche
# nella pagina dell'esecuzione (Actions -> esecuzione -> Summary).
# ---------------------------------------------------------------------------
def riepilogo(risultati, esiti, salvati, dettagli, tolti=None):
    righe = []
    for fonte, lista, errore in risultati:
        miei = [e for e in esiti if e["fonte"] == fonte["nome"]]
        tenuti = [e for e in miei if e["esito"] == "tenuto"]
        righe.append({
            "fonte": fonte["nome"], "feed": len(lista), "tenuti": len(tenuti),
            "scartati": len(miei) - len(tenuti),
            "luogo": sum(1 for e in tenuti if e["luogo"]),
            "stato": "ERRORE: " + errore if errore and not lista else "ok",
        })

    print("\n" + "=" * 78)
    print(f"{'FONTE':18} {'NEL FEED':>8} {'TENUTI':>7} {'SCARTATI':>9} {'CON LUOGO':>10}   STATO")
    for r in righe:
        print(f"{r['fonte'][:18]:18} {r['feed']:>8} {r['tenuti']:>7} {r['scartati']:>9} {r['luogo']:>10}   {r['stato']}")
    motivi = Counter(e["motivo"] for e in esiti if e["esito"] != "tenuto")
    print("Motivi di scarto:", dict(motivi) or "nessuno")
    print("Temi degli articoli tenuti:", dict(Counter(e["tema"] for e in esiti if e["esito"] == "tenuto")))
    if salvati is not None:
        print(f"Nel file: {salvati} articoli (compresi quelli dei giri precedenti)")
    if tolti:
        print(f"Tolti dall'archivio con i filtri attuali: {sum(tolti.values())} {dict(tolti)}")

    # Categorie usate da ogni fonte, con quanti articoli e quanti tenuti
    per_categoria = conta_categorie(esiti)
    print("\nCATEGORIE PER FONTE (articoli / tenuti) - i nomi sono quelli del feed")
    for fonte, cat in per_categoria.items():
        voci = [f"{c} {n}/{t}" for c, (n, t) in cat.most_common(20)]
        print(f"  {fonte}: {', '.join(voci)}")
    print("=" * 78)

    if dettagli:
        for e in sorted(esiti, key=lambda e: (e["esito"] != "tenuto", e["fonte"])):
            if e["esito"] == "tenuto":
                print(f"\n[TENUTO]   {e['fonte']} | {e['tema']} | luogo: {e['luogo'] or '-'}")
            else:
                print(f"\n[SCARTATO] {e['fonte']} | {e['motivo']}")
            print(f"           {e['titolo']}")
            print(f"           categorie: {', '.join(e['categorie']) or '-'}")
            if e["turismo"] or e["escluse"]:
                print(f"           parole turismo: {', '.join(e['turismo']) or '-'}"
                      f" | parole escluse: {', '.join(e['escluse']) or '-'}")

    file_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if file_summary:
        cella = lambda t: str(t).replace("|", "/").replace("\n", " ")
        md = ["## Raccolta articoli", "",
              "| Fonte | Nel feed | Tenuti | Scartati | Con luogo | Stato |", "|---|---:|---:|---:|---:|---|"]
        md += [f"| {r['fonte']} | {r['feed']} | {r['tenuti']} | {r['scartati']} | {r['luogo']} | {cella(r['stato'])} |"
               for r in righe]
        md += ["", f"**Motivi di scarto:** {', '.join(f'{k}: {v}' for k, v in motivi.items()) or 'nessuno'}"]
        if salvati is not None:
            md += [f"**Nel file:** {salvati} articoli"]
        if tolti:
            md += [f"**Tolti dall'archivio con i filtri attuali:** {sum(tolti.values())} "
                   f"({', '.join(f'{k}: {v}' for k, v in tolti.items())})"]
        md += ["", "<details><summary>Categorie per fonte</summary>", "",
               "| Fonte | Categoria (come nel feed) | Articoli | Tenuti |", "|---|---|---:|---:|"]
        for fonte, cat in per_categoria.items():
            md += [f"| {fonte} | {cella(c)} | {n} | {t} |" for c, (n, t) in cat.most_common(30)]
        md += ["", "</details>"]
        for titolo, gruppo in (("Articoli tenuti", "tenuto"), ("Articoli scartati", "scartato")):
            sel = [e for e in esiti if (e["esito"] == "tenuto") == (gruppo == "tenuto")][:300]
            md += ["", f"<details><summary>{titolo} ({len(sel)})</summary>", "",
                   "| Fonte | Titolo | Categoria | " + ("Tema | Luogo |" if gruppo == "tenuto" else "Motivo |") + " Parole |",
                   "|---|---|---|" + ("---|---|" if gruppo == "tenuto" else "---|") + "---|"]
            for e in sel:
                parole = ", ".join(e["turismo"]) + (" / escluse: " + ", ".join(e["escluse"]) if e["escluse"] else "")
                mezzo = (f"{cella(e['tema'])} | {cella(e['luogo'] or '-')}" if gruppo == "tenuto"
                         else cella(e["motivo"]))
                md.append(f"| {e['fonte']} | [{cella(e['titolo'])}]({e['link']}) | {cella(', '.join(e['categorie']) or '-')} "
                          f"| {mezzo} | {cella(parole)} |")
            md += ["", "</details>"]
        with open(file_summary, "a", encoding="utf-8") as f:
            f.write("\n".join(md) + "\n")


def argomenti():
    p = argparse.ArgumentParser(description="Raccoglie gli articoli turistici dai feed RSS.")
    p.add_argument("--prova", action="store_true",
                   help="legge e filtra tutte le fonti senza salvare il file degli articoli")
    p.add_argument("--dettagli", action="store_true",
                   help="mostra ogni articolo: tenuto o scartato, perché, parole trovate e luogo")
    p.add_argument("--fonte", help="prova solo le fonti il cui nome contiene questo testo (non salva)")
    p.add_argument("--feed", help="prova un feed non ancora in elenco, es. https://www.messinatoday.it/rss (non salva)")
    p.add_argument("--non-filtrare", action="store_true",
                   help="con --feed: trattalo come sito turistico (come filtra=False)")
    return p.parse_args()


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # accenti anche su Windows
    except Exception:
        pass
    arg = argomenti()

    fonti = FONTI
    if arg.feed:
        fonti = [{"nome": "Feed di prova", "url": arg.feed, "filtra": not arg.non_filtrare}]
    elif arg.fonte:
        fonti = [f for f in FONTI if arg.fonte.lower() in f["nome"].lower()]
        if not fonti:
            sys.exit(f"Nessuna fonte contiene '{arg.fonte}'. Fonti: {', '.join(f['nome'] for f in FONTI)}")
    prova = bool(arg.prova or arg.feed or arg.fonte)
    if prova:
        print("MODALITÀ PROVA: il file degli articoli non viene modificato\n")

    with ThreadPoolExecutor(8) as ex:
        risultati = list(ex.map(leggi_feed, fonti))

    # Classificazione, annotando l'esito di ogni articolo per il riepilogo
    limite = (datetime.now(timezone.utc) - timedelta(days=GIORNI)).isoformat(timespec="minutes")
    nuovi, esiti = [], []
    for _, lista, _ in risultati:
        for a in lista:
            titolo, link, fonte, categorie = a["titolo"], a["link"], a["fonte"], a["_cat"]
            c = classifica(a)
            turismo, escluse = a.pop("_parole")
            esito = {"fonte": fonte, "titolo": titolo, "link": link, "turismo": turismo, "escluse": escluse,
                     "categorie": categorie,
                     "esito": "scartato", "motivo": a.pop("_motivo", None), "tema": None, "luogo": None}
            if c and c["data"] < limite and not senza_filtro(c):
                esito["motivo"] = f"più vecchio di {GIORNI} giorni"
            elif c:
                luogo = trova_luogo(c["titolo"], c["desc"])
                esito.update(esito="tenuto", tema=c["tema"], luogo=luogo and luogo["luogo"], id=c["id"])
                c["categorie"] = categorie
                nuovi.append(c)
            esiti.append(esito)

    # Stessa notizia da più fonti (o ripetuta): nel riepilogo resta tenuta solo la prima
    unici = {a["id"] for a in togli_doppioni(sorted((dict(a) for a in nuovi), key=lambda a: a["data"], reverse=True))}
    for e in esiti:
        if e["esito"] == "tenuto" and e["id"] not in unici:
            e.update(esito="scartato", motivo="doppione di un altro articolo")

    if prova:
        riepilogo(risultati, esiti, None, arg.dettagli)
        return

    vecchi = articoli_precedenti()
    # Anche gli articoli dei giri precedenti ripassano dai filtri attuali
    tolti = Counter()
    rimasti = []
    for a in vecchi:
        motivo = ancora_valido(a)
        if motivo:
            tolti[motivo] += 1
            if arg.dettagli:
                print(f"[TOLTO]    {a.get('fonte')} | {motivo} | {a['titolo']}")
        else:
            rimasti.append(a)
    if tolti:
        print(f"tolti dai giri precedenti con i filtri attuali: {sum(tolti.values())} {dict(tolti)}")
    vecchi = rimasti
    print(f"nuovi a tema turismo: {len(nuovi)}")

    # Gli articoli già noti conservano i dati (es. l'immagine trovata in un giro precedente)
    noti = {a["id"] for a in vecchi}
    tutti = vecchi + [a for a in nuovi if a["id"] not in noti]

    # Le fonti senza filtro non scadono dopo GIORNI: restano finché sono nel feed, finché
    # l'evento non è finito, o comunque per GIORNI_SENZA_FILTRO giorni
    oggi = datetime.now(timezone.utc).date().isoformat()
    limite_lungo = (datetime.now(timezone.utc) - timedelta(days=GIORNI_SENZA_FILTRO)).isoformat(timespec="minutes")
    nel_feed = {a["id"] for a in nuovi}
    tutti = [a for a in tutti if a["data"] >= limite
             or (senza_filtro(a) and (a["id"] in nel_feed or evento_non_finito(a, oggi) or a["data"] >= limite_lungo))]
    tutti.sort(key=lambda a: a["data"], reverse=True)
    tutti = togli_doppioni(tutti)
    # il tetto MASSIMO_ARTICOLI vale solo per le altre fonti
    ufficiali = [a for a in tutti if senza_filtro(a)]
    altri = [a for a in tutti if not senza_filtro(a)][:max(0, MASSIMO_ARTICOLI - len(ufficiali))]
    tutti = sorted(ufficiali + altri, key=lambda a: a["data"], reverse=True)
    # Il luogo si ricalcola per tutti, così le correzioni all'elenco valgono anche per i vecchi articoli
    for a in tutti:
        geolocalizza(a)
    print(f"con un luogo sulla mappa: {sum(1 for a in tutti if 'lat' in a)} su {len(tutti)}")

    # Pagine degli articoli nuovi (e di quelli dei giri precedenti non ancora letti):
    # al massimo 3 tentativi per pagina, se il sito non risponde
    da_leggere = [a for a in tutti if not a.get("dettagli_cercati")
                  and a.get("pagina_errori", 0) < 3][:MAX_PAGINE_PER_GIRO]
    with ThreadPoolExecutor(8) as ex:
        lette = sum(ex.map(leggi_pagina, da_leggere))
    for a in tutti:
        a.pop("img_cercata", None)        # vecchio segno, sostituito da dettagli_cercati
    # il "dove" appena letto nelle pagine può dare il luogo a chi non l'aveva
    for a in da_leggere:
        geolocalizza(a)
    # fonti senza filtro: via gli eventi già conclusi (le pagine successive del feed ne contengono)
    conclusi = [a for a in tutti if senza_filtro(a) and a.get("quando") and not evento_non_finito(a, oggi)]
    if conclusi:
        print(f"eventi conclusi tolti (fonti senza filtro): {len(conclusi)}")
        tutti = [a for a in tutti if a not in conclusi]
    print(f"con un luogo sulla mappa (dopo le pagine): {sum(1 for a in tutti if 'lat' in a)} su {len(tutti)}")
    con_data = sum(1 for a in tutti if a.get("quando"))
    print(f"pagine lette: {lette} su {len(da_leggere)}; con la data dell'evento: {con_data} su {len(tutti)}")

    adesso = datetime.now(timezone.utc).isoformat(timespec="minutes")
    uscita = {
        "aggiornato": adesso,
        "fonti": [{"nome": f["nome"], "articoli_nel_feed": len(l), "ok": bool(l)} for f, l, _ in risultati],
        "temi": list(TEMI),
        "articoli": [{k: v for k, v in a.items() if not k.startswith("_")} for a in tutti],
    }
    os.makedirs(os.path.dirname(USCITA), exist_ok=True)
    with open(USCITA, "w", encoding="utf-8") as f:
        json.dump(uscita, f, ensure_ascii=False, separators=(",", ":"))
    print(f"salvati {len(tutti)} articoli in {os.path.normpath(USCITA)}")

    riepilogo(risultati, esiti, len(tutti), arg.dettagli, tolti)

    if not any(l for _, l, _ in risultati):
        print("ATTENZIONE: nessun feed raggiungibile")
        if not vecchi:
            sys.exit(1)


if __name__ == "__main__":
    main()