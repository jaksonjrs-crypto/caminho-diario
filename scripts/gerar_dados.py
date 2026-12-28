"""Gera public/dados a partir das fontes abertas.
uso: python3 -I gerar_dados.py <pasta biblia-comentada> <pasta AquiferOpenStudyNotes> <pasta public/dados>"""
import glob, html, json, re, sys, collections

src_bible, src_notes, out = sys.argv[1:4]
CODES = ("GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS "
         "JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT "
         "PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV").split()

def save(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

chapters = verses = 0
for code in CODES:
    with open(f"{src_bible}/biblia/{code.lower()}.json", encoding="utf-8") as f:
        book = json.load(f)
    chapters += len(book); verses += sum(map(len, book))
    save(f"{out}/biblia/{code}.json", book)

def plain(content):
    parts = re.split(r"</(?:p|li|h\d)>|<br\s*/?>", content)
    clean = (re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", p))).strip() for p in parts)
    return [p for p in clean if p]

notes = collections.defaultdict(lambda: collections.defaultdict(list))
total = 0
for path in sorted(glob.glob(f"{src_notes}/por/json/*.json")):
    with open(path, encoding="utf-8") as f:
        items = json.load(f)
    for a in items:
        ref = a.get("associations", {}).get("passage") or []
        text = plain(a.get("content", ""))
        if not ref or not text:
            continue
        start, end = ref[0]["start_ref"], ref[0]["end_ref"]
        code = CODES[int(start[:2]) - 1]
        first = int(start[2:5])
        last = int(end[2:5]) if end[:2] == start[:2] else first
        note = {"v": int(start[5:]), "t": a["title"], "p": text}
        total += 1
        for ch in range(first, last + 1):
            notes[code][ch].append(note)

for code in CODES:
    save(f"{out}/notas/{code}.json", {str(c): sorted(n, key=lambda x: x["v"]) for c, n in sorted(notes[code].items())})

print("capitulos", chapters, "versiculos", verses, "notas", total, "capitulos com nota", sum(map(len, notes.values())))
