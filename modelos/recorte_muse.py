# limpa a borda do cabelo nos recortes: python3 recorte_muse.py <pasta a3>
import glob,sys,numpy as np
from PIL import Image,ImageFilter
for f in sorted(glob.glob(sys.argv[1]+'/*.webp')):
    im=Image.open(f).convert('RGBA');h=im.getchannel('A').resize((540,960))
    er=h.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2.2)).resize((1080,1920),3)
    core=h.point(lambda v:255 if v>200 else 0)
    for _ in range(3): core=core.filter(ImageFilter.MinFilter(15))
    band=1-np.array(core.filter(ImageFilter.GaussianBlur(9)).resize((1080,1920),2)).astype(float)/255
    band*=np.clip((760-np.arange(1920))/160,0,1)[:,None]
    A=np.array(im).astype(float);rgb=A[...,:3]
    # nao mexe em pele: vermelho bem acima do azul e claro, longe da borda externa
    lum=rgb.mean(2);k=1-band*(1-np.minimum(1,30/np.maximum(lum,1)))
    g=lum[...,None]*np.array([1.02,.97,1.0]);b=band[...,None]*.7
    o=Image.fromarray(np.clip((rgb*(1-b)+g*b)*k[...,None],0,255).astype('uint8'));o.putalpha(er);o.save(f.replace('.webp','.png'))
