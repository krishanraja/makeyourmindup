#!/usr/bin/env python3
"""Build the Make Your Mind Up brand kit (brand-kit/makeyourmindup-brand-kit.zip) and the files of its Claude design system.

    python scripts/brand-kit-v5/build.py --content-engine PATH/TO/content-engine

The kit carries the look that is live: the News Bill (flat colour sheets, Anton headlines that fill their line, Epunda
Slab for everything else). Rulings, Krish: 25 December 2026 (he chose it from pictures for the website) and 28 December
2026 ("put everything live"). The older v5 look stays beside it, labelled, only where it is still live or a program still
reads it: the profile pictures and Channel art, the email signature strip and four typefaces.

Nothing here redraws a mark, a cover or a live Substack picture. Four kinds of file go in:

- copied from this repository: the ink-only mark, the icons, the web fonts, the email signature strip;
- copied from content-engine: the marks and the full typefaces;
- carried: exact files with no source here (the Substack pictures and covers that are live, Channel art, the older mark
  pictures). Each must match its sha256 in carried.json. They are read from --from, a folder laid out like the kit, or
  from the zip that is already on main, so a rebuild needs no Drive;
- made here: the words (words/), the colours, two plain pictures of the ink-only marks, the palette and the brand book.

The folder name inside the zip, the zip's own name and the folders fonts and Channel art are read by programs. Do not
rename them. Krish's computer unpacks the zip into Drive and never deletes, so a file dropped from here stays there.

Needs Python 3.10+, Pillow, fontTools and Playwright's Chromium (or CHROMIUM=path to one). src/bundle.sh builds the two
scripts in web/ and system/ from src/; run it first after changing src/ or the website's headline setter.
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
COVER = REPO / 'apps' / 'cover'
NAME = 'makeyourmindup-brand-kit'
ZIP = REPO / 'brand-kit' / f'{NAME}.zip'
MADE = '28 December 2026'

# ---- the look, once ------------------------------------------------------------------------------------------------
SHEETS = [
    ('butter', '#FFD84D', 'The first and last sheet of every page, the masthead, Brain Food and the share card.'),
    ('coral', '#FF6A4D', 'A sheet. A fall in a price, on ink only.'),
    ('lilac', '#B7A6FF', 'A sheet.'),
    ('mint', '#7EF0C0', 'A sheet. A rise in a price, on ink only. Half of the mark on ink.'),
    ('cream', '#F4EFE4', 'A sheet, the light page, and the words on ink.'),
]
OTHERS = [
    ('ink', '#0C1512', 'Every word, rule and button on a sheet, and the dark page. Never a colour sheet of its own.'),
    ('field', '#FFF3C2', 'Inside a box where people type.'),
    ('field-ph', '#4A4326', 'The example words inside an empty box.'),
    ('error', '#8A1C12', 'Words that say something went wrong, on butter, mint and cream. On coral and lilac they are ink.'),
    ('mint-deep', '#0F7A53', 'Half of the mark on cream, and a rise in a price on cream. No other words.'),
]
THEMES = {  # token: (dark, light, what it is for)
    'th-bg': ('#0C1512', '#F4EFE4', 'The page.'),
    'th-fg': ('#F4EFE4', '#0C1512', 'Words and rules on the page.'),
    'th-accent': ('#FFD84D', '#0C1512', 'A button on the page.'),
    'th-on-accent': ('#0C1512', '#FFD84D', 'The words on that button.'),
    'th-field': ('#FFF3C2', '#FFF3C2', 'Inside a box where people type, on the page.'),
    'th-up': ('#7EF0C0', '#0F7A53', 'A rise in a price, always beside a plus sign.'),
    'th-down': ('#FF6A4D', '#B3361C', 'A fall in a price, always beside a minus sign, and an error on the page.'),
}
TEXT = "'Epunda Slab', Rockwell, Georgia, serif"
HEAD = "Anton, Impact, 'Arial Narrow', sans-serif"
STYLES = [  # name, family, size, line height, weight, letter spacing, sample, usage
    ('bill', 'head', '110px', .86, 400, '0', 'Who gets paid when AI makes the work?', 'Every headline, in capitals. The size here is only a sample: the Bill piece sizes each line so it fills the measure. Never set it by hand.'),
    ('figure', 'head', '34px', 1, 400, '0', '198', 'A number in a list.'),
    ('figure-large', 'head', '112px', .86, 400, '0', '198', 'The one number a sheet is about.'),
    ('lead', 'text', '34px', 1.22, 470, '-0.018em', 'AI news for the creative industries, every morning.', 'The sentence under a headline. On a phone it is 23px.'),
    ('question', 'text', '34px', 1.12, 620, '-0.024em', 'If a chatbot suggests one telling detail, who deserves credit for the sentence?', 'The question a story ends on. On a phone it is 26px.'),
    ('subhead', 'text', '27px', 1.2, 620, '-0.02em', 'What you need to do', 'A heading inside a page of reading.'),
    ('row-title', 'text', '24px', 1.14, 640, '-0.02em', 'Steam players mark down games that disclose AI use', 'The words of a row, and a story named in a list.'),
    ('body', 'text', '19px', 1.42, 470, '0', 'We check the facts against the original source.', 'Reading. The space between words is 0.05em narrower than the font sets it.'),
    ('small', 'text', '17px', 1.4, 470, '0', 'Publishing & Media', 'An industry, a date, a source, a hint.'),
    ('label', 'text', '19px', 1.3, 640, '-0.01em', "Brain Food: the week's best in one free email.", 'The name of a box or a group.'),
    ('button', 'text', '21px', 1, 800, '0', 'Subscribe', 'A button. On a phone it is 18px.'),
    ('error-text', 'text', '16px', 1.42, 640, '0', 'Please enter a full email address.', 'What went wrong, under the box it is about.'),
]
SPACES = [('pad', '40px', 'The least gap between words and the edge of the window. 18px in a window 760px wide or less.'),
          ('measure', '1600px', 'The widest the words on a sheet ever run.'),
          ('rule', '3px', 'The one line: over rows, round a box, round a picture that is proof.'),
          ('tap', '44px', 'The least height of anything to press.'),
          ('field-height', '60px', 'A box to type in.')]

MARKS = {  # content-engine file: (kit name, what it is)
    'oneline.svg': ('makeyourmindup-oneline.svg', 'The name on one line, for ink. Cream, with UP and half of the O in mint.'),
    'oneline-ink.svg': ('makeyourmindup-oneline-on-light.svg', 'The name on one line, for cream. Ink, with UP and half of the O in deep mint.'),
    's3h.svg': ('makeyourmindup-square.svg', 'The square mark on its own grained ink.'),
    's3h-ink.svg': ('makeyourmindup-square-on-light.svg', 'The square mark on its own grained cream.'),
    'd-face-off.svg': ('makeyourmindup-icon.svg', 'The icon, for ink.'),
    'd-face-off-ink.svg': ('makeyourmindup-icon-on-light.svg', 'The icon, for cream.'),
    'v4.svg': ('makeyourmindup-wordmark.svg', 'The name with a plain O, for ink. For very small spots.'),
    'v4-ink.svg': ('makeyourmindup-wordmark-on-light.svg', 'The name with a plain O, for cream.'),
}
SQUARE_RECTS = {'': '#0C1512', '-on-light': '#F4EFE4'}
FONTS = ['Anton-Regular.ttf', 'EpundaSlab-Variable.ttf', 'OFL-Anton.txt', 'OFL-Epunda-Slab.txt',
         'Archivo-Variable.ttf', 'Fraunces-Upright-Variable.ttf', 'Fraunces-Italic-Variable.ttf', 'DMMono-Regular.ttf', 'DMMono-Medium.ttf',
         'OFL-Archivo.txt', 'OFL-Fraunces.txt', 'OFL-DM-Mono.txt']
OLD_FACES = {'Archivo': 'Archivo-Variable.ttf', 'Fraunces': 'Fraunces-Upright-Variable.ttf', 'Fraunces Italic': 'Fraunces-Italic-Variable.ttf',
             'DM Mono': 'DMMono-Regular.ttf', 'DM Mono Medium': 'DMMono-Medium.ttf'}
WEB_FONTS = ['Anton-Regular.woff2', 'EpundaSlab-Latin.woff2', 'EpundaSlab-LatinExt.woff2']
ICONS = {'app/favicon.ico': 'favicon.ico', 'app/icon.png': 'icon-512.png', 'app/apple-icon.png': 'apple-touch-icon-180.png', 'public/icon-192.png': 'icon-192.png'}
LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def put(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8', newline='\n')


def fill(name: str, **words) -> str:
    text = (HERE / 'words' / name).read_text(encoding='utf-8')
    for k, v in words.items():
        text = text.replace('{{' + k + '}}', str(v))
    left = re.findall(r'\{\{\w+\}\}', text)
    if left:
        sys.exit(f'words/{name} still holds {left}')
    return text


# ---- the exact files that have no source here ----------------------------------------------------------------------
class Carried:
    def __init__(self, folder: str | None):
        self.folder = Path(folder) if folder else None
        self.zip = zipfile.ZipFile(io.BytesIO(ZIP.read_bytes()))
        self.want = json.loads((HERE / 'carried.json').read_text(encoding='utf-8'))

    def write(self, kit: Path):
        for name, digest in self.want.items():
            at = self.folder / name if self.folder else None
            if at and at.is_file():
                data = at.read_bytes()
            else:
                try:
                    data = self.zip.read(f'{NAME}/{name}')
                except KeyError:
                    sys.exit(f'{name} is in neither --from nor the zip on main')
            if sha(data) != digest:
                sys.exit(f'{name} is not the file carried.json names')
            (kit / name).parent.mkdir(parents=True, exist_ok=True)
            (kit / name).write_bytes(data)


# ---- colours -------------------------------------------------------------------------------------------------------
def tokens_json() -> dict:
    """The Claude design system's own form, and the one list both CSS files are written from."""
    colour = [{'name': n, 'value': v.lower(), 'usage': u} for n, v, u in SHEETS + OTHERS]
    colour += [{'name': n, 'value': {'dark': d.lower(), 'light': l.lower()}, 'usage': u} for n, (d, l, u) in THEMES.items()]
    faces = [('Anton', WEB_FONTS[0], '400', None), ('Epunda Slab', WEB_FONTS[1], '300 900', None), ('Epunda Slab', WEB_FONTS[2], '300 900', LATIN_EXT)]
    groups = [('Headlines and figures: Anton', 'head'), ('Everything else: Epunda Slab', 'text')]
    return {
        'name': 'Make Your Mind Up',
        'color': {'themes': [{'id': 'dark', 'name': 'Dark'}, {'id': 'light', 'name': 'Light'}], 'tokens': colour},
        'type': {
            'fonts': [{'family': f, 'file': 'fonts/web/' + w, 'weight': g, 'style': 'normal', **({'unicodeRange': r} if r else {})} for f, w, g, r in faces],
            'families': {'head': HEAD, 'text': TEXT},
            'groups': [{'name': g, 'family': fam, 'styles': [
                {'name': n, 'fontSize': s, 'lineHeight': lh, 'fontWeight': w, 'letterSpacing': ls, 'sample': sample, 'usage': use,
                 **({'textTransform': 'uppercase'} if n == 'bill' else {})}
                for n, f, s, lh, w, ls, sample, use in STYLES if f == fam]} for g, fam in groups],
        },
        'spacing': {'tokens': [{'name': n, 'value': v, 'usage': u} for n, v, u in SPACES]},
        'radius': {'tokens': [{'name': 'corner', 'value': '0px', 'usage': 'Every corner is square.'}]},
    }


def tokens_css(fonts_at: str) -> str:
    t = tokens_json()
    flat = [(x['name'], x['value']) for x in t['color']['tokens']]
    theme = lambda k: ''.join(f'  --{n}: {v[k]};\n' for n, v in flat if isinstance(v, dict))
    out = ['/* Make Your Mind Up: generated from tokens.json */\n\n']
    out.append(':root, [data-theme="dark"] {\n  color-scheme: dark;\n' + theme('dark') + '}\n\n')
    out.append('[data-theme="light"] {\n  color-scheme: light;\n' + theme('light') + '}\n\n')
    out.append(':root {\n' + ''.join(f'  --{n}: {v};\n' for n, v in flat if isinstance(v, str)))
    out.append(''.join(f'  --{n}: {v};\n' for n, v, _ in SPACES) + '  --corner: 0px;\n' + f'  --font-head: {HEAD};\n  --font-text: {TEXT};\n}}\n\n')
    out.append('@media (max-width: 760px) {\n  :root { --pad: 18px; }\n}\n\n')
    for n, fam, s, lh, w, ls, _, _ in STYLES:
        out.append(f'.{n} {{\n  font-family: var(--font-{fam});\n  font-size: {s};\n  line-height: {lh:g};\n  font-weight: {w};\n  letter-spacing: {ls};\n'
                   + ('  text-transform: uppercase;\n' if n == 'bill' else '') + ('  word-spacing: -0.05em;\n' if n == 'body' else '') + '}\n\n')
    for f in t['type']['fonts']:
        out.append(f'@font-face {{\n  font-family: "{f["family"]}";\n  src: url("{fonts_at}{Path(f["file"]).name}") format("woff2");\n  font-weight: {f["weight"]};\n  font-style: normal;\n'
                   + (f'  unicode-range: {f["unicodeRange"]};\n' if 'unicodeRange' in f else '') + '  font-display: swap;\n}\n\n')
    return ''.join(out).rstrip() + '\n'


def light(h: str) -> float:
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
    return .2126 * r + .7152 * g + .0722 * b


def ratio(a: str, b: str) -> float:
    x, y = sorted((light(a), light(b)))
    return (y + .05) / (x + .05)


PAIRS = [('ink', s) for s, _, _ in SHEETS] + [('error', s) for s, _, _ in SHEETS] + [('field-ph', 'field'), ('ink', 'field'), ('butter', 'ink'), ('cream', 'ink'), ('mint-deep', 'cream')]
NOT_USED = {('error', 'coral'), ('error', 'lilac')}


def colours(kit: Path):
    look = {n: v for n, v, _ in SHEETS + OTHERS}
    for a, b in PAIRS:
        # A warning in words is dark enough everywhere but on coral and lilac, where the words are ink instead.
        if ratio(look[a], look[b]) < 4.5 and (a, b) not in NOT_USED:
            sys.exit(f'{a} on {b} is {ratio(look[a], look[b]):.2f} to 1')
    row = lambda n, v, u: f'{n:<13}{v}   rgb({int(v[1:3], 16)}, {int(v[3:5], 16)}, {int(v[5:], 16)})'.ljust(46) + u
    lines = ['Make Your Mind Up: the colours of the live look', '', 'THE FIVE SHEETS', 'A page is a run of flat sheets from edge to edge. The colours take turns. No colour belongs to a section.', '']
    lines += [row(*x) for x in SHEETS] + ['', 'WHAT GOES ON THEM', ''] + [row(*x) for x in OTHERS]
    lines += ['', 'THE PAGE ITSELF, DARK AND LIGHT', 'The colour sheets are the same in both. Only the page changes.', '', f'{"":<13}{"dark":<11}{"light":<11}']
    lines += [f'{n:<13}{d:<11}{l:<11}{u}' for n, (d, l, u) in THEMES.items()]
    lines += ['', 'HOW WELL EACH PAIR READS (4.5 to 1 is the least allowed for words)', '']
    lines += [f'{a} on {b}: {ratio(look[a], look[b]):.1f} to 1' + ('   too low, so there a warning is ink, in bold' if (a, b) in NOT_USED else '') for a, b in PAIRS]
    lines += ['', 'Never a gradient, a tint, a shadow or grain. Never coloured words on a colour sheet.', '',
              'THE OLDER LOOK (November 2026)', 'The profile pictures, Channel art and the email signature strip still have it: ink #0C1512 with grain, a deeper ink #070D0B,', 'cream words and mint as the one accent. Make nothing new in it.', '']
    put(kit / 'colours/palette.txt', '\n'.join(lines))
    # The seven names on the first lines are read by older tools, so they keep their place and spelling.
    old = {'ink': '#0C1512', 'ink_deep': '#070D0B', 'cream': '#F4EFE4', 'mint': '#7EF0C0', 'coral': '#FF6A4D', 'butter': '#FFD84D', 'lilac': '#B7A6FF',
           'fonts': {'Anton': 'Anton-Regular.ttf', 'Epunda Slab': 'EpundaSlab-Variable.ttf'}}
    new = {'field': look['field'], 'placeholder': look['field-ph'], 'error': look['error'], 'mint_deep': look['mint-deep'],
           'themes': {k: {n.removeprefix('th-'): v[i] for n, v in THEMES.items()} for i, k in enumerate(('dark', 'light'))},
           'type': {n: {'font': 'Anton' if f == 'head' else 'Epunda Slab', 'size': s, 'line_height': lh, 'weight': w, 'letter_spacing': ls} for n, f, s, lh, w, ls, _, _ in STYLES},
           'older_look_only': {'ink_deep': '#070D0B', 'fonts': OLD_FACES}}
    put(kit / 'colours/tokens.json', json.dumps({**old, **new}, indent=2) + '\n')
    put(kit / 'colours/tokens.css', tokens_css('../fonts/web/'))


# ---- the covers and who owns what ----------------------------------------------------------------------------------
SERIES = {'money': 'follow.the.money', 'hood': 'under.the.hood', 'gap': 'mind.the.gap', '': 'none'}
EDGES = {'money': 'a torn receipt', 'hood': 'a lifted lid', 'gap': 'a platform gap', '': 'one plain rule'}
SHOT = {'fortune', 'duet', 'hiring', 'chatgpt', 'agent', 'charts', 'editor', 'fellou', 'pages', 'sketch1', 'sketch2', 'sketch3', 'still'}
LICENCES = {'damaro': ('Spc. Albert Juarez, US Army', 'Public domain'), 'pichai': ('Lukasz Kobus, European Commission', 'CC BY 4.0'),
            'amodei': ('TechCrunch', 'CC BY 2.0'), 'zuckerberg': ('Anthony Quintano', 'CC BY 2.0'), 'kyncl': ('BazzaJ', 'CC BY-SA 4.0'), 'lutke': ('Benjamin Forrest', 'CC BY-SA 4.0')}
# Each photograph's own page on Wikimedia Commons, and the licence link that page gives. Both read on 28 December 2026.
COMMONS = 'https://commons.wikimedia.org/wiki/File:'
SOURCES = {'pichai': 'Sundar_Pichai_-_2023_(cropped).jpg', 'amodei': 'Dario_Amodei_at_TechCrunch_Disrupt_2023_01_(cropped).jpg',
           'zuckerberg': 'Mark_Zuckerberg_F8_2019_Keynote_(32830578717)_(cropped).jpg', 'kyncl': 'RK_YT_BJH_1126M1.3.jpg', 'lutke': 'NYC-Commerce-Tobi-L%C3%BCtki-561.jpg'}
LICENCE_LINKS = {'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.en', 'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/deed.en', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.en'}
# The words a photograph's page asks for beside the name.
WORDING = {'pichai': '© European Union, 2026'}


def photograph(face: str) -> tuple[str, str]:
    """Who took it and where it is kept, then its licence with its link."""
    who, lic = LICENCES[face]
    source = f' ({WORDING[face]})' if face in WORDING else ''
    source += f', from {COMMONS}{SOURCES[face]}' if face in SOURCES else ''
    return who + source, lic + (f', {LICENCE_LINKS[lic]}' if lic in LICENCE_LINKS else '')


def covers() -> list[dict]:
    out = []
    for p in json.loads((COVER / 'substack-kit/look/covers.json').read_text(encoding='utf-8')):
        words = ' '.join(str(x) for x in (p.get('num'), p['one'], p.get('two')) if x)
        # The file name rule of apps/cover/substack-kit/look/make.mjs: accents come apart, and what is left over is a dash.
        slug = re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', words.lower())))[:40].rstrip('-')
        shots = [k.split(':')[-1] for k in p.get('panel', []) if k.startswith('shot:')] + p.get('shots', []) + ([p['shot']] if p.get('shot') else [])
        face = p.get('face')
        if face in SHOT:
            shots.append(face)
            face = None
        why = '' if not shots else 'It holds a photograph or a video still of a person made for that post' if set(shots) & {'editor', 'still'} else 'It holds a picture of a page or a drawing whose licence is not known'
        logos = [k for k in p.get('panel', []) if not k.startswith('shot:')] + p.get('logos', []) + p.get('marks', [])
        out.append({'n': p['i'] + 1, 'file': f"{p['i'] + 1:02d}-{slug}.png", 'words': words, 'section': SERIES[p['series']], 'edge': EDGES[p['series']], 'sheets': ' and '.join(x for x in (p['a'], p.get('b')) if x),
                    'video': 'yes' if p.get('video') else '', 'title': p['title'], 'url': 'https://home.makeyourmindup.ai/p/' + p['slug'], 'kit': not shots, 'why': why, 'face': face, 'logos': logos})
    return out


def table(rows: list[list]) -> str:
    s = io.StringIO()
    csv.writer(s, lineterminator='\n').writerows(rows)
    return s.getvalue()


def rights(kit: Path, all_covers: list[dict]):
    own = 'Make Your Mind Up'
    rows = [['file', 'what it is', 'who made or owns it', 'licence', 'what to do']]
    add = lambda f, *r: rows.append([f, *r]) if (kit / f).is_file() else sys.exit(f'RIGHTS names {f}, which is not in the kit')
    by = {c['file']: c for c in all_covers}
    faces = {'Anton': ('OFL-Anton.txt', 'The Anton Project Authors'), 'Epunda': ('OFL-Epunda-Slab.txt', 'The Epunda Slab Project Authors'), 'Archivo': ('OFL-Archivo.txt', 'The Archivo Project Authors'),
             'Fraunces': ('OFL-Fraunces.txt', 'The Fraunces Project Authors'), 'DMMono': ('OFL-DM-Mono.txt', 'The DM Mono Project Authors')}
    for f in sorted(x for x in kit.rglob('*') if x.is_file()):
        n = f.relative_to(kit).as_posix()
        if n.startswith('fonts/') and f.suffix != '.txt':
            lic, who = next(v for k, v in faces.items() if f.name.startswith(k))
            add(n, 'A typeface', who, 'SIL Open Font License 1.1', f'Free to use and pass on. Keep fonts/{lic} with it. Do not sell it by itself.')
        elif n.startswith('fonts/'):
            add(n, 'The licence of a typeface', 'Its authors', 'Not needed', 'Keep it beside the typeface.')
        elif n.startswith('Substack/covers/'):
            c = by[f.name]
            if c['face']:
                who, lic = photograph(c['face'])
                do = 'Keep the credit on the picture.' + (' The photograph was cropped for this cover.' if c['face'] in SOURCES else '')
                do += ' If you change the photograph and pass it on, use the same licence.' if 'SA' in lic else ''
                logos, none, only = (' The company logos belong to those companies.', 'None for the logos. ', ' Use it only to show or share that post.') if c['logos'] else ('', '', '')
                add(n, 'A cover, live on its post', f'{own}.{logos} The photograph is by {who}', f'{none}The photograph: {lic}', do + only)
            elif c['logos']:
                add(n, 'A cover, live on its post', f'{own}. The company logos belong to those companies', 'None for the logos', 'Use it only to show or share that post.')
            else:
                add(n, 'A cover, live on its post', own, 'Not licensed to others', 'Use it to show or share that post.')
        elif n == 'Substack/site/welcome.png':
            (who1, lic1), (who2, lic2) = photograph('zuckerberg'), photograph('lutke')
            add(n, 'The welcome picture, live', f'{own}. The company logos belong to those companies. The photograph on the left is by {who1} and the one on the right is by {who2}',
                f'None for the logos. The photograph on the left: {lic1} and the one on the right: {lic2}',
                'Keep the credits on the picture. The photographs were cropped for it. If you change the photograph on the right and pass it on, use the same licence. Use it only to show or share the Substack.')
        elif n == 'brand-book.pdf':
            add(n, 'The brand book', f'{own}. It shows the covers, so the credits of Substack/covers apply', 'See the covers', 'Keep the pictures in it whole, with their credits.')
        elif f.suffix in ('.svg', '.png', '.jpg', '.ico'):
            add(n, 'The mark, or a picture made of it', own, 'Not licensed to others', 'Use it only for Make Your Mind Up.')
        else:
            add(n, 'Words, colours or code of this kit', own, 'Not licensed to others', 'Use it only for Make Your Mind Up.')
    put(kit / 'RIGHTS.csv', table(rows))


# ---- pictures and pages --------------------------------------------------------------------------------------------
def pdf_fixed(data: bytes) -> bytes:
    """The same pages give the same bytes: the only thing that differs is the time they were printed."""
    return re.sub(rb"D:\d{14}[+\-Z][\d']*", lambda m: (b"D:20261228000000+00'00'" + b' ' * 40)[:len(m[0])], data)


def draw(kit: Path, work: Path, all_covers: list[dict]):
    from PIL import Image
    from playwright.sync_api import sync_playwright
    # Small copies for the book, so it can be sent by email.
    small = work / 'small'
    small.mkdir(parents=True)
    for c in all_covers:
        if c['kit']:
            Image.open(kit / 'Substack/covers' / c['file']).convert('RGB').resize((450, 300), Image.LANCZOS).save(small / (c['file'][:-4] + '.jpg'), quality=88)
    chosen = [c for c in all_covers if c['kit']]
    wall = ''.join(f'<img src="{(small / (c["file"][:-4] + ".jpg")).as_uri()}" alt="">' for c in chosen)
    k = kit.as_uri()
    words = dict(kit=k, css=(kit / 'colours/tokens.css').as_uri(), look=(kit / 'web/news-bill.css').as_uri(), bill=(kit / 'web/bill.js').as_uri(), wall=wall, count=len(chosen), made=MADE)
    swatches = ''.join(f'<div style="background:{v};color:{"#F4EFE4" if n in ("ink", "field-ph", "error", "mint-deep") else "#0C1512"}"><b>{n}</b><span>{v}</span><p>{u}</p></div>' for n, v, u in SHEETS + OTHERS)
    themes = ''.join(f'<tr><td>{n}</td><td><i style="background:{d}"></i>{d}</td><td><i style="background:{l}"></i>{l}</td><td>{u}</td></tr>' for n, (d, l, u) in THEMES.items())
    pages = {'brand-book.pdf': fill('book.html', **words), 'colours/palette.pdf': fill('palette.html', css=words['css'], look=words['look'], bill=words['bill'], swatches=swatches, themes=themes)}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
        for name, box in {'makeyourmindup-oneline-on-colour': (2400, 267), 'makeyourmindup-icon-on-colour': (1024, 1024)}.items():
            pg = b.new_page(viewport={'width': box[0], 'height': box[1]})
            page = work / 'mark.html'
            put(page, f'<!doctype html><style>*{{margin:0}}html,body{{background:transparent}}img{{display:block;width:{box[0]}px;height:{box[1]}px}}</style><img src="{(kit / "logos" / (name + ".svg")).as_uri()}">')
            pg.goto(page.as_uri())
            pg.screenshot(path=str(kit / 'logos' / f'{name}-{box[0]}{"w" if box[0] != box[1] else ""}.png'), omit_background=True)
            pg.close()
        for name, html in pages.items():
            page = work / (Path(name).stem + '.html')
            put(page, html)
            pg = b.new_page(viewport={'width': 1280, 'height': 720})
            wrong = []
            pg.on('requestfailed', lambda r: wrong.append(r.url))
            pg.goto(page.as_uri())
            pg.evaluate('document.fonts.ready')
            pg.wait_for_function('[...document.images].every(i => i.complete && i.naturalWidth > 0)')
            # Printing works container sizes and clipped lines out afresh and gets them wrong, so the sizes on the screen are written down first.
            pg.evaluate('''() => { const l = [...document.querySelectorAll('.bill-l')], v = l.map(e => { const c = getComputedStyle(e); return [c.fontSize, c.marginTop, c.marginLeft, c.paddingTop] })
              l.forEach((e, i) => { const [f, t, m, p] = v[i]; e.style.fontSize = f; e.style.margin = `${parseFloat(t) + parseFloat(p)}px 0 0 ${m}`; e.style.paddingBlock = 0; e.style.overflow = 'visible' })
              document.querySelectorAll('.nb-bill, .bill').forEach(e => { e.style.containerType = 'normal' })
              document.querySelectorAll('.bill-phone').forEach(e => e.remove()); document.querySelectorAll('.bill-desk').forEach(e => { e.style.display = 'grid' }) }''')
            over = pg.evaluate("[...document.querySelectorAll('.pg')].map((p, i) => [i + 1, p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth]).filter(x => x[1] > 1 || x[2] > 1)")
            if over or wrong:
                sys.exit(f'{name}: words run off these pages {over}, or these files did not load {wrong}')
            (kit / name).write_bytes(pdf_fixed(pg.pdf(width='1280px', height='720px', print_background=True)))
            if name == 'brand-book.pdf':
                pg.screenshot(path=str(work / 'preview.png'), clip={'x': 0, 'y': 0, 'width': 1280, 'height': 720})
            pg.close()
        b.close()


# ---- what must be true of the finished folder ----------------------------------------------------------------------
INSIDE = re.compile(r'krish|mindmake|mind/make|\bCTRL\b|content-engine|github|\bcommit\b|\bbranch\b|\bAI Brain\b|[A-Z]:\\', re.I)
MAY = {'made-from.json', 'Channel art/bios-and-descriptions.txt', 'Channel art/MANIFEST.sha256'}


def check(kit: Path):
    bad = []
    for f in sorted(x for x in kit.rglob('*') if x.is_file()):
        n = f.relative_to(kit).as_posix()
        if re.search(r'[<>:"\\|?*]', n) or any(p.startswith('.') for p in Path(n).parts):
            bad.append(f'{n}: a name the home computer refuses')
        if f.suffix in ('.md', '.txt', '.csv', '.json', '.css', '.html', '.js', '.svg') and not f.name.startswith('OFL'):
            t = f.read_text(encoding='utf-8')
            if '\u2014' in t:
                bad.append(f'{n}: an em dash')
            if n not in MAY and INSIDE.search(t):
                bad.append(f'{n}: says "{INSIDE.search(t)[0]}", which is for the inside')
            if n.startswith(('colours/tokens.css', 'web/')) and re.search('Fraunces|Archivo|DM Mono', t):
                bad.append(f'{n}: an older typeface')
        if f.suffix == '.png' and re.search(rb'(tEXt|iTXt|zTXt|eXIf)', f.read_bytes()[:4096]):
            bad.append(f'{n}: a note is hidden in the picture')
    if (kit / 'Photos').exists():
        bad.append('Photos must never be in the kit')
    if bad:
        sys.exit('the kit is not right:\n  ' + '\n  '.join(bad))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--content-engine', required=True)
    ap.add_argument('--from', dest='source', help='a folder laid out like the kit, for carried files that are not in the zip on main yet')
    ap.add_argument('--out', default=str(REPO / '.cache' / 'brand-kit-v5'))
    a = ap.parse_args()
    ce, out = Path(a.content_engine), Path(a.out)
    carried = Carried(a.source)
    if out.exists():
        shutil.rmtree(out)
    kit, work = out / NAME, out / 'work'
    for d in ('logos', 'fonts/web', 'icons', 'colours', 'web', 'Email signature'):
        (kit / d).mkdir(parents=True)
    carried.write(kit)

    for f, (name, _) in MARKS.items():
        shutil.copyfile(ce / 'assets/brand/makeyourmindup/v5' / f, kit / 'logos' / name)
    for end, ground in SQUARE_RECTS.items():
        t = (kit / f'logos/makeyourmindup-square{end}.svg').read_text(encoding='utf-8')
        for r in (f'<rect width="700" height="700" fill="{ground}"/>', '<rect width="700" height="700" filter="url(#grain)" opacity=".07"/>'):
            if r not in t:
                sys.exit(f'the square mark no longer carries {r}: update the see-through copy')
            t = t.replace(r, '')
        put(kit / f'logos/makeyourmindup-square{end}-transparent.svg', t)
    shutil.copyfile(COVER / 'public/hub/wordmark-on-colour.svg', kit / 'logos/makeyourmindup-oneline-on-colour.svg')
    icon = (kit / 'logos/makeyourmindup-icon.svg').read_text(encoding='utf-8')
    put(kit / 'logos/makeyourmindup-icon-on-colour.svg', icon.replace('#F4EFE4', '#0C1512').replace('#7EF0C0', '#0C1512').replace('<title>d-face-off</title>', '<title>Make Your Mind Up</title>'))
    for f in FONTS:
        shutil.copyfile(ce / 'assets/fonts/makeyourmindup' / f, kit / 'fonts' / f)
    for f in WEB_FONTS:
        shutil.copyfile(COVER / 'app/fonts' / f, kit / 'fonts/web' / f)
    for f, name in ICONS.items():
        shutil.copyfile(COVER / f, kit / 'icons' / name)
    shutil.copyfile(COVER / 'public/brand/email-signature-banner.png', kit / 'Email signature/email-signature-banner.png')
    for f in ('news-bill.css', 'bill.js', 'START FROM THIS PAGE.html'):
        shutil.copyfile(HERE / 'web' / f, kit / 'web' / f)
    colours(kit)

    everything = covers()
    inside = [c for c in everything if c['kit']]
    have = {f.name for f in (kit / 'Substack/covers').iterdir()}
    if have != {c['file'] for c in inside}:
        sys.exit(f'the covers differ from covers.json: {have ^ {c["file"] for c in inside}}')
    put(kit / 'Substack/covers.csv', table([['number, newest first', 'file', 'words on it', 'section', 'edge', 'sheets', 'video post', 'post', 'address', 'in this folder', 'if not, why']] +
        [[c['n'], c['file'], c['words'], c['section'], c['edge'], c['sheets'], c['video'], c['title'], c['url'], 'yes' if c['kit'] else 'no', c['why']] for c in everything]))
    put(kit / 'Substack/HOW SUBSTACK IS SET.md', fill('substack.md', inside=len(inside), all=len(everything), out=len(everything) - len(inside)))
    draw(kit, work, everything)
    put(kit / '00 START HERE.md', fill('start-here.md', made=MADE, inside=len(inside), all=len(everything), out=len(everything) - len(inside)))
    for f in ('README.md', '00 START HERE - v5 brand kit (26 Nov 2026).md'):
        put(kit / f, 'Open `00 START HERE.md`. It is the one index of this folder and it is up to date.\n')
    put(kit / 'Channel art/00 WHICH FILE GOES WHERE (26 Nov 2026).txt', fill('channel-art.txt'))
    head = lambda repo: subprocess.run(['git', '-C', str(repo), 'log', '-1', '--format=%h', '--', 'assets/brand/makeyourmindup', 'assets/fonts/makeyourmindup', 'apps/cover/app', 'apps/cover/substack-kit'], capture_output=True, text=True).stdout.strip()
    put(kit / 'made-from.json', json.dumps({'made': '2026-12-28', 'builder': 'scripts/brand-kit-v5/build.py in krishanraja/makeyourmindup', 'website_and_substack': f'krishanraja/makeyourmindup at {head(REPO)}',
        'marks_and_typefaces': f'krishanraja/content-engine at {head(ce)}', 'exact_files': 'scripts/brand-kit-v5/carried.json lists the sha256 of every live Substack picture and every Channel art file'}, indent=2) + '\n')
    rights(kit, everything)
    check(kit)
    files = sorted(x for x in kit.rglob('*') if x.is_file())
    put(kit / 'manifest.json', json.dumps({'made': '2026-12-28', 'files': [{'file': f.relative_to(kit).as_posix(), 'bytes': f.stat().st_size, 'sha256': sha(f.read_bytes())} for f in files]}, indent=1, ensure_ascii=False) + '\n')

    # The Claude design system's files: the same colours, the same classes, the same scripts.
    system = out / 'system' / 'project'
    shutil.copytree(HERE / 'system', system)
    put(system / 'tokens.json', json.dumps(tokens_json(), indent=2, ensure_ascii=False) + '\n')
    put(system / 'tokens.css', tokens_css('fonts/web/'))
    shutil.copyfile(HERE / 'web/news-bill.css', system / 'components/bundle.css')
    # Its pictures are stored apart from its files. blobs.json holds the group, the name and the stored id of each one.
    stored = json.loads((HERE / 'blobs.json').read_text(encoding='utf-8')) if (HERE / 'blobs.json').is_file() else []
    ids = {b['name']: b['blob'] for b in stored}
    for f in system.rglob('preview.html'):
        t = f.read_text(encoding='utf-8')
        put(f, re.sub(r'\{\{blob:([^}]+)\}\}', lambda m: ids.get(m[1], 'not-stored-yet/' + m[1]), t))
    for f in [f'web/{x}' for x in WEB_FONTS] + ['OFL-Anton.txt', 'OFL-Epunda-Slab.txt']:
        (system / 'fonts' / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(kit / 'fonts' / f, system / 'fonts' / f)

    for b in stored:
        data = (HERE / 'proof.png' if b['name'] == 'proof.png' else kit / b['file']).read_bytes()
        if sha(data) != b['sha256']:
            print('the Claude design system holds an older copy of', b['file'])

    with zipfile.ZipFile(ZIP, 'w') as z:
        for f in sorted(x for x in kit.rglob('*') if x.is_file()):
            info = zipfile.ZipInfo(f.relative_to(out).as_posix(), (2026, 12, 28, 0, 0, 0))
            info.compress_type = zipfile.ZIP_STORED if f.suffix in ('.png', '.jpg', '.woff2') else zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, f.read_bytes())
    shutil.copyfile(work / 'preview.png', REPO / 'brand-kit/preview.png')
    print(f'{len(files) + 1} files', kit)
    print(ZIP.name, f'{ZIP.stat().st_size:,} bytes', sha(ZIP.read_bytes()))


if __name__ == '__main__':
    main()
