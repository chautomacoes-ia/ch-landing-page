# gera edl_2026-12-29.js (+ .json na pasta): tempos do whisper, legenda agrupada na mao. | separa linhas; * destaca
import json,sys
A={5:{'seg':[[.42,1.95],[2.05,4.55],[4.8,6.85],[10.9,12.1],[12.35,16.25],[20.35,22.6],[22.95,28.7]],'fim':2.6,'caps':[
 [0,'Vou:.5 te:.68 contar:.8|um:1.03 *segredo.:1.24'],[0,'Eu:2.24 não:2.38 *fecho:2.72|*venda:3.17 *nenhuma.:3.67'],[0,'E:4.98 isso:5.15 é:5.5|de:5.82 *propósito.:5.95'],
 [0,'Eu:11.03 *converso,:11.2'],[0,'tiro:12.48 as:12.72|*dúvidas:12.94'],[0,'e:13.93 quando:14.12|o:14.5 cliente:14.58'],[0,'está:14.89 *pronto:15.03|para:15.33 *fechar,:15.54'],
 [0,'a:20.56 última:20.72|palavra:20.97 é:21.55 *sua.:21.95'],[0,'Eu:23.1 sou:23.22|a:23.4 *Thays,:23.55'],[0,'da:24.29 *CH:24.5|Automações.:24.97'],[0,'Eu:26.5 *preparo,:26.68'],[0,'você:27.55 *fecha.:27.85']]},
6:{'seg':[[.08,4.92],[5.33,8.4],[10.5,18.4],[20.2,21.7],[21.7,23.42],[23.42,25.3],[25.5,28.35]],'gap':[0,0,0,.5,.45,.55,.15],'fim':3.3,'caps':[
 [0,'*Sem:.2 *olhar::.42'],[0,'quantos:1.45 clientes:1.8|estão:2.4 *quase:2.67'],[0,'*fechando:3.1|com:3.6 você:3.8 agora?:4.08'],[0,'Se:5.66 você:5.78|precisou:6.0 *pensar,:6.46'],[0,'fica:7.56 *aqui.:7.78'],
 [0,'No:10.7 *CH:10.9|*Intelligence,:11.35'],[0,'cada:12.94 cliente:13.2|fica:13.88 numa:14.1'],[0,'*etapa:14.35 do:14.85|*funil.:15.06'],[0,'Você:16.03 bate:16.3|o:16.6 *olho:16.8'],[0,'e:17.33 já:17.44|*sabe.:17.66'],
 [0,'Quem:20.4 acabou:20.55|de:20.85 *chegar,:21.1'],[0,'quem:21.87 tem:22.02|*reunião:22.2 *marcada,:22.56'],[0,'quem:23.6 já:23.75 recebeu:23.95|*proposta.:24.44'],[0,'E:25.7 *você:25.78|*decide:26.08'],[0,'quem:26.66 chamar:27.14|*primeiro.:27.56']]}}
out={}
for v,d in A.items():
    d['seg']=[[round(round(a*24)/24,4),round(round(b*24)/24,4)] for a,b in d['seg']];off=[];x=0
    for i,(a,b) in enumerate(d['seg']):off.append(round(x,4));x+=b-a+d.get('gap',[0]*9)[i]
    def M(r):
        for (a,b),f in zip(d['seg'],off):
            if a-.06<=r<=b+.001:return round(f+max(r,a)-a,3)
        raise ValueError(r)
    caps=[]
    for _,c in d['caps']:
        ls=[]
        for l in c.split('|'):
            w=[]
            for k in l.split(' '):
                h=k[0]=='*';k=k.lstrip('*');i=k.rindex(':');w.append([k[:i],M(float(k[i+1:])),h])
            ls.append(w)
        caps.append(ls)
    out[v]=dict(seg=d['seg'],off=off,voz=round(x,3),dur=round(x+d['fim'],3),caps=caps)
    print(v,out[v]['voz'],out[v]['dur'])
s=json.dumps(out,ensure_ascii=False);open('edl_2026-12-29.js','w').write('window.EDL='+s+';');open(sys.argv[1]+'/edl.json','w').write(s)
