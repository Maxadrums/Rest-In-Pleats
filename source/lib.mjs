// Small geometry toolkit. Everything is in metres, Y up, the street is +X, +Z is to the right when you look out of the door.
import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
let s0=1337;export const seed=n=>{s0=n>>>0||1};
export const rnd=(a=1,b)=>{s0=(s0+0x6D2B79F5)>>>0;let t=s0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);const r=((t^(t>>>14))>>>0)/4294967296;return b===undefined?r*a:a+(b-a)*r};
export const pick=a=>a[Math.floor(rnd(a.length))];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
export const noise=(x,y=0,z=0)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);let r=0;for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2;r+=h3(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w)}return r*2-1};
export const fbm=(x,y,z=0)=>noise(x,y,z)*.6+noise(x*2.1+7,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3+3,z*4.3)*.14;
export const col=(h,k=1)=>{const c=new T.Color(h);return[c.r*k,c.g*k,c.b*k]}; // sRGB hex -> linear
export const vary=(c,a=.12)=>{const k=1+rnd(-a,a);return[c[0]*k*(1+rnd(-a,a)*.35),c[1]*k,c[2]*k*(1+rnd(-a,a)*.35)]};
export const lerpc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];

class Mesh{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[]}}
export const parts={};let cur;
export const part=(name,origin=[0,0,0],kind='fixed')=>{cur=parts[name]??={name,origin,kind,mats:{}};return cur};
export const xf=()=>M;let M=new T.Matrix4(),NM=new T.Matrix3(),stack=[];
const upd=()=>NM.getNormalMatrix(M);
/** at(position,[rx,ry,rz] in degrees,fn): runs fn in a moved and turned frame */
export const at=(p,r,fn)=>{stack.push(M.clone());const d=Math.PI/180;M.multiply(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(r[0]*d,r[1]*d,r[2]*d,'YXZ')),V(1,1,1)));upd();try{fn()}finally{M=stack.pop();upd()}};
export const withM=(m,fn)=>{stack.push(M.clone());M.multiply(m);upd();try{fn()}finally{M=stack.pop();upd()}};
let warp=null;export const setWarp=f=>{warp=f};
export const TILE={stone:1.3,wood:1.0,plaster:1.8,slate:.9,moss:.7,wool:.6,metal:.6};export const ALIAS={matte:'cloth',iron:'metal',wet:'satin',tile:'satin'}; // metres per texture repeat, never changed
const _v=V(),_n=V();
/** Raw emit. P,N flat arrays, uv in metres, C one colour or one per vertex */
let nc=0;/** things drawn inside fn cast no shadow in the light bake (thin things on a coarse wall only make smudges) */
export const noCast=fn=>{nc++;fn();nc--};
export const emit=(mat,P,N,uv,C,I)=>{mat=ALIAS[mat]||mat;const m=cur.mats[mat]??=new Mesh();if(nc)(m.nc??=[]).push([m.i.length,m.i.length+I.length]);const b=m.p.length/3,k=TILE[mat]?1/TILE[mat]:1,o=cur.origin,per=C.length>4,flip=M.determinant()<0;
 for(let i=0;i<P.length;i+=3){_v.set(P[i],P[i+1],P[i+2]).applyMatrix4(M);if(warp)warp(_v);m.p.push(_v.x-o[0],_v.y-o[1],_v.z-o[2]);_n.set(N[i],N[i+1],N[i+2]).applyMatrix3(NM).normalize();m.n.push(_n.x,_n.y,_n.z);const j=i/3;m.t.push(uv[j*2]*k,uv[j*2+1]*k);if(per)m.c.push(C[i],C[i+1],C[i+2]);else m.c.push(C[0],C[1],C[2])}
 for(let i=0;i<I.length;i+=3)flip?m.i.push(b+I[i],b+I[i+2],b+I[i+1]):m.i.push(b+I[i],b+I[i+1],b+I[i+2])};
export const uvo=()=>[Math.floor(rnd(64))*.173,Math.floor(rnd(64))*.219];
/** three.js geometry -> emit. Textured materials get a projection in metres */
export const geo=(mat,g,c,{uv='box',flat=false,rough=0,freq=6,shade}={})=>{if(flat&&g.index)g=g.toNonIndexed();if(rough){const p=g.attributes.position,q=rnd(100);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x+noise(x*freq+q,y*freq,z*freq)*rough,y+noise(x*freq,y*freq+q,z*freq+9)*rough,z+noise(x*freq,y*freq+5,z*freq+q)*rough)}smooth(g)}if(flat)g.computeVertexNormals();
 const p=g.attributes.position.array,n=g.attributes.normal.array,u=[],[a,b]=uvo();
 if(uv=='own'){const t=g.attributes.uv.array;for(const x of t)u.push(x)}else for(let i=0;i<p.length;i+=3){const X=Math.abs(n[i]),Y=Math.abs(n[i+1]),Z=Math.abs(n[i+2]);if(X>=Y&&X>=Z)u.push(p[i+2]+a,p[i+1]+b);else if(Y>=Z)u.push(p[i]+a,p[i+2]+b);else u.push(p[i]+a,p[i+1]+b)}
 let C=c;if(shade){C=[];for(let i=0;i<p.length;i+=3){const k=shade(p[i],p[i+1],p[i+2]);if(Array.isArray(k))C.push(...k);else C.push(c[0]*k,c[1]*k,c[2]*k)}if(C.length<=4)C=c}
 const I=g.index?g.index.array:[...Array(p.length/3).keys()];emit(mat,p,n,u,C,I)};
export const smooth=g=>{const p=g.attributes.position,k={},I=g.index?.array,key=i=>Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4),A=V(),B=V(),C=V(),nT=I?I.length:p.count;for(let i=0;i<nT;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;A.fromBufferAttribute(p,a);B.fromBufferAttribute(p,b).sub(A);C.fromBufferAttribute(p,c).sub(A);B.cross(C);for(const q of[a,b,c]){const s=k[key(q)]??=V();s.add(B)}}const n=g.attributes.normal;for(let i=0;i<p.count;i++){const s=k[key(i)].clone().normalize();n.setXYZ(i,s.x,s.y,s.z)}};
/** Rounded, chippable box centred on the origin. seg = extra cuts per axis, skip = faces to leave out (e.g. '-x') */
export const box=(mat,w,h,d,c,{bev=.012,seg=[1,1,1],rough=0,freq=5,skip='',grain=null,shade}={})=>{const H=[w/2,h/2,d/2];bev=Math.min(bev,H[0]*.9,H[1]*.9,H[2]*.9);
 const lines=(H,s)=>{const a=[-H];if(bev>0)a.push(-H+bev);const q=H-bev;for(let i=1;i<s;i++)a.push(-q+2*q*i/s);if(bev>0)a.push(H-bev);a.push(H);return a};const L=[0,1,2].map(i=>lines(H[i],seg[i])),P=[],N=[],U=[],I=[],[ua,ub]=uvo(),q=rnd(100),gx=grain??(w>h&&w>d?0:h>d?1:2);
 for(let ax=0;ax<3;ax++)for(const s of[-1,1]){if(skip.includes((s<0?'-':'+')+'xyz'[ax]))continue;const a=(ax+1)%3,b=(ax+2)%3,A=L[a],B=L[b],o=P.length/3;for(const y of B)for(const x of A){const v=[0,0,0];v[ax]=s*H[ax];v[a]=x;v[b]=y;const n=[0,0,0],r=[0,0,0];let l=0;for(let i=0;i<3;i++){const t=clamp(v[i],-(H[i]-bev),H[i]-bev);r[i]=t;n[i]=v[i]-t;l+=n[i]*n[i]}l=Math.sqrt(l)||1;if(bev==0){n[0]=n[1]=n[2]=0;n[ax]=s;l=1}for(let i=0;i<3;i++){n[i]/=l;r[i]+=n[i]*bev}
   if(rough){const e=noise(r[0]*freq+q,r[1]*freq,r[2]*freq)*rough+noise(r[0]*freq*2.7,r[1]*freq*2.7+q,r[2]*freq*2.7)*rough*.4;for(let i=0;i<3;i++)r[i]+=n[i]*e}
   P.push(...r);N.push(...n);const along=gx==a?x:gx==b?y:0,ac=gx==a?y:gx==b?x:null;U.push(...(ac===null?[x+ua,y+ub]:[ac+ua+ax*.37,along+ub]))}
  const nA=A.length;for(let j=0;j<B.length-1;j++)for(let i=0;i<nA-1;i++){const e=o+j*nA+i;s>0?I.push(e,e+1,e+nA+1,e,e+nA+1,e+nA):I.push(e,e+nA+1,e+1,e,e+nA,e+nA+1)}}
 if(rough){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);smooth(g);const n=g.attributes.normal.array;for(let i=0;i<N.length;i++)N[i]=n[i]}
 let C=c;if(shade){C=[];for(let i=0;i<P.length;i+=3){const k=shade(P[i],P[i+1],P[i+2]);C.push(c[0]*k,c[1]*k,c[2]*k)}}emit(mat,P,N,U,C,I)};
/** Box given by its corners */
/** no two boxes end in exactly the same plane: every face grows by its own 0 to 2.4 mm, so overlapping parts cannot flicker */
let jn=0;const jit=()=>{jn=(jn*5+3)%64;return(jn>>2)%4*.0008};
export const bx=(mat,x0,x1,y0,y1,z0,z1,c,o)=>{if(x1-x0>.03&&y1-y0>.02&&z1-z0>.02&&Math.max(x1-x0,y1-y0,z1-z0)>.12){x0-=jit();x1+=jit();y0-=jit();y1+=Math.min(.0032,jit());z0-=jit();z1+=jit()}return at([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[0,0,0],()=>box(mat,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0),c,o));}
/** Hewn timber from a to b with a w x h section. Grain runs along it, it wobbles a little and the ends are cut */
export const beam=(a,b,w,h,c,{mat='wood',wob=.008,seg=.4,ch=.18,roll=0,up=V(0,1,0),taper=1}={})=>{w+=jit()*1.3;h+=jit()*1.3;a=V(...a);b=V(...b);const D=b.clone().sub(a),L=D.length();D.divideScalar(L);let Uu=Math.abs(D.dot(up))>.95?V(1,0,0):up.clone();const S=V().crossVectors(D,Uu).normalize();Uu=V().crossVectors(S,D);if(roll){S.applyAxisAngle(D,roll);Uu.applyAxisAngle(D,roll)}
 const k=Math.min(w,h)*ch,W=w/2,H=h/2,sec=[[-W+k,-H],[W-k,-H],[W,-H+k],[W,H-k],[W-k,H],[-W+k,H],[-W,H-k],[-W,-H+k]],n=Math.max(1,Math.round(L/seg)),q=rnd(100),P=[],N=[],U=[],I=[],[ua,ub]=uvo();
 for(let e=0;e<8;e++){const A=sec[e],B=sec[(e+1)%8],nx=B[1]-A[1],ny=-(B[0]-A[0]),l=Math.hypot(nx,ny),o=P.length/3,el=e*.13;for(let i=0;i<=n;i++){const t=i/n*L,s=mix(1,taper,i/n);for(const [j,X] of [A,B].entries()){const ds=noise(t*1.7+q,e*0+3)*wob,du=noise(t*1.7,q+8)*wob,dd=noise(t*4+q,X[0]*9,X[1]*9)*wob*.8;const p=a.clone().addScaledVector(D,t).addScaledVector(S,X[0]*s*(1+dd/W)+ds).addScaledVector(Uu,X[1]*s*(1+dd/H)+du);P.push(p.x,p.y,p.z);const N1=V().addScaledVector(S,nx/l).addScaledVector(Uu,ny/l);N.push(N1.x,N1.y,N1.z);U.push(ua+el+j*l,ub+t)}}
  for(let i=0;i<n;i++){const r=o+i*2;I.push(r,r+2,r+1,r+1,r+2,r+3)}}
 for(const E of[0,1]){const o=P.length/3,t=E?L:0,s=E?taper:1;for(const X of sec){const ds=noise(t*1.7+q,3)*wob,du=noise(t*1.7,q+8)*wob,p=a.clone().addScaledVector(D,t).addScaledVector(S,X[0]*s+ds).addScaledVector(Uu,X[1]*s+du);P.push(p.x,p.y,p.z);N.push(D.x*(E?1:-1),D.y*(E?1:-1),D.z*(E?1:-1));U.push(ua+X[0],ub+X[1])}for(let i=1;i<7;i++)E?I.push(o,o+i,o+i+1):I.push(o,o+i+1,o+i)}
 // make sure the sides face out
 const A=V(P[0],P[1],P[2]),B=V(P[I[1]*3],P[I[1]*3+1],P[I[1]*3+2]),C=V(P[I[2]*3],P[I[2]*3+1],P[I[2]*3+2]);if(B.sub(A).cross(C.sub(A)).dot(V(N[0],N[1],N[2]))<0){for(let i=0;i<n*48;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
 {const i0=n*48;for(let i=i0;i<I.length;i+=3){const a=V(P[I[i]*3],P[I[i]*3+1],P[I[i]*3+2]),b=V(P[I[i+1]*3],P[I[i+1]*3+1],P[I[i+1]*3+2]),c=V(P[I[i+2]*3],P[I[i+2]*3+1],P[I[i+2]*3+2]);if(b.sub(a).cross(c.sub(a)).dot(V(N[I[i]*3],N[I[i]*3+1],N[I[i]*3+2]))<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}}
 emit(mat,P,N,U,c,I)};
/** Round tube along points. r is a number or t=>radius */
export const tube=(mat,pts,r,c,{sides=8,closed=false,caps=true,curve=false,seg,shade}={})=>{let Q=pts.map(p=>p.isVector3?p.clone():V(...p));if(curve)Q=new T.CatmullRomCurve3(Q,closed,'centripetal').getPoints(seg??Q.length*6);const n=Q.length,P=[],N=[],U=[],I=[],C=[],f=typeof r=='function'?r:()=>r,tg=i=>closed?Q[(i+1)%n].clone().sub(Q[(i-1+n)%n]).normalize():Q[Math.min(n-1,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize();
 let t0=tg(0),s=V().crossVectors(t0,Math.abs(t0.y)<.9?V(0,1,0):V(1,0,0)).normalize(),L=0;const m=closed?n:n-1;for(let i=0;i<=m;i++){const j=i%n,t=tg(j);s.sub(t.clone().multiplyScalar(s.dot(t))).normalize();const b=V().crossVectors(t,s);if(i)L+=Q[j].distanceTo(Q[(i-1)%n]);const R=f(i/m),cc=shade?shade(i/m):c;for(let k=0;k<=sides;k++){const a=k/sides*6.28318,x=Math.cos(a),y=Math.sin(a),nx=s.x*x+b.x*y,ny=s.y*x+b.y*y,nz=s.z*x+b.z*y;P.push(Q[j].x+nx*R,Q[j].y+ny*R,Q[j].z+nz*R);N.push(nx,ny,nz);U.push(k/sides*6.28*R,L);C.push(...cc)}}
 const w=sides+1;for(let i=0;i<m;i++)for(let k=0;k<sides;k++){const e=i*w+k;I.push(e,e+1,e+w,e+1,e+w+1,e+w)}
 if(!closed&&caps)for(const E of[0,1]){const i=E?m:0,o=P.length/3,t=tg(i).multiplyScalar(E?1:-1),R=f(E);if(R<.0015)continue;P.push(Q[i].x+t.x*R*.35,Q[i].y+t.y*R*.35,Q[i].z+t.z*R*.35);N.push(t.x,t.y,t.z);U.push(0,0);C.push(...c);for(let k=0;k<=sides;k++){const e=(i*w+k)*3;P.push(P[e],P[e+1],P[e+2]);N.push((N[e]+t.x)*.7,(N[e+1]+t.y)*.7,(N[e+2]+t.z)*.7);U.push(k*.01,.01);C.push(...c)}for(let k=0;k<sides;k++)E?I.push(o,o+1+k,o+2+k):I.push(o,o+2+k,o+1+k)}
 emit(mat,P,N,U,C,I)};
export const cyl=(mat,r0,r1,h,c,{seg=16,flat=false,...o}={})=>geo(mat,new T.CylinderGeometry(r1,r0,h,seg,1).translate(0,h/2,0),c,{flat,...o});
export const ball=(mat,r,c,{s=[1,1,1],seg=[16,12],...o}={})=>geo(mat,new T.SphereGeometry(r,...seg).scale(...s),c,o);
export const ring=(mat,R,r,c,{seg=24,sides=8,arc=Math.PI*2}={})=>geo(mat,new T.TorusGeometry(R,r,sides,seg,arc),c);
/** Turned shape: profile [[radius,y],...] from bottom to top. Sharp corners come from repeated points */
export const lathe=(mat,pr,c,{seg=20,shade,rough,sharp=true}={})=>{const pts=[];pr.forEach((p,i)=>{pts.push(new T.Vector2(Math.max(p[0],0),p[1]))});const P=[],N=[],U=[],I=[],C=[];let L=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);if(l<1e-6)continue;const o=P.length/3;const nf=(j)=>{const p=pts[j],q=pts[j+1];if(!q||!p)return null;const e=Math.hypot(q.x-p.x,q.y-p.y);return e<1e-6?null:[(q.y-p.y)/e,-(q.x-p.x)/e]};const n0=nf(i),np=nf(i-1),nn=nf(i+1),j=(x,y)=>{if(!y||x[0]*y[0]+x[1]*y[1]<.55)return x;const q=[x[0]+y[0],x[1]+y[1]],e=Math.hypot(...q);return[q[0]/e,q[1]/e]},A=j(n0,np),B=j(n0,nn);for(let k=0;k<=seg;k++){const t=k/seg*6.283185,s=Math.sin(t),z=Math.cos(t);for(const[p,n,v]of[[a,A,L],[b,B,L+l]]){P.push(p.x*s,p.y,p.x*z);N.push(n[0]*s,n[1],n[0]*z);U.push(t*Math.max(a.x,b.x),v);const h=shade?shade(p.x*s,p.y,p.x*z):1;Array.isArray(h)?C.push(...h):C.push(c[0]*h,c[1]*h,c[2]*h)}}L+=l;for(let k=0;k<seg;k++){const e=o+k*2;I.push(e,e+2,e+1,e+1,e+2,e+3)}}emit(mat,P,N,U,C,I)};
/** Surface f(u,v)->[x,y,z] on an nu x nv grid, normals computed, optional colour fn */
export const surf=(mat,nu,nv,f,c,{shade,two=false,uv,flip=false}={})=>{const P=[],I=[],U=[],C=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);P.push(p[0],p[1],p[2]);U.push(...(uv?uv(i/nu,j/nv):[p[0]+p[2],p[1]+p[2]*.5]));const k=shade?shade(i/nu,j/nv,p):1;Array.isArray(k)?C.push(...k):C.push(c[0]*k,c[1]*k,c[2]*k)}const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const e=j*w+i;flip?I.push(e,e+w,e+1,e+1,e+w,e+w+1):I.push(e,e+1,e+w,e+1,e+w+1,e+w)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(P.length),3));g.setIndex(I);smooth(g);const n=[...g.attributes.normal.array];emit(mat,P,n,U,C,I);
 if(two){const J=[];for(let i=0;i<I.length;i+=3)J.push(I[i],I[i+2],I[i+1]);emit(mat,P.map((x,i)=>x-n[i]*.003),n.map(x=>-x),U,C,J)}};
/** Flat polygon with holes, pushed out by depth, optional soft edge. shape = three Shape in the xy plane */
export const plate=(mat,shape,depth,c,{bev=0,curve=6,o={}}={})=>geo(mat,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:curve}),c,{flat:true,...o});
export const poly=pts=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return s};
/** Clip a convex polygon [[a,b],...] to f(a,b)>=0 where f is linear */
export const clip=(pl,f)=>{const o=[];for(let i=0;i<pl.length;i++){const A=pl[i],B=pl[(i+1)%pl.length],a=f(A),b=f(B);if(a>=0)o.push(A);if(a>=0!=b>=0){const t=a/(a-b);o.push([mix(A[0],B[0],t),mix(A[1],B[1],t)])}}return o.length>2?o:[]};
export const cutOut=(pl,hp)=>{const r=[];let c=pl;for(const f of hp){const o=clip(c,p=>-f(p));if(o.length)r.push(o);c=clip(c,f);if(!c.length)break}return r};
export {T};

/** log how many triangles a list of steps costs: TRI=1 node build.mjs --fast */
export const count=()=>{let n=0;for(const k in parts)for(const m in parts[k].mats)n+=parts[k].mats[m].i.length/3;return n};
export const steps=(o)=>{for(const k in o){const a=count();o[k]();if(process.env.TRI)console.log(String(Math.round(count()-a)).padStart(8),k)}};
import {MeshoptSimplifier as MS} from 'meshoptimizer';await MS.ready;
/** run fn, then keep only a share r of its triangles where they matter least. Normals, colours and texture places are respected */
export const lite=(r,fn,err=.03)=>{const old=cur,tmp={name:old.name,origin:old.origin,kind:old.kind,mats:{}};cur=tmp;let v;try{v=fn()}finally{cur=old}
 for(const k in tmp.mats){const m=tmp.mats[k],n=m.p.length/3;let I=m.i;if(I.length>150&&r<1){const A=new Float32Array(n*8),s=TILE[k]?TILE[k]:1;for(let i=0;i<n;i++){A[i*8]=m.n[i*3];A[i*8+1]=m.n[i*3+1];A[i*8+2]=m.n[i*3+2];A[i*8+3]=m.c[i*3];A[i*8+4]=m.c[i*3+1];A[i*8+5]=m.c[i*3+2];A[i*8+6]=m.t[i*2]*s;A[i*8+7]=m.t[i*2+1]*s}const w=['lace','art','print'].includes(k)?.8:.05;I=MS.simplifyWithAttributes(new Uint32Array(m.i),new Float32Array(m.p),3,A,8,[.25,.25,.25,.35,.35,.35,w,w],null,Math.floor(I.length/3*r)*3,err,[])[0]}
  const d=old.mats[k]??=new Mesh(),map=new Int32Array(n).fill(-1);if(nc||m.nc)(d.nc??=[]).push([d.i.length,d.i.length+I.length]);for(const i of I){if(map[i]<0){map[i]=d.p.length/3;d.p.push(m.p[i*3],m.p[i*3+1],m.p[i*3+2]);d.n.push(m.n[i*3],m.n[i*3+1],m.n[i*3+2]);d.t.push(m.t[i*2],m.t[i*2+1]);d.c.push(m.c[i*3],m.c[i*3+1],m.c[i*3+2])}d.i.push(map[i])}}return v};

/** draw into another part and come back to exactly where we were */
export const inside=(name,fn)=>{const old=cur;part(name);try{fn()}finally{cur=old}};
