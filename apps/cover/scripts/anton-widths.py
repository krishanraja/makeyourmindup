#!/usr/bin/env python3
"""Write lib/anton-widths.json: how wide each character of the headline face is.

The site sets every daily headline line by line to the full measure (lib/bill.ts). To choose the line breaks and each
line's size on the server, with no script in the reader's browser, it needs the width of a line before it is drawn.
This reads those widths out of the font file itself: the advance of every Latin character and the kerning between the
characters a headline can hold once it is in capitals (capitals, figures, punctuation and the space). It also notes
the blank each character carries on its left and right, so a line's ink, not its box, can be set to the measure.

Run it again only if app/fonts/Anton-Regular.ttf changes:
    python3 scripts/anton-widths.py
"""
import json
import unicodedata
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
font = TTFont(ROOT / 'app/fonts/Anton-Regular.ttf')
upm = font['head'].unitsPerEm
cmap = font.getBestCmap()
hmtx = font['hmtx']

# Latin, Latin Extended-A and the punctuation of a headline. The long dash is left out on purpose: the house rule bans
# it everywhere, this table included, and a headline that carried one would be measured at a fair guess instead.
RANGES = [(0x20, 0x7E), (0xA0, 0xFF), (0x100, 0x17F), (0x2013, 0x2013), (0x2018, 0x201D), (0x2022, 0x2022),
          (0x2026, 0x2026), (0x20AC, 0x20AC), (0x2212, 0x2212), (0xD7, 0xD7)]
chars = [chr(c) for a, b in RANGES for c in range(a, b + 1) if c in cmap]

# A headline is set in capitals by CSS, so only characters that survive capitalising can sit next to each other.
def plain(ch):
    base = unicodedata.normalize('NFD', ch)[0]
    return base if base.isascii() else ch

kernable = sorted({c for c in chars if c.upper() == c and plain(c) == c})


def pair_lookups():
    gpos = font['GPOS'].table
    wanted = [r.Feature.LookupListIndex for r in gpos.FeatureList.FeatureRecord if r.FeatureTag == 'kern']
    for index in sorted({i for group in wanted for i in group}):
        lookup = gpos.LookupList.Lookup[index]
        subtables = [s.ExtSubTable if lookup.LookupType == 9 else s for s in lookup.SubTable]
        if subtables and subtables[0].LookupType == 2:
            yield subtables


def kern_in(subtables, left, right):
    """The first subtable that covers the pair decides, as a shaping engine reads it."""
    for st in subtables:
        if left not in st.Coverage.glyphs:
            continue
        if st.Format == 1:
            for record in st.PairSet[st.Coverage.glyphs.index(left)].PairValueRecord:
                if record.SecondGlyph == right:
                    return record.Value1.XAdvance if record.Value1 and hasattr(record.Value1, 'XAdvance') else 0
            continue
        c1 = st.ClassDef1.classDefs.get(left, 0)
        c2 = st.ClassDef2.classDefs.get(right, 0)
        value = st.Class1Record[c1].Class2Record[c2].Value1
        return value.XAdvance if value and hasattr(value, 'XAdvance') and value.XAdvance else 0
    return 0


lookups = list(pair_lookups())
kern = {}
for a in kernable:
    for b in kernable:
        total = sum(kern_in(st, cmap[ord(a)], cmap[ord(b)]) for st in lookups)
        if total:
            kern[a + b] = round(total / upm, 4)

glyf = font['glyf']


def bearings(ch):
    name = cmap[ord(ch)]
    glyph = glyf[name]
    width = hmtx[name][0]
    if glyph.numberOfContours == 0 or not hasattr(glyph, 'xMin'):
        return 0, 0
    return glyph.xMin, width - glyph.xMax


# How far a character reaches under the line and over a capital: a comma's tail, a cedilla, an accent. Lines that carry
# one stand further apart (components/Bill.tsx).
def reach(ch):
    glyph = glyf[cmap[ord(ch)]]
    if glyph.numberOfContours == 0 or not hasattr(glyph, 'yMin'):
        return 0, 0
    return -glyph.yMin, glyph.yMax - font['OS/2'].sCapHeight


edge = [c for c in chars if c.upper() == c and not c.isspace()]
out = {
    'cap': font['OS/2'].sCapHeight / upm,
    'advance': {c: round(hmtx[cmap[ord(c)]][0] / upm, 4) for c in chars},
    'kern': kern,
    'lsb': {c: round(bearings(c)[0] / upm, 4) for c in edge},
    'rsb': {c: round(bearings(c)[1] / upm, 4) for c in edge},
}
for name, side in [('below', 0), ('above', 1)]:
    out[name] = {c: round(reach(c)[side] / upm, 4) for c in edge if reach(c)[side] / upm > 0.03}
# The face draws a typed ' or " as the real mark (scripts/quote-marks.py), so it is measured as that mark.
for typed, drawn in [("'", '\u2019'), ('"', '\u201d')]:
    for part in ('advance', 'lsb', 'rsb'):
        out[part][typed] = out[part][drawn]
path = ROOT / 'lib/anton-widths.json'
path.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n')
print(f'{len(out["advance"])} characters, {len(kern)} kerning pairs, {path.stat().st_size} bytes')
