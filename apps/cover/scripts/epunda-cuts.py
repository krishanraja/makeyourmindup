# Cut the two static weights the share cards draw with from the variable text face, each under its own family name
# so the text renderer cannot pick the wrong one. Run: python3 cut.py <EpundaSlab-Latin.woff2> <out dir>
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
src, out = sys.argv[1], sys.argv[2]
for weight, name, file in [(470, 'Epunda Slab MYMU 470', 'EpundaSlab-Regular.ttf'), (640, 'Epunda Slab MYMU 640', 'EpundaSlab-Bold.ttf')]:
    font = TTFont(src)
    font = instantiateVariableFont(font, {'wght': weight})
    font.flavor = None
    for record in font['name'].names:
        if record.nameID in (1, 16): record.string = name
        elif record.nameID in (2, 17): record.string = 'Regular'
        elif record.nameID == 4: record.string = name
        elif record.nameID == 6: record.string = name.replace(' ', '')
        elif record.nameID == 3: record.string = name + ' cut'
    font['OS/2'].usWeightClass = 400
    font['OS/2'].fsSelection = (font['OS/2'].fsSelection & ~0x21) | 0x40
    font['head'].macStyle = 0
    font.save(out + '/' + file)
    print(file, weight)
