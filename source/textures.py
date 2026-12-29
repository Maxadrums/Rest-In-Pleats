# Makes the texture set in textures/ from the kit's town textures, two CC0 Poly Haven textures and a generated plaster.
import numpy as np,sys
from PIL import Image
K,X=sys.argv[1],sys.argv[2]  # kit textures folder, folder with rock_face / rough_wood jpgs
o='textures/';lin=lambda a:np.asarray(a,float)/255
def neutral(src,dst,keep,mean):
    a=lin(Image.open(src).convert('RGB'));g=a.mean(2,keepdims=True);b=g*(1-keep)+a*(g.mean()/a.mean((0,1)))*keep;b=b*(mean/b.mean());b=mean+(b-mean)*1.05
    Image.fromarray((np.clip(b,0,1)*255).astype('uint8')).save(o+dst,quality=88)
neutral(X+'/x_TD_rock_face_e3964b.jpg','stone_C.jpg',.45,.66)
neutral(X+'/x_TD_rough_wood_f5f9c5.jpg','wood_C.jpg',.7,.60)
Image.open(X+'/x_TD_rock_faceN_75d644.jpg').save(o+'stone_N.jpg',quality=88)
Image.open(X+'/x_TD_rough_woodN_62594f.jpg').save(o+'wood_N.jpg',quality=88)
neutral(K+'/T_slate_C.jpg','slate_C.jpg',.5,.60);neutral(K+'/T_iron_C.jpg','iron_C.jpg',.8,.42);neutral(K+'/T_moss_C.jpg','moss_C.jpg',1,.42)
for n in('slate','iron','moss'):
    Image.open(f'{K}/T_{n}_N.jpg').save(o+n+'_N.jpg',quality=88);Image.open(f'{K}/T_{n}_R.jpg').save(o+n+'_R.jpg',quality=85)
# plaster: tileable noise with trowel strokes and pores
r=np.random.default_rng(5);n=1024;f=np.fft.fftfreq(n)*n;fx,fy=np.meshgrid(f,f)
def ns(p,ax=1,ay=1,lo=0,hi=1e9):
    k=np.hypot(fx*ax,fy*ay);k[0,0]=1;s=k**-p*(k>=lo)*(k<=hi);s[0,0]=0;a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*s).real;return(a-a.mean())/a.std()
h=ns(1.6)*.5+ns(1.1,1,3,8)*.35+ns(.4,1,1,60,300)*.22;st=ns(1.7,1,1,2);blot=np.clip(st-1.1,0,1)
c=np.stack([.80+h*.022-blot*.16+ns(1.5)*.018+d for d in(.01,0,-.02)],2);Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(o+'plaster_C.jpg',quality=88)
H=h*1.6-blot*3;gx=(np.roll(H,-1,1)-np.roll(H,1,1));gy=-(np.roll(H,-1,0)-np.roll(H,1,0));N=np.stack([-gx,-gy,np.full_like(gx,2.2)],2);N/=np.linalg.norm(N,axis=2,keepdims=True);Image.fromarray(((N*.5+.5)*255).astype('uint8')).save(o+'plaster_N.jpg',quality=88)
