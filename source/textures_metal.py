# old metal: neutral grey tile with tarnish clouds, pits, scratches and drip marks; the paint colour of the prop shines through
import numpy as np
from PIL import Image
r=np.random.default_rng(9);n=512;f=np.fft.fftfreq(n)*n;fx,fy=np.meshgrid(f,f)
def ns(p,ax=1,ay=1,lo=0,hi=1e9):
    k=np.hypot(fx*ax,fy*ay);k[0,0]=1;s=k**-p*(k>=lo)*(k<=hi);s[0,0]=0;a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*s).real;return(a-a.mean())/a.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
cl=ss(-.2,1.3,ns(1.7,lo=2));pit=ss(1.6,2.6,ns(.4,lo=18,hi=90));sc=ss(1.9,3.0,ns(.5,14,1,lo=10))+ss(2.0,3.0,ns(.5,1,12,lo=12));drip=ss(.6,1.8,ns(1.4,1,7,lo=3))
v=.93-.40*cl-.35*pit-.16*drip+.13*np.clip(sc,0,1)+ns(.9,lo=8)*.03
g=np.clip(cl*.9+pit*.5,0,1);c=np.stack([v*(1-.10*g),v*(1-.01*g),v*(1+.03*g)],2)
Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save('textures/metal_C.jpg',quality=88);print(v.mean())
