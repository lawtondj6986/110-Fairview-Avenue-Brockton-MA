#!/usr/bin/env python3
"""
Makes the two small font files the site preloads, in src/assets/fonts/.

The site's text is English. Almost every page uses only the characters listed in UNICODES below, so the
layout preloads a cut-down copy of each typeface that holds just those characters and the weights the
stylesheets use (400 to 700). The full Latin files from @fontsource-variable stay declared in
src/styles/fonts.css: a character that is not in the cut-down copy (a rare accented letter, say) makes the
browser fetch the full file for that page, so nothing is ever drawn in the wrong typeface.

Run this only when a typeface package is updated or UNICODES changes:

    python3 -m pip install fonttools brotli
    python3 scripts/subset-fonts.py

Then copy the unicode-range it prints into the two "first-screen subset" rules in src/styles/fonts.css
(tests/fonts.test.mjs fails if the two disagree) and commit the .woff2 files.
"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# Printable ASCII, the no-break space, the Latin-1 punctuation and letters the pages use or are likely to
# (section sign, middle dot, multiplication and division signs, accented letters), dashes, curly quotes,
# the ellipsis, the up and down arrows of the reference lists and the minus sign.
UNICODES = (
    list(range(0x20, 0x7F))
    + [0xA0, 0xA3, 0xA7, 0xA9, 0xAB, 0xB0, 0xB1, 0xB7, 0xBB, 0xBD, 0xD7, 0xF7]
    + list(range(0xC0, 0xD7)) + list(range(0xD8, 0xF7)) + list(range(0xF8, 0x100))
    + [0x2010, 0x2011, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2032, 0x2033, 0x20AC, 0x2191, 0x2193, 0x2212]
)
# Layout features the stylesheets rely on (kerning, ligatures, lining and tabular figures) and the ones that
# are on by default in every browser. Stylistic sets and other optional features are not used by the site.
FEATURES = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'lnum', 'tnum', 'pnum', 'case', 'rlig', 'rvrn']
WEIGHTS = (400, 700)

FONTS = [
    ('node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2', 'source-serif-4-first-screen.woff2'),
    ('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'inter-first-screen.woff2'),
]


def unicode_range(cps):
    cps = sorted(set(cps))
    out, start, prev = [], cps[0], cps[0]
    for c in cps[1:] + [None]:
        if c is not None and c == prev + 1:
            prev = c
            continue
        out.append(f'U+{start:04X}' if start == prev else f'U+{start:04X}-{prev:04X}')
        if c is not None:
            start = prev = c
    return ','.join(out)


def main():
    os.makedirs(os.path.join(ROOT, 'src/assets/fonts'), exist_ok=True)
    for src, name in FONTS:
        font = TTFont(os.path.join(ROOT, src))
        opts = Options()
        opts.layout_features = FEATURES
        opts.flavor = 'woff2'
        opts.name_IDs = [1, 2, 3, 4, 6]
        opts.notdef_outline = True
        sub = Subsetter(opts)
        sub.populate(unicodes=UNICODES)
        sub.subset(font)
        # Keep only the range of weights the stylesheets use.
        font = instancer.instantiateVariableFont(font, {'wght': WEIGHTS})
        have = sorted(font.getBestCmap().keys())
        out = os.path.join(ROOT, 'src/assets/fonts', name)
        font.flavor = 'woff2'
        font.save(out)
        print(f'{name}: {os.path.getsize(out)} bytes, {len(have)} characters')
        print(f'  unicode-range: {unicode_range(have)};')


if __name__ == '__main__':
    sys.exit(main())
