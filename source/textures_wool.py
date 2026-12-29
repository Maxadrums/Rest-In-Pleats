# worn wool: twill weave, slubs and faded clouds, neutral grey so the vertex colour decides. 768 px, tile 60 cm
import numpy as np
from PIL import Image
r=np.random.default_rng(4);n=768;f=np.fft.fftfreq(n)*n;fx,fy=np.meshgrid(f,f)
def ns(p,ax=1,ay=1,lo=0,hi=1e9):
    k=np.hypot(fx*ax,fy*ay);k[0,0]=1;s=k**-p*(k>=lo)*(k<=hi);s[0,0]=0;a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*s).real;return(a-a.mean())/a.std()
y,x=np.mgrid[0:n,0:n]/n;N=64;w=ns(1.2,hi=20)*.25
tw=np.sin(2*np.pi*(N*x+N*y+w));th=np.sin(2*np.pi*(N*2*x))*.35
h=np.clip(tw*.7+th,-1,1)*.5+ns(.5,1,8,20)*.18+ns(.5,8,1,20)*.18+ns(1.6,lo=2,hi=30)*.5
c=.80+.055*np.clip(tw,-1,1)+.05*ns(1.7,lo=2)+.02*ns(.3,lo=60)+.03*ns(.6,1,10,10)
C=np.stack([c*1.0,c*1.0,c*1.02],2);Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).save('textures/wool_C.jpg',quality=86)
gx=np.roll(h,-1,1)-np.roll(h,1,1);gy=-(np.roll(h,-1,0)-np.roll(h,1,0));M=np.stack([-gx,-gy,np.full_like(gx,1.5)],2);M/=np.linalg.norm(M,axis=2,keepdims=True);Image.fromarray(((M*.5+.5)*255).astype('uint8')).save('textures/wool_N.jpg',quality=86)
