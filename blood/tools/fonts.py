"""Makes the fonts of the package from the variable Inter: one file for each weight, one with equal digits and one with
wide letters for labels, because `ui` has no font features. JetBrains Mono comes out without ligatures, so that code
reads as it is written.

    pip install fonttools
    python3 fonts.py InterVariable.ttf JetBrainsMono-Regular.ttf ../fonts
"""

import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, mono, out = sys.argv[1:4]


def cut(w, name):
    f = TTFont(src)
    f = instancer.instantiateVariableFont(f, {"wght": w, "opsz": 14})
    for r in f["name"].names:
        if r.nameID in (1, 16):
            r.string = "Inter " + name
        if r.nameID in (4,):
            r.string = "Inter " + name
        if r.nameID == 6:
            r.string = "Inter-" + name.replace(" ", "")
    return f


def thin(f):
    o = subset.Options()
    o.layout_features = ["kern", "mark", "mkmk", "ccmp", "calt", "locl"]
    o.name_IDs = ["*"]
    o.notdef_outline = True
    o.hinting = False
    s = subset.Subsetter(o)
    s.populate(unicodes=[u for u in f.getBestCmap()])
    s.subset(f)
    return f


for w, n in ((400, "Regular"), (500, "Medium"), (600, "SemiBold")):
    f = thin(cut(w, n))
    f.save(f"{out}/Inter-{n}.ttf")
f = cut(400, "Figures")
sub = {}
for fr in f["GSUB"].table.FeatureList.FeatureRecord:
    if fr.FeatureTag == "tnum":
        for li in fr.Feature.LookupListIndex:
            for st in f["GSUB"].table.LookupList.Lookup[li].SubTable:
                st = getattr(st, "ExtSubTable", st)
                if hasattr(st, "mapping"):
                    sub.update(st.mapping)
for t in f["cmap"].tables:
    if t.isUnicode():
        for u, g in list(t.cmap.items()):
            if g in sub:
                t.cmap[u] = sub[g]
print(len(sub), [(k, sub[k]) for k in ("zero", "one") if k in sub])
thin(f).save(f"{out}/Inter-Figures.ttf")
f = cut(500, "Label")
o = subset.Options()
o.layout_features = ["kern"]
o.name_IDs = ["*"]
o.hinting = False
s = subset.Subsetter(o)
s.populate(unicodes=list(range(0x20, 0x250)) + list(range(0x2010, 0x2030)))
s.subset(f)
em = f["head"].unitsPerEm
add = round(em * 0.04)
for g, (a, l) in list(f["hmtx"].metrics.items()):
    if a:
        f["hmtx"].metrics[g] = (a + add, l)
f.save(f"{out}/Inter-Label.ttf")
f = TTFont(mono)
for fr in f["GSUB"].table.FeatureList.FeatureRecord:
    if fr.FeatureTag == "calt":
        fr.Feature.LookupListIndex = []
        fr.Feature.LookupCount = 0
for r in f["name"].names:
    if r.nameID in (1, 4, 16):
        r.string = "JetBrains Mono Plain"
    if r.nameID == 6:
        r.string = "JetBrainsMono-Plain"
f.save(f"{out}/JetBrainsMono-Plain.ttf")
