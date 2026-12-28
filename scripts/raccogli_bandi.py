"""
Raccolta dei BANDI per gli operatori turistici -> public/data/bandi.json
(solo libreria standard di Python, come raccogli_articoli.py).

Fonti (FONTI_BANDI, sotto): ognuna ha un "tipo" che dice come leggerla:
  regione   elenco bandi di regione.sicilia.it filtrato per struttura (pagina HTML)
  fesr      tabelle degli avvisi attivi del PR FESR di EuroInfoSicilia (API WordPress)
  wp_api    articoli di una categoria WordPress (IRFIS, "Misure aperte")
  feed      feed RSS, solo gli articoli di una categoria (Ministero del Turismo)
  servizi   servizi digitali per gli operatori (Portale operatori italia.it) -> "strumenti"

Per ogni bando: titolo, ente, link, tipo, scadenza (se si trova), dotazione (se c'è),
descrizione breve e "settore":
  turismo   bando pensato per il turismo (strutture ricettive, eventi, guide...)
  imprese   incentivo per tutte le imprese, valido anche per quelle turistiche
I bandi che non sono né l'uno né l'altro (sanità, mutui prima casa...) vengono scartati.

I bandi dei giri precedenti restano (file già pubblicato, BANDI_PRECEDENTI) finché non
sono scaduti da più di GIORNI_DOPO_SCADENZA giorni, o, se la scadenza non si conosce,
per GIORNI_SENZA_SCADENZA giorni dalla prima volta che sono stati visti.

Uso:
  python scripts/raccogli_bandi.py              raccoglie e salva
  python scripts/raccogli_bandi.py --prova      mostra cosa troverebbe, senza salvare
  python scripts/raccogli_bandi.py --prova --fonte IRFIS
Variabili d'ambiente:
  BANDI_PRECEDENTI   URL o percorso del bandi.json già pubblicato (default: il file locale)
"""
import argparse
import hashlib
import html
import json
import os
import re
import ssl
import sys
import time
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
USCITA = RADICE / "public" / "data" / "bandi.json"
CERTIFICATI = Path(__file__).resolve().parent / "certificati"

USER_AGENT = "Mozilla/5.0 (compatible; SiciliaPWA/1.0)"
# Alcuni siti (Ministero del Turismo, protetto da Radware) bloccano i nomi "da robot":
# per quelle fonti si usa il nome di un browser comune (browser: True)
USER_AGENT_BROWSER = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")

GIORNI_DOPO_SCADENZA = 30     # un bando scaduto resta visibile (come "Scaduto") per un mese
GIORNI_SENZA_SCADENZA = 180   # senza scadenza nota resta 6 mesi dalla prima volta che si vede
LUNGHEZZA_DESCRIZIONE = 400

FONTI_BANDI = [
    {
        "nome": "Regione Siciliana",
        "ente": "Regione Siciliana – Dipartimento del Turismo, dello Sport e dello Spettacolo",
        "tipo": "regione",
        # group 18 = Dipartimento del turismo; expired 0 = non scaduti
        "url": "https://www.regione.sicilia.it/istituzioni/servizi-informativi/bandi"
               "?f%5B0%5D=expired%3A0&f%5B1%5D=group%3A18",
        "pagine": 3,
        "settore": "turismo",
    },
    {
        "nome": "EuroInfoSicilia",
        "ente": "Regione Siciliana – PR FESR Sicilia 2021-2027",
        "tipo": "fesr",
        # la pagina "Elenco degli avvisi attivi nell'ambito del PR FESR 2021-2027"
        "url": "https://www.euroinfosicilia.it/wp-json/wp/v2/pages/154912",
        "pagina": "https://www.euroinfosicilia.it/elenco-degli-avvisi-attivi-nellambito-del-pr-fesr-2021-2027/",
        "certificati": "euroinfosicilia.pem",   # il server non invia gli intermedi
    },
    {
        "nome": "IRFIS",
        "ente": "IRFIS FinSicilia",
        "tipo": "wp_api",
        # categoria 46 = "Misure aperte"
        "url": "https://www.irfis.it/wp-json/wp/v2/posts?categories=46&per_page=50"
               "&_fields=id,date,link,title,content",
    },
    {
        "nome": "Ministero del Turismo",
        "ente": "Ministero del Turismo",
        "tipo": "feed",
        "url": "https://www.ministeroturismo.gov.it/feed/",
        "pagine": 5,                 # 10 articoli per pagina, gli avvisi sono pochi
        "categoria": "Avvisi pubblici",
        "settore": "turismo",
        "browser": True,
    },
    {
        "nome": "Portale operatori italia.it",
        "ente": "Ministero del Turismo – italia.it",
        "tipo": "servizi",
        "url": "https://portaleoperatori.italia.it/api/services?pagination%5BpageSize%5D=100&populate=*",
        "pagina": "https://portaleoperatori.italia.it/services/",
    },
]

# ---------------------------------------------------------------------------
# Parole per decidere il settore (titolo + inizio del testo, minuscolo)
# ---------------------------------------------------------------------------
PAROLE_TURISMO = [
    "turis", "ricettiv", "alberghier", "extralberghier", "albergh", "b&b", "agrituris",
    "ospitalità", "guida turistica", "guide turistiche", "fiere", "fieristic", "eventi",
    "spettacolo", "festival", "manifestazion", "promozione del territorio", "unesco",
    "destinazion", "accoglienza", "ristorazion", "balneari", "termal", "cineturismo",
    "borghi", "cammini", "itinerari",
]
PAROLE_IMPRESE = [
    "impres", "pmi", "mpmi", "startup", "start-up", "investiment", "fondo perduto",
    "finanziamenti agevolati", "credito d'imposta", "assunzion", "capitale circolante",
    "transizione digitale", "transizione tecnologica", "internazionalizzazion",
]
# Una basta per scartare: non sono bandi per gli operatori
ESCLUDI = [
    "prima casa", "prestiti al consumo", "sovraindebitamento", "povertà energetica",
    "studenti universitari", "interpello", "ricorso presentato", "consegnatario",
    "personale del comparto", "alienazione", "avviso pubblico di vendita", "graduatoria",
    "elenco istanze", "alloggi", "ospedalier", "sanitari", "editoria",
]
# Dipartimenti delle tabelle FESR
DIPARTIMENTI_TURISMO = ["turismo", "beni culturali"]
DIPARTIMENTI_IMPRESE = ["attività produttive"]

MESI = {m: i for i, m in enumerate(
    ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto",
     "settembre", "ottobre", "novembre", "dicembre"], 1)}


# ---------------------------------------------------------------------------
# Utilità
# ---------------------------------------------------------------------------
def scarica(url, fonte=None, timeout=30, limite=5_000_000):
    if not url.startswith(("http://", "https://")):   # file locale
        return Path(url).read_bytes()
    fonte = fonte or {}
    intestazioni = {
        "User-Agent": USER_AGENT_BROWSER if fonte.get("browser") else USER_AGENT,
        "Accept-Language": "it-IT,it;q=0.9",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/rss+xml,*/*;q=0.8",
    }
    contesto = ssl.create_default_context()
    if fonte.get("certificati"):
        contesto.load_verify_locations(CERTIFICATI / fonte["certificati"])
    req = urllib.request.Request(url, headers=intestazioni)
    with urllib.request.urlopen(req, timeout=timeout, context=contesto) as r:
        return r.read(limite)


def testo(s):
    s = re.sub(r"<(script|style)\b.*?</\1>", " ", s or "", flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>|</p>|</li>|</h\d>", "\n", s, flags=re.I)
    # due volte: alcuni siti codificano due volte ("&amp;nbsp;")
    s = html.unescape(html.unescape(re.sub(r"<[^>]+>", " ", s)))
    s = re.sub(r"[ \t\u00a0]+", " ", s)
    return re.sub(r"\s*\n\s*", "\n", s).strip()


def una_riga(s):
    return re.sub(r"\s+", " ", s or "").strip()


def accorcia(s, n=LUNGHEZZA_DESCRIZIONE):
    s = una_riga(s)
    if len(s) <= n:
        return s
    return s[:n].rsplit(" ", 1)[0].rstrip(",.;:–-") + "…"


# Da qui in poi il testo delle pagine è "di servizio" (allegati, FAQ, date di aggiornamento)
R_FINE_DESCRIZIONE = re.compile(
    r"L[’']avviso (?:e i relativi allegati )?(?:è|sono) consultabil|La scheda prodotto|"
    r"La documentazione è disponibile|\bFAQ\b|Allegati avviso|Scheda prodotto|Modello domanda|"
    r"Aggiornamenti (?:sulla )?misura|Data pubblicazione", re.I)


def descrizione_da(corpo, titolo):
    """Descrizione leggibile: senza il titolo ripetuto all'inizio e senza la parte finale
    con allegati e FAQ. None se resta troppo poco."""
    d = una_riga(corpo)
    # il testo comincia spesso col titolo (punteggiatura a parte): si salta parola per parola
    parole_titolo = re.findall(r"\w+", re.sub(r"^avviso(?: pubblico)?\b", "", titolo, flags=re.I).lower())
    pezzi = list(re.finditer(r"\w+", d))
    if parole_titolo and len(pezzi) >= len(parole_titolo) and \
            [p.group().lower() for p in pezzi[:len(parole_titolo)]] == parole_titolo:
        d = d[pezzi[len(parole_titolo) - 1].end():]
    m = R_FINE_DESCRIZIONE.search(d)
    if m:
        d = d[:m.start()]
    d = d.strip(" -–:;,.")
    return accorcia(d, 320) if len(d) >= 40 else None


def assoluto(base, href):
    return urllib.parse.urljoin(base, html.unescape(href.strip()))


def id_bando(link):
    return hashlib.sha1(link.encode()).hexdigest()[:12]


def oggi():
    return date.today()


# ---------------------------------------------------------------------------
# Date in italiano
# ---------------------------------------------------------------------------
R_DATA_NUM = re.compile(r"\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b")
R_DATA_LETTERE = re.compile(r"\b(\d{1,2})(?:°|º)?\s+(" + "|".join(MESI) + r")\s+(\d{4})\b", re.I)
# frasi che annunciano una scadenza
R_SCADENZA = re.compile(
    r"scadenz\w*|scade\b|entro\b|non oltre|fino al(?:le)?\b|termine\b|chiusura|"
    r"presentazione delle (?:domande|istanze|candidature)", re.I)


def data_da(g, m, a):
    a = int(a)
    if a < 100:
        a += 2000
    try:
        return date(a, int(m), int(g))
    except ValueError:
        return None


def date_nel_testo(s):
    """Tutte le date del testo con la loro posizione: [(posizione, date)]"""
    trovate = []
    for m in R_DATA_NUM.finditer(s):
        d = data_da(*m.groups())
        if d:
            trovate.append((m.start(), d))
    for m in R_DATA_LETTERE.finditer(s):
        d = data_da(m.group(1), MESI[m.group(2).lower()], m.group(3))
        if d:
            trovate.append((m.start(), d))
    return trovate


def scadenza_dal_testo(s, pubblicato=None):
    """La scadenza scritta nel testo: le date che seguono (entro 120 caratteri) parole come
    "scadenza", "entro", "fino al", "termine". Se ce ne sono più di una (proroghe, finestre)
    vale la più lontana. Le date prima della pubblicazione non contano."""
    s = una_riga(s)
    candidate = []
    for pos, d in date_nel_testo(s):
        prima = s[max(0, pos - 120):pos]
        if R_SCADENZA.search(prima) and (not pubblicato or d >= pubblicato):
            candidate.append(d)
    return max(candidate) if candidate else None


# ---------------------------------------------------------------------------
# Settore: turismo / imprese / None (scartato)
# ---------------------------------------------------------------------------
def contiene(s, parole):
    return [p for p in parole if p in s]


def settore_di(titolo, corpo="", predefinito=None):
    t = (titolo + " " + corpo[:1500]).lower()
    if contiene(titolo.lower(), ESCLUDI):
        return None, "esclusa: " + ", ".join(contiene(titolo.lower(), ESCLUDI))
    if predefinito:
        return predefinito, "fonte del turismo"
    if contiene(titolo.lower(), PAROLE_TURISMO) or len(contiene(t, PAROLE_TURISMO)) >= 2:
        return "turismo", ", ".join(contiene(t, PAROLE_TURISMO)[:4])
    if contiene(t, PAROLE_IMPRESE):
        return "imprese", ", ".join(contiene(t, PAROLE_IMPRESE)[:4])
    return None, "nessuna parola del turismo o delle imprese"


# ---------------------------------------------------------------------------
# Lettori delle fonti: ognuno restituisce (bandi, scartati)
# ---------------------------------------------------------------------------
def nuovo_bando(fonte, titolo, link, **campi):
    b = {"id": id_bando(link), "titolo": una_riga(titolo), "fonte": fonte["nome"],
         "ente": fonte["ente"], "link": link}
    b.update({k: v for k, v in campi.items() if v not in (None, "", [])})
    return b


def leggi_regione(fonte):
    bandi, scartati, visti = [], [], set()
    for pagina in range(fonte.get("pagine", 1)):
        url = fonte["url"] + (f"&page={pagina}" if pagina else "")
        s = scarica(url, fonte).decode("utf-8", "replace")
        schede = re.findall(r"<article\b.*?</article>", s, re.S)
        if not schede:
            break
        for a in schede:
            m = re.search(r'<h5[^>]*>\s*<a href="([^"]+)"[^>]*>(.*?)</a>', a, re.S)
            if not m:
                continue
            link, titolo = assoluto(url, m.group(1)), testo(m.group(2))
            if link in visti:
                continue
            visti.add(link)
            tipo = una_riga(testo(re.search(r'__category">(.*?)<', a, re.S).group(1))) if "__category" in a else None
            scadenza_testo = testo(re.search(r'__deadline[^>]*>(.*?)</div>', a, re.S).group(1)) if "__deadline" in a else ""
            if "scaduto" in scadenza_testo.lower():
                scartati.append((titolo, "scaduto"))
                continue
            date = date_nel_testo(scadenza_testo)
            settore, motivo = settore_di(titolo, predefinito=fonte.get("settore"))
            if not settore:
                scartati.append((titolo, motivo))
                continue
            ora = re.search(r"(\d{1,2}:\d{2})", scadenza_testo)
            bandi.append(nuovo_bando(
                fonte, titolo, link, tipo=tipo, settore=settore,
                scadenza=date[0][1].isoformat() if date else None,
                ora_scadenza=ora.group(1) if ora and date else None,
                scadenza_da="fonte" if date else None))
        time.sleep(1)
    return bandi, scartati


def leggi_fesr(fonte):
    dati = json.loads(scarica(fonte["url"], fonte))
    corpo = dati["content"]["rendered"]
    bandi, scartati = [], []
    # le tabelle sono precedute da un titolo "OP - 1 | Una Sicilia più competitiva..."
    pezzi = re.split(r"(<table\b.*?</table>)", corpo, flags=re.S)
    programma = None
    for pezzo in pezzi:
        if not pezzo.startswith("<table"):
            righe = [r for r in testo(pezzo).split("\n") if r.strip()]
            if righe:
                programma = righe[-1]
            continue
        for tr in re.findall(r"<tr\b.*?</tr>", pezzo, re.S):
            celle = re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", tr, re.S)
            if len(celle) < 5:
                continue
            azione, dipartimento, avviso, dotazione, scadenza = celle[:5]
            m = re.search(r'href="([^"]+)"', avviso)
            titolo = una_riga(testo(avviso))
            if not m or not titolo or titolo.upper().startswith("AVVISO (TITOLO"):
                continue
            dip = una_riga(testo(dipartimento))
            d = dip.lower()
            if any(x in d for x in DIPARTIMENTI_TURISMO):
                settore, motivo = "turismo", "dipartimento " + dip
            elif any(x in d for x in DIPARTIMENTI_IMPRESE):
                settore, motivo = "imprese", "dipartimento " + dip
            else:
                settore, motivo = settore_di(titolo)
            if not settore:
                scartati.append((titolo, f"{motivo} (dip. {dip})"))
                continue
            importo = re.sub(r"[^\d]", "", testo(dotazione))
            date = date_nel_testo(testo(scadenza))
            bandi.append(nuovo_bando(
                fonte, titolo, assoluto(fonte["pagina"], m.group(1)),
                tipo="Avviso PR FESR", settore=settore,
                descrizione=f"Azione {una_riga(testo(azione))} del PR FESR Sicilia 2021-2027 – "
                            f"Dipartimento {dip}" + (f" ({programma})" if programma else "") + ".",
                dotazione=int(importo) if importo else None,
                scadenza=date[0][1].isoformat() if date else None,
                scadenza_da="fonte" if date else None))
    return bandi, scartati


def leggi_wp_api(fonte):
    bandi, scartati = [], []
    for p in json.loads(scarica(fonte["url"], fonte)):
        titolo = testo(p["title"]["rendered"])
        corpo = testo(p["content"]["rendered"])
        pubblicato = datetime.fromisoformat(p["date"]).date()
        settore, motivo = settore_di(titolo, corpo, fonte.get("settore"))
        if not settore:
            scartati.append((titolo, motivo))
            continue
        scadenza = scadenza_dal_testo(corpo, pubblicato)
        bandi.append(nuovo_bando(
            fonte, titolo, p["link"], tipo="Misura agevolativa", settore=settore,
            descrizione=descrizione_da(corpo, titolo), pubblicato=pubblicato.isoformat(),
            scadenza=scadenza.isoformat() if scadenza else None,
            scadenza_da="testo" if scadenza else None))
    return bandi, scartati


def leggi_feed(fonte):
    bandi, scartati, visti = [], [], set()
    for pagina in range(1, fonte.get("pagine", 1) + 1):
        url = fonte["url"] + (f"?paged={pagina}" if pagina > 1 else "")
        try:
            s = scarica(url, fonte).decode("utf-8", "replace")
        except Exception as e:   # pagine oltre l'ultima: 404
            if pagina == 1:
                raise
            print(f"   pagina {pagina}: {e}")
            break
        if "Radware" in s[:3000] and "<rss" not in s[:3000]:
            raise RuntimeError("bloccato dalla protezione antibot del sito (Radware)")
        for item in re.findall(r"<item>(.*?)</item>", s, re.S):
            categorie = [html.unescape(c) for c in re.findall(r"<category>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</category>", item, re.S)]
            titolo = testo(re.search(r"<title>(.*?)</title>", item, re.S).group(1))
            link = una_riga(re.search(r"<link>(.*?)</link>", item, re.S).group(1))
            if link in visti:
                continue
            visti.add(link)
            if fonte.get("categoria") and fonte["categoria"] not in categorie:
                continue   # notizie e rassegna stampa: non sono bandi (non si contano come scarti)
            m = re.search(r"<content:encoded>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</content:encoded>", item, re.S) \
                or re.search(r"<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</description>", item, re.S)
            corpo = testo(m.group(1)) if m else ""
            data_pub = re.search(r"<pubDate>(.*?)</pubDate>", item)
            pubblicato = None
            if data_pub:
                try:
                    pubblicato = datetime.strptime(data_pub.group(1).strip()[:16], "%a, %d %b %Y").date()
                except ValueError:
                    pass
            settore, motivo = settore_di(titolo, corpo, fonte.get("settore"))
            if not settore:
                scartati.append((titolo, motivo))
                continue
            scadenza = scadenza_dal_testo(corpo, pubblicato)
            bandi.append(nuovo_bando(
                fonte, titolo, link, tipo="Avviso pubblico", settore=settore,
                descrizione=descrizione_da(corpo, titolo), pubblicato=pubblicato.isoformat() if pubblicato else None,
                scadenza=scadenza.isoformat() if scadenza else None,
                scadenza_da="testo" if scadenza else None))
        time.sleep(2)
    return bandi, scartati


def leggi_servizi(fonte):
    """Servizi digitali del Portale operatori: non sono bandi, vanno negli "strumenti"."""
    strumenti = []
    for s in json.loads(scarica(fonte["url"], fonte))["data"]:
        a = s["attributes"]
        categoria = ((a.get("services_category") or {}).get("data") or {}).get("attributes", {}).get("nome")
        esterno = a.get("external_service") or {}
        strumenti.append({
            "titolo": una_riga(a["titolo"]),
            "descrizione": accorcia(a.get("sottotitolo") or testo(a.get("descrizione")), 220),
            "categoria": categoria,
            "fonte": fonte["nome"],
            "link": fonte["pagina"],
            "accesso": bool(esterno.get("must_be_logged")),   # serve l'accesso al portale
        })
    return strumenti


LETTORI = {"regione": leggi_regione, "fesr": leggi_fesr, "wp_api": leggi_wp_api, "feed": leggi_feed}


# ---------------------------------------------------------------------------
# Archivio: i bandi dei giri precedenti
# ---------------------------------------------------------------------------
def carica_precedenti():
    sorgente = os.environ.get("BANDI_PRECEDENTI") or str(USCITA)
    try:
        dati = json.loads(scarica(sorgente))
        print(f"Bandi precedenti: {len(dati.get('bandi', []))} da {sorgente}")
        return dati
    except Exception as e:
        print(f"Nessun archivio precedente ({sorgente}): {e}")
        return {}


def ancora_valido(b, adesso):
    if b.get("scadenza"):
        return date.fromisoformat(b["scadenza"]) >= adesso - timedelta(days=GIORNI_DOPO_SCADENZA)
    visto = b.get("visto_il") or b.get("pubblicato")
    return not visto or date.fromisoformat(visto[:10]) >= adesso - timedelta(days=GIORNI_SENZA_SCADENZA)


def unisci(nuovi, precedenti, adesso):
    """I nuovi vincono (dati aggiornati) ma conservano la data della prima volta che sono
    stati visti; i vecchi non più nelle fonti restano finché sono validi."""
    vecchi = {b["id"]: b for b in precedenti}
    tutti = {}
    for b in nuovi:
        b["visto_il"] = vecchi.get(b["id"], {}).get("visto_il") or adesso.isoformat()
        tutti[b["id"]] = b
    for b in precedenti:
        if b["id"] not in tutti:
            tutti[b["id"]] = b
    return [b for b in tutti.values() if ancora_valido(b, adesso)]


# ---------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description="Raccoglie i bandi per gli operatori turistici")
    ap.add_argument("--prova", action="store_true", help="mostra i risultati senza salvare")
    ap.add_argument("--fonte", help="legge solo questa fonte (nome o parte del nome)")
    args = ap.parse_args()

    adesso = oggi()
    fonti = [f for f in FONTI_BANDI if not args.fonte or args.fonte.lower() in f["nome"].lower()]
    nuovi, strumenti, righe = [], [], []
    for fonte in fonti:
        print(f"\n== {fonte['nome']} ({fonte['tipo']})")
        try:
            if fonte["tipo"] == "servizi":
                strumenti = leggi_servizi(fonte)
                righe.append((fonte["nome"], len(strumenti), 0, "ok (strumenti)"))
                for s in strumenti:
                    print(f"   [STRUMENTO] {s['titolo']} – {s['categoria']}")
                continue
            bandi, scartati = LETTORI[fonte["tipo"]](fonte)
            nuovi += bandi
            righe.append((fonte["nome"], len(bandi), len(scartati), "ok"))
            for b in bandi:
                sc = b.get("scadenza") or "scadenza non trovata"
                print(f"   [TENUTO]   {b['settore']:8} | {sc} | {b['titolo'][:90]}")
            for t, motivo in scartati:
                print(f"   [SCARTATO] {motivo} | {t[:80]}")
        except Exception as e:
            print(f"   ERRORE: {e}")
            righe.append((fonte["nome"], 0, 0, f"ERRORE: {e}"))

    print("\n" + "=" * 70)
    print(f"{'FONTE':30} {'TENUTI':>7} {'SCARTATI':>9}   STATO")
    for nome, t, s, stato in righe:
        print(f"{nome[:30]:30} {t:>7} {s:>9}   {stato}")

    file_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if file_summary:
        with open(file_summary, "a", encoding="utf-8") as f:
            f.write("## Raccolta bandi\n\n| Fonte | Tenuti | Scartati | Stato |\n|---|---:|---:|---|\n")
            for nome, t, s, stato in righe:
                f.write(f"| {nome} | {t} | {s} | {stato.replace('|', '/')} |\n")

    if args.prova:
        print("\n--prova: niente salvato.")
        return

    precedenti = carica_precedenti()
    bandi = unisci(nuovi, precedenti.get("bandi", []), adesso)
    # se la fonte degli strumenti non ha risposto, si tengono quelli di prima
    strumenti = strumenti or precedenti.get("strumenti", [])
    # prima i bandi con la scadenza più vicina (non ancora scaduti), poi quelli senza scadenza
    bandi.sort(key=lambda b: (b.get("scadenza") or "9999", b["titolo"]))
    USCITA.parent.mkdir(parents=True, exist_ok=True)
    USCITA.write_text(json.dumps({
        "aggiornato": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "bandi": bandi,
        "strumenti": strumenti,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\nSalvati {len(bandi)} bandi e {len(strumenti)} strumenti in {USCITA}")


if __name__ == "__main__":
    sys.exit(main())
