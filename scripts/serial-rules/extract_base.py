import openpyxl, sys, glob, os, json, re
d=sys.argv[1]; out=sys.argv[2]
hw=[]; tv=[]
for f in sorted(glob.glob(os.path.join(d,"*.xlsx"))):
    cie=os.path.basename(f).split(" - ")[0]
    wb=openpyxl.load_workbook(f,read_only=True,data_only=True)
    ws=wb["Equipamentos de Hardware"]
    for i,r in enumerate(ws.iter_rows(values_only=True)):
        if i==0 or not r or not r[7]: continue
        hw.append(dict(cie=cie,cat=r[3],fab=r[4],mod=r[5],sn=str(r[7]).strip(),st=r[9],av=r[10],desc=r[11]))
    ws=wb["TVs e Educatrons"]
    for i,r in enumerate(ws.iter_rows(values_only=True)):
        if i==0 or not r or not any(r): continue
        tv.append(dict(cie=cie,tipo=r[3],mod=r[4],sn=str(r[5]).strip() if r[5] else None,st=r[6],av=r[7],desc=r[8],obs=r[14] if len(r)>14 else None))
json.dump(dict(hw=hw,tv=tv),open(out,"w"),ensure_ascii=False,default=str)
print(len(hw),len(tv))
