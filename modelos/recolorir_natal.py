import numpy as np
from PIL import Image, ImageFilter
from matplotlib.colors import rgb_to_hsv,hsv_to_rgb
im=Image.open('cena_natal_porta.jpg').convert('RGB').resize((1620,2026),3)
a=np.asarray(im)/255.; h=rgb_to_hsv(a); H,S,V=h[...,0]*360,h[...,1],h[...,2]
ss=lambda x,l,u:np.clip((x-l)/(u-l),0,1)**2*(3-2*np.clip((x-l)/(u-l),0,1))
Hc=np.where(H<180,H+360,H)            # vinho ~ 290..375
m=ss(Hc,250,280)*(1-ss(Hc,362,378))*(1-ss(S,.66,.80))
from PIL import ImageDraw
k=1.5
d=Image.new('L',im.size,0)
ImageDraw.Draw(d).polygon([(x*k,y*k) for x,y in [(836,694),(905,722),(935,734),(975,780),(1080,812),(1080,960),(940,832),(900,816),(872,818),(846,790),(846,760),(884,748),(872,728),(836,712)]],fill=255)
d=np.asarray(d)/255.
m=m*(1-d*ss(V,.30,.42))*(1-ss(V,.72,.85))
m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)))/255.
new=np.stack([np.full_like(H,263/360),np.clip(S*1.15+.30,0,.84),np.clip(V*1.22,0,1)],-1)
o=a*(1-m[...,None])+hsv_to_rgb(new)*m[...,None]
Image.fromarray((o.clip(0,1)*255).astype('uint8')).save('cena_natal_ch.jpg',quality=93)
