# python3 som_muse_2712b.py <5|6> <pasta>: voz cortada pelo EDL + trilha e efeitos criados em código
import sys,json,subprocess,wave,numpy as np
V,SP=sys.argv[1:3];R=48000;D=json.load(open(SP+'/edl.json'))[V]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SP}/m{V}.mp4','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32)
N=int(D['dur']*R);o=np.zeros(N+R);fx=np.zeros(N+4*R);mu=np.zeros(N+8*R);rng=np.random.default_rng(int(V))
def M(r):
    for (a,b),f in zip(D['seg'],D['off']):
        if a-.06<=r<=b+.001:return f+max(r,a)-a
    raise ValueError(r)
for (a,b),f in zip(D['seg'],D['off']):
    x=v[int(a*R):int(b*R)].astype(float).copy();n=int(.02*R);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);j=int(f*R);o[j:j+len(x)]+=x
T=lambda d:np.arange(int(d*R))/R;hz=lambda n:440*2**((n-69)/12)
def add(buf,t,x,g):
    i=max(0,int(t*R));L=min(len(x),len(buf)-i);buf[i:i+L]+=x[:L]*g
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);H=np.ones_like(f)
    if hi:H/=np.sqrt(1+(f/hi)**4)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1))**4)
    return np.fft.irfft(X*H,len(x))
def pop(t,f=620,g=.09):x=T(.14);add(fx,t,np.sin(2*np.pi*(f*x+500*x*x))*np.exp(-x*34),g)
def whoosh(t,g=.08,d=.45,hi=3000):x=T(d);add(fx,t,filt(rng.normal(size=len(x)),hi=hi)*np.sin(np.pi*x/d)**2,g)
def chime(t,ns,g=.07,gap=.09):
    for k,n in enumerate(ns):x=T(.9);add(fx,t+k*gap,(np.sin(2*np.pi*hz(n)*x)+.3*np.sin(6*np.pi*hz(n)*x))*np.exp(-x*5),g)
E=D['voz']
if V=='5': # 88 bpm, Lá menor -> Dó: piano elétrico em confidência, sem bumbo até "eu converso"
    bt=60/88;ch=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]];t1=D['off'][3]
    for b in range(int(D['dur']/bt)+2):
        t=b*bt;c=ch[(b//4)%4]
        if b%2==0:
            y=T(1.6)
            for n in c:add(mu,t+rng.uniform(0,.012),(np.sin(2*np.pi*hz(n)*y+1.2*np.exp(-y*6)*np.sin(2*np.pi*hz(n)*2*y)))*np.exp(-y*2.2)*np.minimum(1,y/.008),.045)
        if t>=t1-.05:
            y=T(.3);add(mu,t,np.sin(2*np.pi*(48*y+45*np.exp(-y*32)))*np.exp(-y*12),.2 if b%2==0 else 0)
            for h in (0,.5):y=T(.05);add(mu,t+h*bt,filt(rng.normal(size=len(y)),lo=6500)*np.exp(-y*75),.035)
            if b%2:y=T(.12);add(mu,t,filt(rng.normal(size=len(y)),lo=1200,hi=5000)*np.exp(-y*38),.06)
            y=T(bt*1.4);add(mu,t,np.sin(2*np.pi*hz(c[0]-12-(12 if c[0]>55 else 0))*y)*np.minimum(1,y/.01)*np.exp(-y*2),.11)
    pop(M(11.25),520);pop(M(12.94),760);pop(M(15.03),520);whoosh(M(16.86)-.2,.05);chime(M(16.86),[76,81,88],.10)
    pop(M(26.62),600);pop(M(27.55),820,.11);chime(M(27.6),[84,88],.05)
else: # 112 bpm, Mi maior: marimba curta e palmas; abre quando entra o CH Intelligence
    bt=60/112;ch=[[52,56,59,64],[49,52,56,61],[45,52,57,61],[47,54,59,63]];t1=D['off'][4]
    for b in range(int(D['dur']/bt)+2):
        t=b*bt;c=ch[(b//4)%4]
        for h,k in ((0,0),(.5,2),(.75,3)) if b%2==0 else ((.25,1),(.5,3)):
            n=c[k]+12;y=T(.35);add(mu,t+h*bt,(np.sin(2*np.pi*hz(n)*y)+.35*np.sin(8*np.pi*hz(n)*y)*np.exp(-y*30))*np.exp(-y*13),.085)
        if t>=t1-.05:
            y=T(.3);add(mu,t,np.sin(2*np.pi*(50*y+55*np.exp(-y*34)))*np.exp(-y*11),.2)
            if b%2:y=T(.16);add(mu,t,filt(rng.normal(size=len(y)),lo=900,hi=4000)*np.exp(-y*32),.08)
            y=T(bt*.8);add(mu,t+bt/2,np.tanh(1.6*np.sin(2*np.pi*hz(c[0]-12)*y))*np.exp(-y*3)*np.minimum(1,y/.01),.08)
    for i in range(5):pop(M(13.2)+i*.22,560+90*i,.07)
    whoosh(D['off'][7]-.25,.09);whoosh(M(21.65),.05,.4,5000);pop(M(23.45),480,.08);chime(M(25.05),[83,88],.07)
whoosh(E-.15,.10,.5);pop(E+.65,640,.10);chime(E+.7,[84,88,91] if V=='5' else [83,88,92],.05)
e=np.abs(o);k=int(.12*R);e=np.convolve(e,np.ones(k)/k,'same');duck=1-.55*np.clip(e/.05,0,1)
y=o[:N]+fx[:N]+mu[:N]*duck[:N]*.5;f=int(.6*R);y[-f:]*=np.linspace(1,0,f);y=y/np.abs(y).max()*.9
w=wave.open(f'{SP}/som{V}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype(np.int16).tobytes())
print(V,'voz %.4f trilha %.4f'%(np.sqrt((o[:N]**2).mean()),np.sqrt(((mu[:N]*duck[:N]*.5)**2).mean())))
