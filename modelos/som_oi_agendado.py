import sys,wave,numpy as np
SP=sys.argv[1];R=48000;N=int(28*R);rng=np.random.default_rng(3);buf=lambda:np.zeros(N+4*R);T=lambda d:np.arange(int(d*R))/R
def add(b,t,x,g=1):
    i=int(t*R);b[i:i+len(x)]+=x*g
def filt(x,lo=0,hi=1e9):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/hi)**4)*((f/max(lo,1))**4/(1+(f/max(lo,1))**4) if lo else 1),len(x))
hz=lambda n:440*2**((n-69)/12)
kick=lambda:(lambda x:np.sin(2*np.pi*(48*x+22*(1-np.exp(-x*32))/1.6))*np.exp(-x*8))(T(.4))
def hat(d=.05):x=T(d);return filt(rng.normal(size=len(x)),7000)*np.exp(-x*70)
def clap():x=T(.22);return filt(rng.normal(size=len(x)),900,6500)*np.exp(-x*22)
def pl(n,d=.45):x=T(d);return (np.sin(2*np.pi*hz(n)*x)+.4*np.sin(4*np.pi*hz(n)*x)*np.exp(-x*9)+.18*np.sin(6*np.pi*hz(n)*x)*np.exp(-x*14))*np.exp(-x*8)
def bass(n,d=.42):x=T(d);y=np.tanh(1.7*(np.sin(2*np.pi*hz(n)*x)+.35*np.sin(4*np.pi*hz(n)*x)));return y*np.minimum(1,x/.008)*np.minimum(1,(d-x)/.06)
B=.5;ch=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
dr,mu,pd=buf(),buf(),buf()
for b in range(int(27.5/B)):
    t=b*B;c=ch[(b//4)%4];full=(2.0<=t<8.5)or(11.5<=t<24.5)
    if full:
        add(dr,t,kick(),.62);add(dr,t+.25,hat(),.10)
        if b%2:add(dr,t,clap(),.16 if t<11.5 else .22)
        if t>=11.5:
            for q in(.125,.375):add(dr,t+q,hat(.03),.045)
        add(mu,t+.0,bass(c[0]-12 if b%4 else c[0]-12,.2),.0);add(mu,t+.25,bass(c[0]-12+12*(b%4==3),.22),.24)
    if t>=1 and t<24.5:
        for k in range(4 if t>=11.5 else 2):
            n=c[1][(b*3+k*2)%4]+(12 if (b+k)%3 else 0);add(mu,t+k*(B/(4 if t>=11.5 else 2)),pl(n),.075 if full else .055)
    if b%4==0:
        x=T(2.6);s=sum(np.sin(2*np.pi*hz(n)*x*(1+d))for n in c[1] for d in(-.002,.002));add(pd,t,filt(s,0,1600)*np.minimum(1,x/.35)*np.minimum(1,(2.6-x)/.6),.024)
en=np.ones(N+4*R)
for b in range(int(27.5/B)):
    t=b*B
    if (2.0<=t<8.5)or(11.5<=t<24.5):i=int(t*R);m=int(.3*R);en[i:i+m]=np.linspace(.35,1,m)
fx=buf()
def whoosh(t,d=.7,g=.2):
    x=T(d);n=rng.normal(size=len(x));y=filt(n,300,3800)*np.sin(np.pi*x/d)**2.5;add(fx,t,y,g)
def pop(t,f=600,g=.16):x=T(.16);add(fx,t,np.sin(2*np.pi*(f*x+900*x*x))*np.exp(-x*30),g)
def imp(t,g=.5):x=T(1.5);add(fx,t,np.sin(2*np.pi*(38*x+26*(1-np.exp(-x*11))/1.1))*np.exp(-x*3.2),g);add(fx,t,filt(rng.normal(size=len(x)),0,1800)*np.exp(-x*6),g*.12)
def tick(t,g=.05):x=T(.03);add(fx,t,filt(rng.normal(size=len(x)),2500)*np.exp(-x*170),g)
def rise(t,d,g=.12):x=T(d);add(fx,t,(np.sin(2*np.pi*(300*x+450*x*x/d))*.4+filt(rng.normal(size=len(x)),2000)*.5)*(x/d)**2.2,g)
for t in np.arange(.04,.5,.09):tick(t+rng.uniform(0,.02),.09)
pop(.55,680,.24);whoosh(1.15);imp(2.0,.3);whoosh(4.2,.7,.14)
for t in np.arange(4.55,4.9,.09):tick(t)
pop(4.95,760);pop(6.2,640);pop(6.9,820)
whoosh(8.2,.8,.26);imp(8.85,.35);rise(9.0,2.45,.17)
x=T(2.4);add(fx,8.95,np.sin(2*np.pi*(880*x+40*np.sin(x*9)))*np.sin(np.pi*x/2.4)*(.6+.4*np.sin(x*50)),.03)
imp(11.45,.62)
for k,n in enumerate((76,81,84,88)):add(fx,11.45+k*.07,pl(n,.9),.13)
whoosh(12.0,.8,.12);whoosh(15.6,.7,.24);whoosh(18.4,.7,.24);whoosh(21.2,.9,.24)
for t in np.arange(18.95,20.2,.075):tick(t,.045)
rise(23.2,1.15,.17);imp(24.5,.7)
for k,n in enumerate((69,76,81,85,88)):add(fx,24.75+k*.06,pl(n,1.8),.12)
x=T(3.2);s=sum(np.sin(2*np.pi*hz(n)*x)for n in(45,57,61,64,69));add(pd,24.6,s*np.minimum(1,x/.05)*np.exp(-x*1.1),.05)
y=(dr+(mu+pd*1.3)*en+fx)[:N];f=int(.7*R);y[-f:]*=np.linspace(1,0,f);y=np.tanh(y*1.25);y/=np.abs(y).max()/.92
rev=np.zeros(N)
for d,g in((.031,.16),(.047,.12),(.071,.08)):i=int(d*R);rev[i:]+=y[:-i]*g
L=y+rev;Rr=y+np.roll(rev,int(.011*R));st=np.stack([L,Rr],1);st/=np.abs(st).max()/.92
w=wave.open(SP+'/somoi.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((st*32767).astype(np.int16).tobytes())
