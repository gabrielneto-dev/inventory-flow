import json,collections,re,sys
b=json.load(open(sys.argv[1]))
norm=lambda s: re.sub(r"[^A-Z0-9]","",str(s).upper())
NOTE={"Notebook Sala de Aula","Notebook Básico Educacional","Notebook Avançado","Notebook Multiplica","Notebook Legado"}
# (grupo, regex, categoria, fabricante, modelo)
R=[
("TABLET",r"^4AL[A-Z0-9]{6}$","Tablet","POSITIVO","T2072"),
("TABLET",r"^4A[CD][A-Z0-9]{6}$","Tablet","POSITIVO","T2040"),
("TABLET",r"^4AK[A-Z0-9]{6}$","Tablet","POSITIVO","T2070"),
("TABLET",r"^R[89][A-Z0-9]{9}$","Tablet","SAMSUNG","TAB A9"),
("NOTEBOOK",r"^4A[B9][A-Z0-9]{6}$","Notebook Sala de Aula","POSITIVO","N1110 (64 GB)"),
("NOTEBOOK",r"^4AJ[A-Z0-9]{6}$","Notebook Sala de Aula","POSITIVO","N1210 (128 GB)"),
("NOTEBOOK",r"^1PC[A-Z0-9]{12}$","Notebook Sala de Aula","MULTILASER","M11W PRO CL (64 GB)"),
("NOTEBOOK",r"^09X09[A-Z0-9]{9,11}$","Notebook Sala de Aula","SAMSUNG","Chromebook Samsung 4"),
("NOTEBOOK",r"^0A2[A-Z0-9]{11,13}$","Notebook Sala de Aula","SAMSUNG","Chromebook Samsung 4"),
("NOTEBOOK",r"^0ANS9[A-Z0-9]{9,11}$","Notebook Sala de Aula","SAMSUNG","Chromebook Samsung Go"),
("NOTEBOOK",r"^5A5(3|47)[A-Z0-9]{4,5}$","Notebook Avançado","POSITIVO","N8440"),
("NOTEBOOK",r"^5A58[A-Z0-9]{5}$","Notebook Multiplica","POSITIVO","N6440"),
("NOTEBOOK",r"^PE0[A-Z0-9]{5}$","Notebook Avançado","LENOVO","THINKPAD L14"),
("NOTEBOOK",r"^[0-9]{14,15}$","Notebook Básico Educacional","MULTILASER","ULTRABOOK UL150"),
("NOTEBOOK",r"^T6[A-Z0-9]{13}$","Notebook Legado","ASUS","VIVOBOOK GO 15 E510KAB_E510KAB"),
("NOTEBOOK",r"^1UL[A-Z0-9]{12}$","Notebook Básico Educacional","MULTILASER","ULTRABOOK UL151"),
]
allrows=[(norm(h["sn"]),h) for h in b["hw"] if norm(h["sn"])]
grp=lambda h: "TABLET" if h["cat"]=="Tablet" else ("NOTEBOOK" if h["cat"] in NOTE else "OUTRO")
for g in ["TABLET","NOTEBOOK"]:
    tot=[x for x in allrows if grp(x[1])==g]; covered=0; print("\n####",g,len(tot))
    for gg,rx,cat,fab,mod in R:
        if gg!=g: continue
        m=[h for s,h in tot if re.match(rx,s)]
        hit=sum(1 for h in m if (h["cat"],h["fab"],h["mod"])==(cat,fab,mod))
        # N1210 sem capacidade conta como N1210 (128 GB) (único N1210 da lista)
        hit2=sum(1 for h in m if (h["cat"],h["fab"],h["mod"].replace("N1210","N1210 (128 GB)") if h["mod"]=="N1210" else h["mod"])==(cat,fab,mod))
        other=collections.Counter(h["mod"] for h in m if h["mod"]!=mod).most_common(3)
        cross=[(grp(h),h["mod"]) for s,h in allrows if re.match(rx,s) and grp(h)!=g]
        covered+=len(m)
        print(f"  {rx:<26} n={len(m):<4} acerto={hit2/len(m) if m else 0:.1%} -> {mod}; outros={other}; outras categorias={collections.Counter(cross).most_common(3)}")
    print(f"  cobertura: {covered}/{len(tot)} = {covered/len(tot):.1%}")
# T2070: onde estão?
t70=[s for s,h in allrows if h["mod"]=="T2070"]
print("\nT2070 prefixos:",collections.Counter(s[:5] for s in t70).most_common(8))
t72=[s for s,h in allrows if h["mod"]=="T2072"]
print("T2072 prefixos:",collections.Counter(s[:5] for s in t72).most_common(8))
print("R8/R9 exemplos de prefixo:",collections.Counter(s[:4] for s,h in allrows if s[:2] in("R8","R9")).most_common(6))
