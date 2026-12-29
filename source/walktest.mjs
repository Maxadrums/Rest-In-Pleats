// node walktest.mjs   walks every route on the collision mesh of the .glb, as a person and as the dog
import fs from 'fs';import {Vector3} from 'three';import {collider,step} from './walk.mjs';
const b=fs.readFileSync(new URL('../SM_D_pleats.glb',import.meta.url)),jl=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+jl)),bin=b.subarray(28+jl);
const rd=a=>{const A=J.accessors[a],v=J.bufferViews[A.bufferView],n=A.count*{SCALAR:1,VEC3:3}[A.type],o=(v.byteOffset||0)+(A.byteOffset||0);return Array.from({length:n},(_,i)=>A.componentType==5126?bin.readFloatLE(o+i*4):A.componentType==5125?bin.readUInt32LE(o+i*4):bin.readUInt16LE(o+i*2))};
const pr=J.meshes.find(m=>m.name=='SM_D_pleats_col').primitives[0],col=collider({p:rd(pr.attributes.POSITION),i:rd(pr.indices)});
const E=.17,U=3.6,A=6.8,s1=[[-1,0,E],[-1.5,-1.4,E],[-1.6,-2.95,E],[-6.95,-2.95,U]],s2=[...s1,[-7.6,-1.5,U],[-7.2,-1.05,U],[-5.6,-1.02,U],[-3.0,-1.4,U],[-1.75,-2.0,U],[-1.75,-2.95,U]],s3=[...s2,[-6.85,-2.95,A],[-6.9,-1.5,A]],routes={
 'street, counter, dry cleaning, quay':[[4.5,0,0],[-1,0,E],[-3.6,-.9,E],[-5.4,-1.35,E],[-7.4,-1.22,E],[-8.8,-1.75,E],[-10.4,-2.45,E],[-11.15,-2.45,0],[-11.15,1.6,0]],
 'washers and window':[[-1,0,E],[-3,1.2,E],[-4.4,2.2,E],[-1.9,2.0,E],[-1.8,2.3,E]],
 'boiler, tanks, wringer':[[-1,0,E],[-5.4,-1.35,E],[-7.4,-1.22,E],[-8.4,.4,E],[-8.6,1.5,E]],
 'stairs, single socks':[...s1,[-7.6,-1.5,U],[-9.1,-.6,U],[-9.1,1.6,U],[-8.8,3.3,U],[-7.3,2.9,U]],
 'tailor, gown, table':[...s2.slice(0,-2),[-3.6,.2,U],[-3.4,1.5,U]],
 'all the way up, chair, sea':[...s3,[-4.0,-1.2,A],[-2.9,-1.5,A],[-1.6,-1.25,A],[-1.5,.3,A],[-1.6,2.4,A]],
 'ferry, desk, hourglasses':[...s3,[-6.2,.4,A],[-5.9,2.4,A],[-9.1,-1.4,A]],
 'round to the quay, both ways':[[4.5,0,0],[3.4,5.9,0],[-1.5,8,0],[-10.8,8,0],[-11.1,4.8,0],[-11.15,-2.4,0],[-10.55,-4.6,0],[-10.2,-6.5,0],[-3,-8,0],[2.4,-6,0]]};
let bad=0;for(const[who,r,h]of[['person',.24,1.7],['dog',.17,.33]])for(const n in routes){const R=routes[n],f=new Vector3(R[0][0],R[0][2]??(R[0][0]>0?0:E),R[0][1]);let ok=true;for(const[x,z,y]of R.slice(1)){let last=1e9,stuck=0;for(let i=0;i<900;i++){const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz);if(d<.12)break;const s=Math.min(.05,d);step(col,f,dx/d*s,dz/d*s,r,h);if(last-d<.002)stuck++;else stuck=0;last=d;if(stuck>40)break}
 if(Math.hypot(x-f.x,z-f.z)>.2||Math.abs(f.y-y)>.06){ok=false;console.log('  STOPPED',who,n,'wanted',x,z,y,'at',f.x.toFixed(2),f.z.toFixed(2),f.y.toFixed(2));break}}if(!ok)bad++;console.log(ok?'ok  ':'FAIL',who,'-',n)}
console.log(bad?bad+' routes failed':'all routes walkable');
