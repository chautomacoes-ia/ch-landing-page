"""Trilha e efeitos do reels "Cadê a nota?", criados em código.  Uso: python3 som_cade_a_nota.py saida.wav  (112 bpm, 25 s)"""
import os,sys
A=os.path.dirname(os.path.abspath(__file__));src=open(A+'/som_volto_ja.py').read();exec(src[:src.index('# harmonia:')])   # reaproveita instrumentos e efeitos
FR,LZ,FLY,PG,FM=10.71,12.86,15.54,18.21,21.43
def tec(t,g=.10):x=T(.05);add(fx,t,(filt(noise(len(x)),1200,6500)*np.exp(-x*130)+.5*np.sin(2*np.pi*rng.uniform(260,330)*x)*np.exp(-x*95)),g,rng.uniform(-.25,.25))
for a,b,n in((.05,.45,3),(2.2,3.0,12),(4.2,5.2,20),(6.35,7.15,14)):
    for q in range(n):tec(a+(b-a)*q/n+rng.uniform(-.012,.012),.17 if a>6 else .12)
for t in(2.0,4.0,6.15):whoosh(t,.22,.07,.2,-.2,1500,7000)
for a,b in((.65,1.95),(3.05,3.95),(5.25,6.1)):          # rolagem da caixa de entrada
    whoosh(a,b-a,.13,-.3,.3,500,4500)
    for q in range(16):u=q/15;e=.5-np.arcsin(1-2*u)/np.pi;add(fx,a+(b-a)*e,filt(noise(int(.012*R)),2500,9000)*np.hanning(int(.012*R)),.12)
x=T(.5)
for d,f in((0,150),(.13,112)):add(fx,7.36+d,np.tanh(3*np.sin(2*np.pi*f*T(.22)))*np.exp(-T(.22)*12),.17)   # nada encontrado
for t,u in((7.6,-5),(8.4,-3),(9.2,0)):whoosh(t-.12,.3,.12,-.7,.2);vidro(t+.04,.15);plim(t+.05,.15,u)
rise(9.6,1.08,.15);add(fx,FR,np.sin(2*np.pi*90*T(.3))*np.exp(-T(.3)*18),.6);madeira(FR,.40,900);madeira(FR+.06,.25,1400)  # interruptor
rise(LZ-.75,.75,.14);whoosh(LZ-.1,.9,.26,-.5,.5);imp(LZ,.5)
for q,n in enumerate((65,69,72,77,81)):add(fx,LZ+q*.05,mar(n+12,1.1),.12,-.4+.2*q)
x=T(1.25);add(fx,13.5,np.sin(2*np.pi*(500*x+260*x*x))*np.sin(np.pi*x/1.25)*(.6+.4*np.sin(2*np.pi*18*x)),.028)   # leitura
for q,n in enumerate((77,81,84,89)):add(fx,13.78+q*.235,mar(n,.5),.15,.2)
plim(14.62,.17,3,0);whoosh(15.1,.5,.13,.3,-.3)
for t,p,n in((FLY+.08,0,72),(16.35,-.6,74),(16.64,.6,77),(16.91,-.6,79),(17.18,0,81),(17.42,.6,84),(17.66,-.6,89)):whoosh(t-.3,.32,.10,-p,p,700,6000);madeira(t,.28,340,p);add(fx,t+.01,mar(n,.6),.13,p)
rise(FM-.8,.8,.13);whoosh(FM-.05,.8,.24,.5,-.5);imp(FM,.6);madeira(FM+.14,.3,500);plim(FM+.2,.12,0,0)
# trilha: suspense dedilhado (Dm) -> silêncio na lanterna -> Fá maior
SU=[38,41,45,44,38,36,33,37];CL=[(41,[65,69,72,77]),(36,[64,67,72,76]),(38,[62,65,69,74]),(34,[62,65,70,74])]
for b in range(int(24/B)):
    t=b*B
    if t<FR-.05:
        add(mu,t,pk(SU[b%8]+12,.6),.44,-.1);add(mu,t,bass(SU[b%8],B*.7),.15)
        if b%2:add(dr,t,snap(),.32,.15)
        for q in(.5,)if b<14 else(.25,.5,.75):add(dr,t+q*B,shk(),.06,-.35)
        if b%4==2:
            for j,n in enumerate((62,65,69)):add(mu,t+.5*B+j*.01,pk(n,.35),.14,.3)
        if b>=14:add(dr,t,kick(),.36)
    elif t<LZ-.05:add(mu,t,pk((50,53,57,56)[b%4],1.1),.30)
    else:
        c=CL[((b-24)//4)%4]
        for q,g in((0,.9),(.5,.55),(.75,.4)):
            for j,n in enumerate(c[1]):add(mu,t+q*B+j*.011,pk(n,.8),.17*g,-.25+.17*j)
        add(dr,t,kick()if b%2==0 else snap(),.38 if b%2==0 else .32);add(mu,t,bass(c[0],B*.85),.12)
        for q in(.25,.5,.75):add(dr,t+q*B,shk(),.055,-.35)
        if t<FLY or t>17.8:add(mu,t,mar(c[1][(b*2)%4]+12),.09,.3)
        if b%4==0:
            y=T(4*B+.3);add(pd,t,filt(sum(np.sin(2*np.pi*hz(n)*y*(1+d))for n in c[1]for d in(-.0025,.0025)),0,1500)*np.minimum(1,y/.25)*np.minimum(1,(y[-1]-y)/.4),.026)
for j,n in enumerate((53,60,65,69,72,77)):add(mu,24.0+j*.03,pk(n,1.4),.25,-.4+.16*j)
marcas='for t,a in((7.36,.6),(FR,.4),(LZ,.55),(14.62,.7),(FM,.55)):'
fim=src[src.index('# mistura:'):];i=fim.index('for t,a in(');j=fim.index('\n',i);exec(fim[:i]+marcas+fim[j:])
