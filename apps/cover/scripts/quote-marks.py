#!/usr/bin/env python3
"""Teach the site's two faces to draw a typed ' or " as a real quotation mark or apostrophe.

The words on the site come from many places (the daily edition, the pieces, the site's own copy), and most of them
carry the plain typewriter marks. The pictures Krish approved on 25 Dec 2026 show the real ones. This adds one small
rule to each font file, so the marks are drawn right wherever the faces are used and no word is changed: copying, a
screen reader and the Markdown copies still get the text as it was written.

A mark after a space, a bracket or a dash, or at the start of a line, opens; every other mark closes, which is also
the apostrophe. A single mark before two figures ('27) is an apostrophe. Running it twice changes nothing.

It also shortens the tail of the headline face's comma. That face is only ever set in capitals here, line close under
line, and the full tail reached down to the letter below it, where it read as an accent.

Both faces are under the SIL Open Font Licence with no reserved font name, which allows a changed copy. Run it after
replacing or recutting any file in app/fonts or public/fonts, then run scripts/anton-widths.py:
    python3 scripts/quote-marks.py
"""
import copy
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot

ROOT = Path(__file__).resolve().parent.parent
FILES = ['app/fonts/Anton-Regular.ttf', 'app/fonts/Anton-Regular.woff2', 'app/fonts/EpundaSlab-Latin.woff2',
         'app/fonts/EpundaSlab-Regular.ttf', 'app/fonts/EpundaSlab-Bold.ttf', 'public/fonts/anton.woff2', 'public/fonts/epunda-slab.woff2']
MARKS = [0x27, 0x22, 0x2018, 0x2019, 0x201C, 0x201D]


def rules(font):
    cmap = font.getBestCmap()
    single, double, open1, close1, open2, close2 = (cmap[c] for c in MARKS)
    opens = {cmap[c] for c in (0x20, 0xA0, 0x28, 0x5B, 0x2D, 0x2013, 0x2018, 0x201C) if c in cmap}
    before = ' '.join(g for g in font.getGlyphOrder() if g not in opens and g != '.notdef')
    figures = ' '.join(cmap[c] for c in range(0x30, 0x3A))
    return f'''
        languagesystem DFLT dflt;
        lookup openSingle {{ sub {single} by {open1}; }} openSingle;
        lookup openDouble {{ sub {double} by {open2}; }} openDouble;
        lookup apostrophe {{ sub {single} by {close1}; }} apostrophe;
        lookup opening {{
            ignore sub [{before}] [{single} {double}]';
            sub {single}' lookup apostrophe [{figures}] [{figures}];
            sub {single}' lookup openSingle;
            sub {double}' lookup openDouble;
        }} opening;
        lookup closing {{ sub {single} by {close1}; sub {double} by {close2}; }} closing;
        feature ccmp {{ lookup opening; lookup closing; }} ccmp;'''


def shift(node, by):
    """Every lookup a contextual rule calls is named by its place in the list, which moves when the list is joined."""
    if isinstance(node, list):
        for item in node:
            shift(item, by)
    elif hasattr(node, '__dict__'):
        if isinstance(node, ot.SubstLookupRecord):
            node.LookupListIndex += by
            return
        for value in list(vars(node).values()):
            if isinstance(value, list) or hasattr(value, '__dict__'):
                shift(value, by)


def teach(path):
    font = TTFont(path)
    work = TTFont(path)
    del work['GSUB']
    addOpenTypeFeaturesFromString(work, rules(font))
    new = work['GSUB'].table
    table = font['GSUB'].table
    single = font.getBestCmap()[0x27]
    for lookup in table.LookupList.Lookup:
        for sub in lookup.SubTable:
            if lookup.LookupType == 1 and getattr(sub, 'mapping', {}).get(single) == font.getBestCmap()[0x2019]:
                return False
    base = len(table.LookupList.Lookup)
    added = copy.deepcopy(new.LookupList.Lookup)
    shift(added, base)
    table.LookupList.Lookup += added
    table.LookupList.LookupCount = len(table.LookupList.Lookup)
    calls = [base + i for i in new.FeatureList.FeatureRecord[0].Feature.LookupListIndex]
    records = table.FeatureList.FeatureRecord
    systems = [s for r in table.ScriptList.ScriptRecord for s in [r.Script.DefaultLangSys] + [l.LangSys for l in r.Script.LangSysRecord] if s]
    # The rule joins the composition feature, which is always on, whatever the letter spacing.
    if not any(r.FeatureTag == 'ccmp' for r in records):
        record = ot.FeatureRecord()
        record.FeatureTag = 'ccmp'
        record.Feature = ot.Feature()
        record.Feature.FeatureParams = None
        record.Feature.LookupListIndex = []
        order = sorted(range(len(records) + 1), key=lambda i: ((records + [record])[i].FeatureTag, i))
        moved = {old: now for now, old in enumerate(order)}
        table.FeatureList.FeatureRecord = [(records + [record])[i] for i in order]
        table.FeatureList.FeatureCount = len(order)
        for system in systems:
            system.FeatureIndex = sorted([moved[i] for i in system.FeatureIndex] + [moved[len(records)]])
            system.FeatureCount = len(system.FeatureIndex)
    for record in table.FeatureList.FeatureRecord:
        if record.FeatureTag == 'ccmp':
            record.Feature.LookupListIndex = sorted(record.Feature.LookupListIndex + calls)
            record.Feature.LookupCount = len(record.Feature.LookupListIndex)
    font.save(path)
    return True


def shorten_comma(path):
    font = TTFont(path)
    glyph = font['glyf'][font.getBestCmap()[0x2C]]
    if -glyph.yMin / font['head'].unitsPerEm < 0.09:
        return False
    points, _, _ = glyph.getCoordinates(font['glyf'])
    for i, (x, y) in enumerate(points):
        if y < 0:
            points[i] = (x, round(y * 0.6))
    glyph.coordinates = points
    glyph.recalcBounds(font['glyf'])
    font.save(path)
    return True


for name in FILES:
    path = ROOT / name
    was = path.stat().st_size
    if 'nton' in name:
        print(name, 'comma shortened' if shorten_comma(path) else 'comma already short')
    print(name, f'{was} to {path.stat().st_size} bytes' if teach(path) else 'already done')
