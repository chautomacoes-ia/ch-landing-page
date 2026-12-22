# python3 som_muse.py <3|4> <pasta> : corta a voz pelo EDL e soma trilha leve e efeitos
import sys,json,subprocess,wave,numpy as np
V,SP=sys.argv[1:3];R=48000;D=json.load(open(SP+'/edl.json'))[V]
raw=subprocess.run(['ffmpeg','-v','error','-i',f'{SP}/m{V}.mp4','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32);N=int(D['dur']*R);o=np.zeros(N+R)
for (a,b),f in zip(D['seg'],D['off']):
    x=v[int(a*R):int(b*R)].copy();n=int(.02*R);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);i=int(f*R);o[i:i+len(x)]+=x
rng=np.random.default_rng(5);fx=np.zeros(N+3*R)
def add(t,x,g):i=int(t*R);fx[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*R))/R
def lp(x,c):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/c)**4),len(x))
def pop(t,f=620,g=.10):x=T(.14);add(t,np.sin(2*np.pi*(f*x+500*x*x))*np.exp(-x*34),g)
def whoosh(t,g=.09,d=.5):x=T(d);n=lp(rng.normal(size=len(x)),2600);add(t,n*np.sin(np.pi*x/d)**2,g)
def shimmer(t,d,up,g=.05):
    for k in range(26):
        u=k/26;x=T(.16);f=1100+2400*(u if up else 1-u)+rng.uniform(-150,150);add(t+u*d,np.sin(2*np.pi*f*x)*np.exp(-x*30),g)
def tick(t,g=.06):x=T(.05);add(t,rng.normal(size=len(x))*np.exp(-x*120),g)
if V=='4':
    shimmer(1.72,.6,False);x=T(1.2);add(1.75,np.sin(2*np.pi*(70*x-14*x*x))*np.exp(-x*2.4),.16);shimmer(3.1,.75,True);pop(5.75);tick(6.05);pop(7.0);tick(7.3);pop(D['caps'][-1][0][0][1]-.05,520)
else:
    for t in(.04,2.1,4.22):whoosh(max(0,t-.04))
    for i,t in enumerate((6.6,6.95,7.3)):pop(t,560+90*i)
    whoosh(8.2,.05);pop(14.5);pop(15.5,760);pop(D['caps'][-1][0][0][1]-.05,520)
# trilha: acordes suaves
m=np.zeros(N+3*R);ch=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,69]] if V=='4' else [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]]
B=2.4
for i in range(int(D['dur']/B)+2):
    c=ch[i%4];x=T(B+.8);env=np.minimum(1,x/.5)*np.minimum(1,(B+.8-x)/.8)
    s=sum(np.sin(2*np.pi*440*2**((n-69)/12)*x+k)+.35*np.sin(2*np.pi*440*2**((n-69)/12)*2.003*x) for k,n in enumerate(c))
    a=int(i*B*R);
    if a+len(x)<len(m):m[a:a+len(x)]+=s*env*.05
    for j in range(8):
        n=c[(j*3)%4]+12;y=T(.5);q=int((i*B+j*B/8)*R)
        if q+len(y)<len(m):m[q:q+len(y)]+=np.sin(2*np.pi*440*2**((n-69)/12)*y)*np.exp(-y*9)*.05
m=lp(m,2200);e=np.abs(o);k=int(.12*R);e=np.convolve(e,np.ones(k)/k,'same');duck=1-.5*np.clip(e/.05,0,1)
y=o[:N]+fx[:N]+m[:N]*duck[:N]*.42;f=int(.6*R);y[-f:]*=np.linspace(1,0,f);y=y/np.abs(y).max()*.9
w=wave.open(f'{SP}/som{V}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype(np.int16).tobytes())
print(V,D['dur'],'voz rms',np.sqrt((o[:N]**2).mean()),'trilha rms',np.sqrt(((m[:N]*duck[:N]*.42)**2).mean()))
