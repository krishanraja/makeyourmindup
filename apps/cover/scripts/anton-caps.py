#!/usr/bin/env python3
"""Cut the headline face down to what a headline is made of, small enough to travel inside the page.

Headlines are Anton in capitals, set line by line to the exact width of their place, so for the moment before the face
arrived they were drawn in the device's own face at the wrong width and cut off mid-word. The capitals, figures and
marks of a headline are 4 KB. Carried in the stylesheet itself they are there at the first paint, on every device, and
nothing moves; the full file is fetched only for a headline with a letter outside them, such as an accent.

It writes app/fonts/anton-caps.css for the site, and lib/anton-caps.ts, the few letters of each of the two titles of the
plain sign-up page, which loads no stylesheet and is kept under 16 KB whole. Run it after scripts/quote-marks.py, whenever a face changes:
    python3 scripts/anton-caps.py
"""
import base64
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FULL = ROOT / 'app/fonts/Anton-Regular.woff2'
CAPS = 'U+0020-0060,U+007B-007D,U+00A0,U+00A3,U+2013,U+2018-201D,U+2026,U+20AC'
TITLES = {'brainFood': 'BRAIN FOOD', 'inbox': 'CHECK YOUR INBOX'}


def cut(unicodes, features='kern,liga,ccmp'):
    with tempfile.TemporaryDirectory() as folder:
        out = Path(folder) / 'cut.woff2'
        subprocess.run(['pyftsubset', str(FULL), '--unicodes=' + unicodes, '--layout-features=' + features, '--flavor=woff2',
                        '--no-hinting', '--name-IDs=', '--output-file=' + str(out)], check=True)
        return 'data:font/woff2;base64,' + base64.b64encode(out.read_bytes()).decode()


caps = cut(CAPS)
(ROOT / 'app/fonts/anton-caps.css').write_text(
    '/* Written by scripts/anton-caps.py: the capitals, figures and marks of the headline face (Anton, SIL Open Font Licence,\n'
    '   app/fonts/LICENSE.txt), carried in the page so a headline is right at its first paint. Do not edit by hand. */\n'
    f"@font-face {{\n  font-family: 'Bill Caps';\n  src: url({caps}) format('woff2');\n  font-weight: 400;\n  unicode-range: {CAPS};\n}}\n")
faces = {name: cut(','.join(f'U+{ord(c):04X}' for c in sorted(set(title))), 'kern') for name, title in TITLES.items()}
(ROOT / 'lib/anton-caps.ts').write_text(
    "// Written by scripts/anton-caps.py: for each of the two titles of the plain sign-up page (lib/signup-html.ts), which\n"
    '// loads no stylesheet, the headline face cut to its own letters. Anton, SIL Open Font Licence, public/fonts/LICENSE.txt.\n'
    'export const TITLE_FACES = {\n'
    + ''.join(f"  {name}: {{ letters: '{''.join(sorted(set(TITLES[name])))}', src: '{face}' }},\n" for name, face in faces.items()) + '}\n')
print('site', len(caps), 'bytes; sign-up titles', {name: len(face) for name, face in faces.items()}, 'bytes')
