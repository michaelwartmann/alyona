# Builds stress.js: stressed-vowel positions for common Russian word forms (OpenRussian data, CC BY-SA 4.0)
# usage: put nouns.csv verbs.csv adjectives.csv others.csv from github.com/Badestrand/russian-dictionary next to this file,
# pip install wordfreq, then: python3 build_stress.py 3.0   (lower number = more words)
import csv,re,collections,sys
from wordfreq import zipf_frequency
V='аеёиоуыэюя'
D=collections.defaultdict(dict)  # word -> {pos: weight}
def add(form,w=1):
    for f in re.split(r"[,;/]\s*",form or ''):
        f=f.strip().lower().strip('*')
        if not re.fullmatch(r"[а-яё'\- ]+",f): continue
        for t in f.split():
            for p in t.split('-'):
                bare=p.replace("'",'')
                vs=[i for i,c in enumerate(bare) if c in V]
                if len(vs)<2: continue
                i=p.find("'")
                pos=None
                if i>0: pos=len(p[:i].replace("'",''))-1
                elif 'ё' in bare: pos=bare.index('ё')
                if pos is None or bare[pos] not in V: continue
                D[bare][pos]=D[bare].get(pos,0)+w
csv.field_size_limit(10**7)
for fn in ['nouns','verbs','adjectives','others']:
    for r in csv.DictReader(open(fn+'.csv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
        for k,v in r.items():
            if k in(None,'bare','partner','gender','aspect','animate','indeclinable','sg_only','pl_only') or (k or '').startswith('translations'): continue
            if isinstance(v,str): add(v,3 if k=='accented' else 1)
print(len(D),'forms')
extra=dict(l.split() for l in open('extra.txt',encoding='utf8') if l.strip() and l[0]!='#')
for w,s in extra.items():
    pos=[i for i,c in enumerate(s) if c!=c.lower()][0]; D[w]={pos:99}
MIN=float(sys.argv[1])
keep={}
for w,p in D.items():
    if w in extra or zipf_frequency(w.replace('ё','е'),'ru')>=MIN: keep[w]=[x for x,_ in sorted(p.items(),key=lambda t:-t[1])]
multi={w:p for w,p in keep.items() if len(p)>1}
print(len(keep),'kept',len(multi),'ambiguous',list(multi.items())[:25])
g=collections.defaultdict(list)
for w in sorted(keep):
    g[','.join(map(str,keep[w]))].append(w)
out='// Where the stress falls in common Russian word forms: position (0-based) of the stressed vowel -> words.\n// Two numbers mean two readings exist; the first is the usual one.\n// Word data: OpenRussian.org via github.com/Badestrand/russian-dictionary, CC BY-SA 4.0. Rebuild with tools/build_stress.py.\nwindow.STRESS_DATA={\n'+',\n'.join(f'"{k}":"{" ".join(v)}"' for k,v in sorted(g.items()))+'\n};\n'
open('stress.js','w',encoding='utf8').write(out);print(len(out.encode()))
