"""
Dalla pagina di un articolo ricava i dati per la scheda nella PWA:
  quando  data (e ora, se c'è) di inizio e fine dell'evento
  dove    il posto dell'evento (teatro, piazza, chiesa...), se si capisce
  estratto un pezzo breve del testo, per la scheda (il resto si legge sul sito originale)

I tentativi, dal più affidabile:
  1. campi strutturati di Visit Sicily (INIZIO / FINE / LUOGHI)
  2. dati schema.org di tipo Event nella pagina (Balarm, AgrigentoNotizie...)
  3. il testo: "sabato 19 dicembre, alle 21", "dal 26 al 29 dicembre", "fino al 18 aprile 2027"

Solo libreria standard. Prova su una pagina:
  python scripts/dettagli_evento.py URL [data di pubblicazione ISO]
"""
import html
import json
import re
import sys
from datetime import date, datetime, timedelta

LUNGHEZZA_ESTRATTO = 500     # caratteri: un'anteprima, non l'articolo intero

MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto",
        "settembre", "ottobre", "novembre", "dicembre"]
R_MESE = "(" + "|".join(MESI) + ")"
GIORNO = r"(\d{1,2}|1°|primo)"
ANNO = r"(?:\s+(20\d\d))?"
SETTIMANA = r"(?:(?:luned[iì]|marted[iì]|mercoled[iì]|gioved[iì]|venerd[iì]|sabato|domenica)\s+)?"

# "dal 20 al 30 dicembre 2026", "dal 6 dicembre 2026 al 6 gennaio 2027", "dall'8 al 10 gennaio"
R_INTERVALLO = re.compile(
    r"\bdal(?:l'|\s+)" + SETTIMANA + GIORNO + r"(?:\s+" + R_MESE + ANNO + r")?\s+"
    r"(?:al(?:l'|\s+)|fino\s+al(?:l'|\s+)|a\s+)" + SETTIMANA + GIORNO + r"\s+" + R_MESE + ANNO, re.I)
# "fino al 18 aprile 2027", "sino al...": evento già in corso
R_FINO = re.compile(r"\b(?:fino|sino)\s+al(?:l'|\s+)" + SETTIMANA + GIORNO + r"\s+" + R_MESE + ANNO, re.I)
# "25, 26 e 27 dicembre", "19 e 20 dicembre"
R_ELENCO = re.compile(r"\b" + GIORNO + r"((?:\s*,\s*\d{1,2})*)\s+e\s+" + SETTIMANA + GIORNO + r"\s+" + R_MESE + ANNO, re.I)
# "sabato 19 dicembre", "il 30 dicembre 2026"
R_GIORNO = re.compile(r"\b" + SETTIMANA + GIORNO + r"\s+" + R_MESE + ANNO, re.I)
# "alle 21", "alle ore 20.30", "ore 19:00", "dalle 16 alle 20", "a partire dalle 19"
R_ORA = re.compile(r"\b(?:alle\s+(?:ore\s+)?|ore\s+|dalle\s+(?:ore\s+)?)([01]?\d|2[0-3])(?:[:.,]([0-5]\d))?\b"
                   r"(?:\s+alle\s+(?:ore\s+)?([01]?\d|2[0-3])(?:[:.,]([0-5]\d))?\b)?", re.I)

# Posti con un nome proprio: "al Teatro Politeama Garibaldi", "nella Chiesa Madre", "in piazza Duomo".
# Questi tipi valgono anche scritti in minuscolo...
TIPI_POSTO = (r"Teatro|Chiesa|Cattedrale|Duomo|Basilica|Santuario|Convento|Chiostro|Oratorio|Museo|"
              r"Palazzo|Castello|Villa|Parco|Giardino|Orto Botanico|Piazza|Piazzale|Largo|"
              r"Cantieri|Auditorium|Galleria|Cinema|Arena|Anfiteatro|Palazzetto|"
              r"Biblioteca|Abbazia|Monastero|Tonnara|Baglio|Masseria|Cantina|Tenuta|Lungomare|Grotta|Riserva|"
              r"Ostello|Pinacoteca|Agriturismo|Lido|Faro|Circolo|Cripta|Eremo|Mercato|Loggia")
# ...questi solo con la maiuscola ("nel corso del 2027", "al centro del Mediterraneo" non sono posti)
TIPI_POSTO_MAIUSCOLI = r"Corso|Via|Spazio|Sala|Stadio|Centro|Complesso|Ex|Real|Reale|Fondazione|Borgo|Porto|Villaggio|Hotel"
# Preposizione e tipo di posto con maiuscole o minuscole, ma il nome che segue deve avere
# la maiuscola: "in piazza Duomo" sì, "nel centro storico" no
R_POSTO = re.compile(
    r"(?i:\b(?:al(?:l'|la|lo)?|nel(?:l'|la|lo)?|presso(?:\s+(?:il|la|lo|l'))?|in|sul(?:l'|la)?))\s*"
    r"((?:(?i:" + TIPI_POSTO + r")|" + TIPI_POSTO_MAIUSCOLI + r")\b"
    r"(?:\s+(?:(?:di|del|della|dei|degli|delle|de)\s+|d'|dell')?[A-ZÀ-Ý][\w'’-]*"
    r"(?:\s+\d{1,4}\b)?){1,5})")
R_DOVE_ETICHETTA = re.compile(r"\bDove\s*:\s*([^.;\n]{4,90})")

# Una data presa dal testo vale solo se nella stessa frase c'è una di queste parole:
# così "il condono scade il 31 dicembre 2027" non diventa un evento
R_CONTESTO_EVENTO = re.compile(
    r"\b(?:in programma|si terr|si svolg|appuntament|event[oi]\b|concert|spettacol|mostr[ae]\b|"
    r"festival|sagr[ae]\b|fest[ae]\b|festino|rassegn|inaugura|apertur|apert[oa] al pubblico|visitabil|"
    r"bigliett|ingresso|presentazion|serata|in scena|esibi|convegno|incontro|visit[ae] guidat|tapp[ae]\b|"
    r"presep|degustazion|laboratori|mercatin|parata|corteo|processione|novena|cartellone|"
    r"replic|debutt|ospit|accensione|percorso|itinerario|calendario|alle\s+(?:ore\s+)?\d|dalle\s+\d)",
    re.I)

SCARTA_PARAGRAFO = re.compile(r"cookie|iscriviti|newsletter|riproduzione riservata|leggi anche|"
                              r"clicca|whatsapp|telegram|abbonati|pubblicit|seguici|©|copyright",
                              re.I)


def _testo(s):
    s = re.sub(r"<[^>]+>", " ", html.unescape(s or ""))
    return re.sub(r"\s+", " ", html.unescape(s)).strip()   # due volte: "&amp;#x20;" -> " "


def _virgole(s):
    """Toglie le virgole vuote: "le vie del paese, , Cinisi," -> "le vie del paese, Cinisi"."""
    parti = [p.strip() for p in re.split(r"\s*,\s*", s or "")]
    return ", ".join(dict.fromkeys(p for p in parti if p)) or None


def _giorno(g):
    return 1 if g.lower() in ("1°", "primo") else int(g)


def _anno_per(mese, giorno, anno, pubblicato):
    """Senza anno scritto: il primo che non sia più di un mese prima della pubblicazione
    ("4 gennaio" in un articolo di dicembre 2026 = gennaio 2027)."""
    if anno:
        return int(anno)
    for a in (pubblicato.year - 1, pubblicato.year, pubblicato.year + 1):
        try:
            if date(a, mese, giorno) >= pubblicato - timedelta(days=31):
                return a
        except ValueError:
            return None
    return pubblicato.year + 1


def _data(giorno, mese, anno, pubblicato):
    try:
        g, m = _giorno(giorno), MESI.index(mese.lower()) + 1
        a = _anno_per(m, g, anno, pubblicato)
        return date(a, m, g) if a else None
    except (ValueError, TypeError):
        return None


def _ora(testo, da):
    """L'ora scritta subito dopo la data (entro 70 caratteri, nella stessa frase)."""
    pezzo = re.split(r"[.!?;](?:\s|$)", testo[da:da + 90])[0][:70]
    m = R_ORA.search(pezzo)
    if not m:
        return None, None
    inizio = f"{int(m.group(1)):02d}:{m.group(2) or '00'}"
    fine = f"{int(m.group(3)):02d}:{m.group(4) or '00'}" if m.group(3) else None
    return inizio, fine


def date_nel_testo(testo, pubblicato):
    """Tutte le date di eventi trovate, in ordine di comparsa:
    [{"inizio": date, "fine": date|None, "ora": "21:00"|None, "ora_fine", "pos", "testo"}]"""
    trovate, occupato = [], []

    def libero(m):
        return not any(a <= m.start() < b or a < m.end() <= b for a, b in occupato)

    def aggiungi(m, inizio, fine, gia_iniziato=False):
        if not inizio:
            return
        occupato.append((m.start(), m.end()))
        ora, ora_fine = _ora(testo, m.end())
        trovate.append({"inizio": inizio, "fine": fine if fine and fine > inizio else None,
                        "ora": ora, "ora_fine": ora_fine, "pos": m.start(),
                        "gia_iniziato": gia_iniziato, "testo": m.group(0)})

    for m in R_INTERVALLO.finditer(testo):
        g1, m1, a1, g2, m2, a2 = m.groups()
        fine = _data(g2, m2, a2, pubblicato)
        inizio = _data(g1, m1 or m2, a1 or (a2 if not m1 or m1.lower() == m2.lower() else None), pubblicato)
        if inizio and fine and inizio > fine:          # "dal 28 dicembre al 6 gennaio" senza anni
            inizio = inizio.replace(year=fine.year - 1)
        aggiungi(m, inizio, fine)
    for m in R_ELENCO.finditer(testo):
        if libero(m):
            g1, _, g2, mese, anno = m.groups()
            aggiungi(m, _data(g1, mese, anno, pubblicato), _data(g2, mese, anno, pubblicato))
    for m in R_FINO.finditer(testo):
        if libero(m):
            fine = _data(*m.groups(), pubblicato)
            aggiungi(m, None if not fine else min(pubblicato, fine), fine, gia_iniziato=True)
    for m in R_GIORNO.finditer(testo):
        if libero(m):
            aggiungi(m, _data(*m.groups(), pubblicato), None)
    return sorted(trovate, key=lambda d: d["pos"])


def _frase(testo, pos):
    inizio = max(testo.rfind(". ", 0, pos), testo.rfind("! ", 0, pos), testo.rfind("? ", 0, pos)) + 1
    fine = min([i for i in (testo.find(". ", pos), testo.find("! ", pos), testo.find("? ", pos)) if i >= 0]
               or [len(testo)])
    return testo[inizio:fine]


def scegli_data(candidati, pubblicato, testo, senza_contesto=False):
    """La prima data plausibile: non già finita quando l'articolo è uscito, entro 14 mesi,
    in una frase che parla di un evento (senza_contesto=True: basta la data, es. nel titolo
    di un articolo a tema Eventi)."""
    for d in candidati:
        fine = d["fine"] or d["inizio"]
        if fine < pubblicato or d["inizio"] > pubblicato + timedelta(days=430):
            continue
        if not senza_contesto and not R_CONTESTO_EVENTO.search(_frase(testo, d["pos"])):
            continue
        return d
    return None


def _iso(d, ora=None):
    return f"{d.isoformat()}T{ora}" if ora else d.isoformat()


# ---------------------------------------------------------------------------
# Lettura della pagina
# ---------------------------------------------------------------------------
def _json_ld(pagina):
    """Tutti gli oggetti schema.org della pagina, anche quelli dentro @graph."""
    oggetti = []
    for m in re.finditer(r"<script[^>]+application/ld\+json[^>]*>(.*?)</script>", pagina, re.S | re.I):
        try:
            dati = json.loads(m.group(1).strip())
        except ValueError:
            continue
        coda = dati if isinstance(dati, list) else [dati]
        while coda:
            o = coda.pop()
            if isinstance(o, dict):
                oggetti.append(o)
                coda.extend(o.get("@graph", []) if isinstance(o.get("@graph"), list) else [])
            elif isinstance(o, list):
                coda.extend(o)
    return oggetti


def _tipo(o, nome):
    t = o.get("@type")
    return nome in (t if isinstance(t, list) else [t])


def _data_iso(s):
    """"2026-12-20T19:00:00+01:00" -> (date, "19:00"|None)"""
    try:
        d = datetime.fromisoformat(str(s).strip().replace("Z", "+00:00"))
    except ValueError:
        return None, None
    ora = d.strftime("%H:%M") if "T" in str(s) and d.strftime("%H:%M") != "00:00" else None
    return d.date(), ora


def _nome_posto(loc):
    if isinstance(loc, list):
        loc = loc[0] if loc else None
    if isinstance(loc, str):
        return loc.strip() or None
    if isinstance(loc, dict):
        nome = _testo(loc.get("name", ""))
        indirizzo = loc.get("address")
        if isinstance(indirizzo, dict):
            indirizzo = indirizzo.get("streetAddress") or ""
        indirizzo = _testo(indirizzo or "")
        if nome and indirizzo and indirizzo.lower() not in nome.lower():
            return _virgole(f"{nome}, {indirizzo}")
        return _virgole(nome or indirizzo)
    return None


def da_visit_sicily(pagina):
    campi = {m.group(1): _testo(m.group(2)) for m in
             re.finditer(r'id="detail-([\w-]+)"[^>]*>(.*?)</div>', pagina, re.S)}

    def leggi(v):
        m = re.match(r"(\d{2})/(\d{2})/(\d{4})(?:\s+(\d{1,2}:\d{2}))?", v or "")
        if not m:
            return None, None
        ora = m.group(4) if m.group(4) and m.group(4) not in ("00:00", "0:00") else None
        return date(int(m.group(3)), int(m.group(2)), int(m.group(1))), ora

    inizio, ora = leggi(campi.get("inizio-evento"))
    if not inizio:
        return None
    fine, ora_fine = leggi(campi.get("fine-evento"))
    return {"inizio": inizio, "ora": ora, "fine": fine if fine and fine != inizio else None,
            "ora_fine": ora_fine if fine == inizio else None,
            "dove": _virgole(campi.get("luoghi"))}


def da_schema_event(pagina):
    for o in _json_ld(pagina):
        if _tipo(o, "Event") or any(_tipo(o, t) for t in ("Festival", "MusicEvent", "TheaterEvent",
                                                           "ExhibitionEvent", "FoodEvent")):
            inizio, ora = _data_iso(o.get("startDate", ""))
            if not inizio:
                continue
            fine, ora_fine = _data_iso(o.get("endDate", "")) if o.get("endDate") else (None, None)
            return {"inizio": inizio, "ora": ora, "fine": fine if fine and fine != inizio else None,
                    "ora_fine": ora_fine if fine == inizio else None,
                    "dove": _nome_posto(o.get("location"))}
    return None


def testo_articolo(pagina):
    """Il testo dell'articolo: articleBody dei dati schema.org, se c'è, altrimenti i paragrafi
    <p> della pagina (togliendo menu, avvisi sui cookie, inviti alla newsletter...)."""
    for o in _json_ld(pagina):
        corpo = o.get("articleBody")
        if isinstance(corpo, str) and len(corpo) > 200:
            return _testo(corpo)
    pagina = re.sub(r"<(script|style|nav|header|footer|aside|form)\b.*?</\1>", " ", pagina, flags=re.S | re.I)
    paragrafi = [_testo(p) for p in re.findall(r"<p\b[^>]*>(.*?)</p>", pagina, re.S | re.I)]
    testo = " ".join(p for p in paragrafi if len(p) >= 60 and not SCARTA_PARAGRAFO.search(p))
    if len(testo) < 200:
        # alcuni siti (es. Balarm) scrivono il testo in un <div> con degli <br>, senza <p>
        m = re.search(r'<div[^>]+class="[^"]*(?:text-container|entry-content|article-body|post-content)[^"]*"[^>]*>'
                      r"(.*?)(?:<div|</div>)", pagina, re.S | re.I)
        if m and len(_testo(m.group(1))) > len(testo):
            testo = _testo(m.group(1))
    return testo


def posto_nel_testo(testo, vicino_a=0):
    """Il posto citato più vicino alla data dell'evento (o il primo, se non c'è la data)."""
    m = R_DOVE_ETICHETTA.search(testo)
    if m:
        return m.group(1).strip(" ,:-–")
    trovati = list(R_POSTO.finditer(testo))
    if not trovati:
        return None
    m = min(trovati, key=lambda m: abs(m.start() - vicino_a))
    return m.group(1).strip(" ,.'’")


def accorcia(s, n):
    if len(s) <= n:
        return s
    return s[:n].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def dettagli(pagina, titolo, desc, pubblicato_iso, tema=None):
    """Il dizionario da aggiungere all'articolo: {"quando": {...}, "dove": "...", "estratto": "..."}
    (solo le voci trovate)."""
    pubblicato = datetime.fromisoformat(pubblicato_iso).date()
    corpo = testo_articolo(pagina)
    if titolo and corpo.lower().startswith(titolo.lower()):     # il testo ripete il titolo
        corpo = corpo[len(titolo):].lstrip(" .:–-")
    risultato = {}

    evento = da_visit_sicily(pagina) or da_schema_event(pagina)
    if evento:
        evento["da"] = "strutturato"
    else:
        # prima il titolo, poi l'anteprima, poi il testo dell'articolo
        for testo in (titolo, desc, corpo[:6000]):
            scelta = scegli_data(date_nel_testo(testo, pubblicato), pubblicato, testo,
                                 senza_contesto=testo is titolo and tema == "Eventi")
            if scelta:
                evento = {**scelta, "da": "testo",
                          "dove": posto_nel_testo(testo, scelta["pos"]) or posto_nel_testo(corpo)}
                break
    if evento:
        quando = {"inizio": _iso(evento["inizio"], evento.get("ora"))}
        if evento.get("fine"):
            quando["fine"] = _iso(evento["fine"], evento.get("ora_fine"))
        elif evento.get("ora_fine"):
            quando["fine"] = _iso(evento["inizio"], evento["ora_fine"])
        if evento.get("gia_iniziato"):
            quando["in_corso"] = True
        quando["da"] = evento["da"]
        risultato["quando"] = quando
    dove = (evento or {}).get("dove") or posto_nel_testo(corpo)
    if dove:
        risultato["dove"] = accorcia(dove, 90)

    if len(corpo) > len(desc or "") + 40:
        risultato["estratto"] = accorcia(corpo, LUNGHEZZA_ESTRATTO)
    return risultato


if __name__ == "__main__":
    import urllib.request
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    url = sys.argv[1]
    pub = sys.argv[2] if len(sys.argv) > 2 else datetime.now().isoformat(timespec="minutes")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; SiciliaPWA/1.0)"})
    pagina = urllib.request.urlopen(req, timeout=20).read(2_000_000).decode("utf8", "ignore")
    titolo = _testo(re.search(r"<title>(.*?)</title>", pagina, re.S).group(1))
    print(titolo)
    print(json.dumps(dettagli(pagina, titolo, "", pub), ensure_ascii=False, indent=2))
