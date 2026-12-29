# python3 som_muse_v56.py <5|6> <pasta> : corta a voz pelo EDL (edl.json na pasta) e soma trilha + efeitos criados em código
# 5 = sussurro: drone de suspense baixinho + relógio, voz com ar e reverb leve; na virada, impacto e trilha aberta (104 bpm, Ré maior)
# 6 = ano organizado: trilha animada de volta ao trabalho (122 bpm, Sol maior, bumbo/palmas/baixo/stabs), efeitos de papel, notificação e clique
import sys,json,subprocess,wave,numpy as np
V,SP=sys.argv[1:3];R=48000;D=json.load(open(SP+'/edl.json'))[V]
raw=subprocess.run(['ffmpeg','-v','error','-i',f'{SP}/m{V}.mp4','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32);N=int(D['dur']*R);o=np.zeros(N+R)
def M(r):
    for (a,b),f in zip(D['seg'],D['off']):
        if a-1e-6<=r<=b+1e-6:return f+r-a
    raise ValueError(r)
for i,((a,b),f) in enumerate(zip(D['seg'],D['off'])):
    x=v[int(a*R):int(b*R)].astype(float).copy()
    fi,fo=.02,.02
    if V=='6' and abs(b-18.15)<1e-6:fo=.15   # emenda do corte 18,15-20,55
    if V=='6' and abs(a-20.55)<1e-6:fi=.10
    n=int(fi*R);x[:n]*=np.linspace(0,1,n);n=int(fo*R);x[-n:]*=np.linspace(1,0,n);j=int(f*R);o[j:j+len(x)]+=x
rng=np.random.default_rng(7 if V=='5' else 11);fx=np.zeros(N+3*R);mu=np.zeros(N+3*R)
T=lambda d:np.arange(int(d*R))/R
def add(buf,t,x,g):
    i=int(t*R)
    if i<0:x=x[-i:];i=0
    L=min(len(x),len(buf)-i);buf[i:i+L]+=x[:L]*g
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);H=np.ones_like(f)
    if hi:H/=np.sqrt(1+(f/hi)**4)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1))**4)
    return np.fft.irfft(X*H,len(x))
hz=lambda n:440*2**((n-69)/12)
def pop(t,f=620,g=.10):x=T(.14);add(fx,t,np.sin(2*np.pi*(f*x+500*x*x))*np.exp(-x*34),g)
def whoosh(t,g=.08,d=.45,hi=2600):x=T(d);add(fx,t,filt(rng.normal(size=len(x)),hi=hi)*np.sin(np.pi*x/d)**2,g)
def chime(t,notes,g=.08,gap=.09):
    for k,n in enumerate(notes):x=T(.9);add(fx,t+k*gap,(np.sin(2*np.pi*hz(n)*x)+.3*np.sin(2*np.pi*hz(n)*3*x))*np.exp(-x*5),g)
caps=D['caps'];c0,c1=D['card']
if V=='5':
    TU=D['turn']
    # voz: parte sussurrada ganha +3 dB, um pouco de ar (agudos) e reverb curto
    wm=np.zeros(len(o));wm[:int(TU*R)]=1;k=int(.08*R);wm=np.convolve(wm,np.ones(k)/k,'same')
    vw=o*wm;air=filt(vw,lo=4500);ir=filt(rng.normal(size=int(.7*R)),hi=5000)*np.exp(-T(.7)/.18);ir/=np.abs(ir).sum()/6
    rev=np.convolve(vw,ir)[:len(o)];o=o*(1-wm)+vw*1.41+air*.55+rev*.22
    # suspense: drone grave com batimento lento + vento filtrado + relógio
    x=T(TU+1.2);env=np.minimum(1,x/1.2)*np.clip((TU+.05-x)/.25,0,1)
    dr=(np.sin(2*np.pi*55*x)+.6*np.sin(2*np.pi*55.4*x)+.35*np.sin(2*np.pi*82.6*x))*(0.75+.25*np.sin(2*np.pi*.35*x))
    wind=filt(rng.normal(size=len(x)),lo=200,hi=900)*(.5+.5*np.sin(2*np.pi*.21*x+1))
    add(mu,0,(dr*.05+wind*.03)*env,1)
    for i in range(int(TU/0.6)):  # tique-taque a 100 bpm, bem baixo
        y=T(.03);add(mu,.15+i*.6,filt(rng.normal(size=len(y)),lo=1800)*np.exp(-y*160),.05 if i%2 else .035)
    add(fx,M(3.94)-.1,np.sin(2*np.pi*(700*T(.1)))*np.exp(-T(.1)*40),.05)        # aparece "digitando"
    for i in range(8):y=T(.025);add(fx,M(3.94)+.15+i*.33+rng.uniform(0,.08),rng.normal(size=len(y))*np.exp(-y*200),.03)  # teclas
    chime(M(8.28)-.03,[83,88],.07,.07)                                            # mensagem chegou
    # virada: impacto leve + brilho subindo
    y=T(1.4);add(fx,TU-.02,np.sin(2*np.pi*(48*y+18*np.exp(-y*6)))*np.exp(-y*3.2),.32)
    y=T(.35);add(fx,TU-.02,filt(rng.normal(size=len(y)),lo=1500)*np.exp(-y*14),.10)
    for k2 in range(18):u=k2/18;y=T(.16);add(fx,TU+u*.5,np.sin(2*np.pi*(1200+2600*u)*y)*np.exp(-y*28),.035)
    whoosh(M(10.60)-.08,.06);pop(M(10.60),760,.08)                                # resposta
    chime(M(13.58)-.03,[81,85,88],.07)                                            # horário marcado
    pop(c0-.05,560,.08);pop(c1-.05,520,.10);chime(c1,[86,90],.05)
    # trilha aberta: 104 bpm, Ré maior, pluck em colcheias + pad + bumbo suave
    bt=60/104;t0=TU-.02;ch=[[62,66,69,74],[59,62,66,71],[55,59,62,67],[57,61,64,69]]
    nb=int((D['dur']-t0)/bt)+2
    for b in range(nb):
        t=t0+b*bt;c=ch[(b//4)%4]
        y=T(.25);add(mu,t,np.sin(2*np.pi*(52*y+40*np.exp(-y*30)))*np.exp(-y*14),.16)   # bumbo
        if b%4==0:
            y=T(4*bt+.5);env=np.minimum(1,y/.3)*np.minimum(1,(4*bt+.5-y)/.5)
            add(mu,t,sum(np.sin(2*np.pi*hz(n)*y+i)+.3*np.sin(2*np.pi*hz(n)*2.003*y) for i,n in enumerate(c))*env,.035)
            y=T(4*bt);add(mu,t,np.sin(2*np.pi*hz(c[0]-24)*y)*np.minimum(1,y/.05)*np.exp(-y*.6),.10)
        for h in range(2):
            n=c[(b*2+h)%4]+12;y=T(.4);add(mu,t+h*bt/2,(np.sin(2*np.pi*hz(n)*y)+.25*np.sin(2*np.pi*hz(n)*4*y))*np.exp(-y*11),.05)
else:
    # trilha: 122 bpm, Sol maior (G D Em C), bumbo, palmas no 2 e 4, chimbal no contratempo, baixo e stabs
    bt=60/122;ch=[[55,59,62,67],[50,54,57,62],[52,55,59,64],[48,52,55,60]]
    for b in range(int(D['dur']/bt)+2):
        t=b*bt;c=ch[(b//4)%4]
        y=T(.3);add(mu,t,np.sin(2*np.pi*(50*y+60*np.exp(-y*35)))*np.exp(-y*11),.22)
        if b%2==1:y=T(.18);cl_=filt(rng.normal(size=len(y)),lo=900,hi=3500)*(np.exp(-y*30)+.5*np.exp(-np.maximum(y-.012,0)*30)*(y>.012));add(mu,t,cl_,.09)
        y=T(.06);add(mu,t+bt/2,filt(rng.normal(size=len(y)),lo=7000)*np.exp(-y*70),.05)
        y=T(bt*.9);bn=c[0]-24+(12 if b%4==3 else 0);add(mu,t+bt/2,np.tanh(2*np.sin(2*np.pi*hz(bn)*y))*np.exp(-y*3)*np.minimum(1,y/.01),.07)
        if b%2==0:
            y=T(.32);st=sum(np.sign(np.sin(2*np.pi*hz(n+12)*y))*.25+np.sin(2*np.pi*hz(n+12)*y) for n in c);add(mu,t+bt*.5,filt(st,hi=3000)*np.exp(-y*9),.022)
    # efeitos
    def paper(t,g=.10):
        for d0 in(0,.06):y=T(.09);add(fx,t+d0,filt(rng.normal(size=len(y)),lo=2500)*np.exp(-y*45),g)
    def blip(t,f,g=.06):y=T(.12);add(fx,t,np.sin(2*np.pi*f*y)*np.exp(-y*30)+.5*np.sin(2*np.pi*f*1.5*y)*np.exp(-np.maximum(y-.05,0)*30)*(y>.05),g)
    def tock(t,f=950,g=.07):y=T(.08);add(fx,t,np.sin(2*np.pi*f*y)*np.exp(-y*60),g)
    paper(M(0.40)-.15);paper(M(5.40)-.25,.07)
    for i in range(6):blip(M(6.68)-.05+i*.16,1320+110*i)
    for c in D['off'][1:]:whoosh(c-.12,.03,.4,6000)   # ar suave junto do brilho nas bordas
    whoosh(M(10.58)-.2,.06);pop(M(10.58)-.05,640,.07)
    for r,f in((11.79,900),(12.50,1010),(13.08,1130)):tock(M(r)-.05,f)
    chime(M(14.04),[79,83,86],.06)
    tock(M(15.80)-.05,820,.08);tock(M(16.60)-.05,1040,.08)
    paper(M(20.70)-.1);chime(M(21.55),[83,86,91],.06)
    pop(c0-.05,560,.08);pop(c1-.05,520,.10);chime(c1,[86,91],.05)
    y=T(1.0);add(fx,c0-1.0,filt(rng.normal(size=len(y)),lo=1500)*(y/1.0)**2,.04)   # subida antes do cartão
# mix: a trilha abaixa sozinha com a voz
e=np.abs(o);k=int(.12*R);e=np.convolve(e,np.ones(k)/k,'same');duck=1-.55*np.clip(e/.05,0,1)
y=o[:N]+fx[:N]+mu[:N]*duck[:N]*(.55 if V=='5' else .5);f=int(.7*R);y[-f:]*=np.linspace(1,0,f);y=y/np.abs(y).max()*.9
w=wave.open(f'{SP}/som{V}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((y*32767).astype(np.int16).tobytes())
print(V,D['dur'],'voz rms %.4f trilha rms %.4f'%(np.sqrt((o[:N]**2).mean()),np.sqrt(((mu[:N]*duck[:N]*.5)**2).mean())))
