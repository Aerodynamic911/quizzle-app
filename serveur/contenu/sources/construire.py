import json, glob, importlib.util, sys
out=[]
for f in sorted(glob.glob('/home/claude/work/lots/l*.py')):
    s=importlib.util.spec_from_file_location('m',f); m=importlib.util.module_from_spec(s); s.loader.exec_module(m)
    for t in m.L:
        (id_,pub,cf,ce,rf,af,i_f,nf,re_,ae,ie,ne)=t
        assert len(i_f)==6 and len(ie)==6, id_
        e={"id":id_}
        if pub: e["publics"]=pub
        e["fr"]={"categorie":cf,"reponse":rf,"alias":af,"indices":i_f,"anecdote":nf}
        e["en"]={"c":ce,"r":re_,"a":ae,"i":ie,"n":ne}
        out.append(e)
json.dump(out,open('/home/claude/quizzle-app/serveur/contenu/enigmes.json','w'),ensure_ascii=False,indent=1)
print(len(out),'énigmes')
