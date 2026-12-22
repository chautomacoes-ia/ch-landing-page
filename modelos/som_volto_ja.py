"""Trilha e efeitos do reels "Volto já", criados em código (sem amostras de terceiros).
Uso: python3 som_volto_ja.py saida.wav   |  112 bpm, 25 s, estéreo 48 kHz.  Marcos iguais aos de reels_volto_ja.html"""
import sys,wave,numpy as np
R=48000;D=25;N=D*R;rng=np.random.default_rng(12);B=60/112
b1,b2,tit1,v1,b3,v2,sol,tit2,v3,lk=3.21,4.82,6.35,9.64,12.32,14.46,17.14,17.75,20.89,21.96
T=lambda d:np.arange(int(d*R))/R
buf=lambda:np.zeros((N+4*R,2))
def add(b,t,x,g=1,pan=0):
    i=int(max(t,0)*R);a=(pan+1)*np.pi/4;b[i:i+len(x),0]+=x*g*np.cos(a)*1.414;b[i:i+len(x),1]+=x*g*np.sin(a)*1.414
def filt(x,lo=0,hi=1e9):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);H=1/(1+(f/hi)**4)
    if lo:H=H*(f/lo)**4/(1+(f/lo)**4)
    return np.fft.irfft(X*H,len(x))
hz=lambda n:440*2**((n-69)/12)
noise=lambda n:rng.normal(size=n)
def ks(n,d=.9,br=.5):                       # corda dedilhada (Karplus-Strong), som de cavaquinho/ukulele
    P=int(R/hz(n));L=int(d*R);x=noise(P);x=np.convolve(np.r_[x,x],np.ones(3)/3,'same')[:P];y=np.zeros(L);y[:P]=x
    for k in range(1,L//P+1):
        a=y[(k-1)*P:k*P];s=.996*((1-br*.5)*a+br*.5*np.r_[a[-1:],a[:-1]]);e=min(L,(k+1)*P);y[k*P:e]=s[:e-k*P]
    return y/np.abs(y).max()*np.minimum(1,(d-T(d))/.08)
KC={}
def pk(n,d=.9):
    if (n,d) not in KC:KC[n,d]=ks(n,d)
    return KC[n,d]
def mar(n,d=.7):x=T(d);f=hz(n);return (np.sin(2*np.pi*f*x)*np.exp(-x*7)+.35*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*22)+.12*np.sin(2*np.pi*f*9.2*x)*np.exp(-x*45))*np.minimum(1,x/.002)
def bass(n,d):x=T(d);y=np.tanh(1.5*(np.sin(2*np.pi*hz(n)*x)+.3*np.sin(4*np.pi*hz(n)*x)));return y*np.minimum(1,x/.006)*np.minimum(1,(d-x)/.05)*np.exp(-x*1.5)
def kick():x=T(.32);return np.sin(2*np.pi*(50*x+90*(1-np.exp(-x*38))/38))*np.exp(-x*10)
def snap():
    x=T(.16);return filt(noise(len(x)),1500,5200)*(np.exp(-x*60)+.5*np.exp(-np.abs(x-.012)*220))
def shk(d=.06):x=T(d);return filt(noise(len(x)),6000)*np.sin(np.pi*x/d)**1.5
dr,mu,pd,fx=buf(),buf(),buf(),buf()
# ---------- efeitos
def whoosh(t,d=.7,g=.2,p0=-.6,p1=.6,lo=250,hi=3600):
    x=T(d);y=filt(noise(len(x)),lo,hi)*np.sin(np.pi*x/d)**2.4;a=(np.linspace(p0,p1,len(x))+1)*np.pi/4;i=int(t*R);fx[i:i+len(x),0]+=y*g*np.cos(a)*1.4;fx[i:i+len(x),1]+=y*g*np.sin(a)*1.4
def madeira(t,g=.3,f=420,p=0):x=T(.18);add(fx,t,(np.sin(2*np.pi*f*x)*np.exp(-x*42)+.6*np.sin(2*np.pi*f*2.31*x)*np.exp(-x*60)+.25*filt(noise(len(x)),800,5000)*np.exp(-x*140)),g,p)
def rangido(t,d=.32,g=.035,f=620,p=0):x=T(d);ph=2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*x/d)))/R;add(fx,t,filt(np.sign(np.sin(ph))*np.abs(np.sin(ph*.13))**3,500,3000)*np.sin(np.pi*x/d)**1.5,g,p)
def plim(t,g=.16,up=0,p=-.3):
    for k,n in enumerate((84,91)):x=T(.5);f=hz(n+up);add(fx,t+k*.075,(np.sin(2*np.pi*f*x)+.25*np.sin(4*np.pi*f*x))*np.exp(-x*11)*np.minimum(1,x/.002),g,p)
def vidro(t,g=.2,p=-.3):x=T(.35);add(fx,t,(np.sin(2*np.pi*1850*x)*.4+np.sin(2*np.pi*2730*x)*.3+np.sin(2*np.pi*190*x))*np.exp(-x*26),g,p)
def imp(t,g=.5):x=T(1.3);add(fx,t,np.sin(2*np.pi*(42*x+30*(1-np.exp(-x*13))/1.3))*np.exp(-x*3.6),g);add(fx,t,filt(noise(len(x)),0,1500)*np.exp(-x*7),g*.10)
def rise(t,d,g=.1):x=T(d);add(fx,t,(np.sin(2*np.pi*(260*x+420*x*x/d))*.35+filt(noise(len(x)),2200)*.5)*(x/d)**2.4,g)
def farfalho(t0,n,g):                          # correia da coleira balançando
    for k in range(n):add(fx,t0+k*.055+rng.uniform(0,.012),shk(.025),g,.5)
def giro(t):
    for k in range(7):madeira(t-.36+.36*(k/7)**.6,.05+.012*k,700+60*k,(-1)**k*.3)
    whoosh(t-.42,.62,.34,.7,-.7,400,5200);madeira(t+.03,.36,360);rangido(t+.10,.25,.03)
# harmonia: F  Dm  Bb  C   (virada noturna: Dm Bb F C)
AC=[(41,[65,69,72,77]),(38,[62,65,69,74]),(34,[62,65,70,74]),(36,[64,67,72,76])];NO=[(38,[62,65,69,74]),(34,[62,65,70,77]),(41,[60,65,69,72]),(36,[60,64,67,72])]
nb=int(24.2/B)
for b in range(nb):
    t=b*B;bar=b//4;noite=v1-.05<=t<sol-.05;c=(NO if noite else AC)[(bar%4) if not noite else ((b-18)//4)%4]
    vazio=tit1+.3<=t<v1-.05            # durante a frase central a música quase some: ninguém responde
    if not vazio:
        ab=1.0 if t>=2 else 1.25
        for k,(o,g) in enumerate(((0,.9),(.5,.55),(.75,.4))):    # levada dedilhada
            for j,n in enumerate(c[1][1:] if k else c[1]):add(mu,t+o*B+j*.011,pk(n+(0 if noite else 0),.8),.185*g*ab,(-.25+.17*j))
        if t>=2.0:
            if b%2==0:add(dr,t,kick(),.36)
            else:add(dr,t,snap(),.30,.12)
            for q in (.25,.5,.75):add(dr,t+q*B,shk(),.045 if q!=.5 else .075,-.35)
            add(mu,t,bass(c[0],B*.85),.115 if b%2==0 else .0);
            if b%4==3:add(mu,t+.5*B,bass(c[0]+7,B*.4),.085)
    else:
        if b%2==0:add(mu,t,pk(53+(0,-3,-5)[(b//2)%3],1.6),.42);madeira(t,.10,1500,.35);madeira(t+B,.075,1180,.35)   # só o relógio
    if t>=v1-.05 and t<24:                    # melodia da resposta
        m=[c[1][(b*2+q)%4]+12 for q in (0,1)]
        add(mu,t,mar(m[0]),.105 if noite else .12,.3)
        if b%2 or not noite:add(mu,t+.5*B,mar(m[1]),.075 if noite else .09,-.3)
    if b%4==0 and t>=v1-.05:
        x=T(4*B+.3);s=sum(np.sin(2*np.pi*hz(n)*x*(1+dd))for n in c[1] for dd in(-.0025,.0025));add(pd,t,filt(s,0,1500)*np.minimum(1,x/.25)*np.minimum(1,(x[-1]-x)/.4),.026)
# acorde final
for j,n in enumerate((53,60,65,69,72,77)):add(mu,24.0-.0+j*.03,pk(n,1.4),.26,-.4+.16*j)
madeira(.0,.34,380,-.1)
for k in range(5):rangido(.12+k*.56,.34,.075*(.75**k),600-20*k,(-1)**k*.2)
whoosh(2.0,.95,.20,.5,-.4)
for t,u in((b1,0),(b2,0),(b3,2)):whoosh(t-.40,.42,.15,-.9,-.3,600,6000);vidro(t,.22);plim(t+.02,.15,u);rangido(t+.18,.26,.022)
farfalho(5.35,5,.10)                           # cachorro vira para a câmera
whoosh(5.75,1.1,.20,-.4,.4)
x=T(2.6);cr=sum(np.sin(2*np.pi*f*x)*(np.sin(2*np.pi*w*x)>.55)for f,w in((4300,13),(4720,11.5)));add(fx,7.3,filt(cr,3000,6500)*np.minimum(1,x/.6)*np.minimum(1,(2.6-x)/.7),.012,.4)   # grilo
for k in(0,.07,.14):madeira(7.6+k,.05,2600,.7)  # arandela acende
rise(8.75,.86,.16);giro(v1);imp(v1,.62)
for k,n in enumerate((65,69,72,77,81)):add(fx,v1+k*.05,mar(n+12,1.1),.10,-.4+.2*k)
giro(v2);imp(v2,.42)
for k,n in enumerate((72,77,81)):add(fx,v2+.02+k*.07,mar(n+12,1.0),.12,-.2+.2*k)
farfalho(15.25,7,.10);rise(16.3,.84,.12);whoosh(16.72,1.25,.24,-.6,.6);imp(sol,.34)
x=T(1.1);                                       # passarinhos na manhã
for t0,f0,p in((17.6,3300,-.6),(18.35,3900,.6),(19.5,3500,-.5)):
    for k in range(3):y=T(.09);add(fx,t0+k*.13,np.sin(2*np.pi*(f0*y+4200*y*y*(1 if k%2 else -1)))*np.sin(np.pi*y/.09)**2,.022,p)
for t0 in np.arange(17.5,24,.61):y=T(.05);add(fx,t0+rng.uniform(0,.3),np.sin(2*np.pi*(700*y+9000*y*y))*np.exp(-y*60),.045,rng.uniform(-.7,.7))   # bolhas de sabão
whoosh(20.3,.9,.18,.5,-.3);giro(v3);imp(v3,.5)
for k,n in enumerate((65,72,77,81,84)):add(fx,v3+k*.055,mar(n+12,1.2),.11,-.4+.2*k)
madeira(lk,.42,520,.05);vidro(lk+.01,.10,0);plim(lk+.04,.10,-7,0);farfalho(22.35,6,.10)
# mistura: a trilha abre espaço para cada mensagem e cada giro
en=np.ones(N+4*R)
for t,a in((b1,.6),(b2,.6),(v1,.5),(b3,.65),(v2,.6),(v3,.55),(lk,.75)):
    i=int((t-.05)*R);m=int(.45*R);en[i:i+m]=np.minimum(en[i:i+m],np.r_[np.linspace(1,a,int(.05*R)),np.linspace(a,1,m-int(.05*R))])
y=(dr*.95+(mu*1.25+pd)*en[:,None]+fx)
rev=np.zeros_like(y)
for d,g,s in((.029,.14,0),(.043,.11,1),(.067,.08,0),(.097,.055,1),(.139,.035,0)):i=int(d*R);z=y[:-i]*g;rev[i:]+=z[:,::-1] if s else z
y=(y+rev)[:N];f=int(.55*R);y[-f:]*=np.linspace(1,0,f)[:,None]**1.3
y=np.tanh(y/np.abs(y).max()*1.9);y/=np.abs(y).max()/.9
w=wave.open(sys.argv[1],'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype(np.int16).tobytes())
