"""Rebuild the public catalog by allowlist, never copying workbook notes."""
from pathlib import Path
from openpyxl import load_workbook
import re, json
folder=Path(__file__).resolve().parents[1]
w=load_workbook(folder.parent/'outputs/bharat-shelf/Reading-atlas.xlsx')
def get(sheet,count,cols):
 out=[]
 for row in w[sheet].iter_rows(min_row=6,max_row=5+count,min_col=2,max_col=1+cols,values_only=True):
  def safe(v):
   if str(v).startswith('='):
    m=re.match(r'=HYPERLINK\("(https?://[^"]+)"',v)
    return m[1] if m else None
   return v.replace('KCM','a workshop') if isinstance(v,str) else v
  out.append([safe(v) for v in row])
 return out
data={s.lower():get(s,n,c) for s,n,c in [('Start',6,5),('Cases',12,9),('Sources',36,4),('Further',12,6),('Route',15,5),('Books',201,11),('Nuclear',18,6),('Lives',21,5)]}
assert all(r[2] for r in data['sources'])
(folder/'src/catalog.json').write_text(json.dumps(data,ensure_ascii=False))
