# python3 som_caso1.py <pasta>: trilha de comédia (pizzicato, 104 bpm) + efeitos do Caso 1, criados em código
import sys,wave,numpy as np
R=48000;DUR=22.2;N=int(DUR*R);b=np.zeros(N+3*R);rng=np.random.default_rng(3)
T=lambda d:np.arange(int(d*R))/R;hz=lambda n:440*2**((n-69)/12)
def add(t,x,g):
    i=int(t*R);L=min(len(x),len(b)-i);b[i:i+L]+=x[:L]*g
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);H=np.ones_like(f)
    if hi:H/=np.sqrt(1+(f/hi)**4)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1))**4)
    return np.fft.irfft(X*H,len(x))
def pizz(t,n,g=.16):x=T(.45);add(t,sum(np.sin(2*np.pi*hz(n)*k*x)/k**1.3*np.exp(-x*(9+4*k)) for k in range(1,7)),g)
def ding(t,ns,g=.09):
    for k,n in enumerate(ns):x=T(.9);add(t+k*.08,(np.sin(2*np.pi*hz(n)*x)+.3*np.sin(6*np.pi*hz(n)*x))*np.exp(-x*5),g)
def clique(t,g=.35):x=T(.05);add(t,filt(rng.normal(size=len(x)),lo=1500)*np.exp(-x*130),g);add(t+.035,filt(rng.normal(size=len(x)),lo=900)*np.exp(-x*160),g*.6)
def pop(t,f=560,g=.13):x=T(.13);add(t,np.sin(2*np.pi*(f*x+600*x*x))*np.exp(-x*34),g)
def whoosh(t,g=.1,d=.5):x=T(d);add(t,filt(rng.normal(size=len(x)),hi=2600)*np.sin(np.pi*x/d)**2,g)
def alarme(t0,t1,g=.10):
    t=t0
    while t<t1-.2:
        for k,f in enumerate((880,660)):x=T(.2);add(t+k*.22,np.tanh(2*np.sin(2*np.pi*f*x))*np.minimum(1,x/.01)*np.minimum(1,(.2-x)/.03),g)
        t+=.52
bt=60/104;lin=[45,52,48,52,43,50,47,50];mel=[None,69,None,72,None,71,69,None,None,67,None,71,None,69,67,None]
def musica(t0,t1,g=1,up=0):
    k=0;t=t0
    while t<t1:
        pizz(t,lin[(k//2)%8]+up,.2*g) if k%2==0 else None
        m=mel[k%16]
        if m:pizz(t,m+up,.10*g)
        if k%2==1:x=T(.05);add(t,filt(rng.normal(size=len(x)),lo=6000)*np.exp(-x*80),.05*g)
        t+=bt/2;k+=1
musica(.05,2.6,.8);clique(.02,.05);[clique(.5+i*.17,.05) for i in range(9)]
whoosh(2.55);alarme(2.75,5.2);pop(3.4);musica(5.4,13.7)
pop(5.85);whoosh(7.8,.08);pop(8.35,500);whoosh(10.5,.08);pop(11.05,620);[ding(10.95+i*.07,[88+i],.03) for i in range(4)]
whoosh(13.2,.08);clique(14.45,.5)
# festa
for n in(60,64,67,72,76):x=T(1.3);add(15.2,np.sum([np.sign(np.sin(2*np.pi*hz(n)*x))*.2,np.sin(2*np.pi*hz(n)*x)],0)*np.exp(-x*1.6),.05)
[ding(15.22+i*.16,[84+[0,4,7,12,7,12,16,19][i]],.06) for i in range(8)]
x=T(1.3);add(15.2,filt(rng.normal(size=len(x)),lo=700,hi=4000)*np.minimum(1,x/.1)*np.exp(-x*1.4)*(1+.6*np.sin(2*np.pi*11*x)),.06)
clique(16.95,.55)
x=T(.7);add(17.0,np.sin(2*np.pi*(330*x-120*x*x))*np.exp(-x*3),.12)   # escorregada: "opa"
pop(18.0,420);[clique(18.6+i*.4,.07) for i in range(3)]
alarme(19.4,20.35,.12);musica(20.45,22.1,.8)
y=b[:N];y[-int(.05*R):]*=np.linspace(1,0,int(.05*R));y=y/np.abs(y).max()*.9
w=wave.open(sys.argv[1]+'/som_c1.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype(np.int16).tobytes())
