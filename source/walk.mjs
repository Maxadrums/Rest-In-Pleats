// Walking on the collision mesh. Used by the page and by the walk test.
import {Vector3,Box3,Ray,BufferGeometry,BufferAttribute,DoubleSide} from 'three';import {MeshBVH} from 'three-mesh-bvh';
export const collider=c=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(c.p),3));g.setIndex([...c.i]);return new MeshBVH(g)};
const ray=new Ray(),bb=new Box3(),q=new Vector3(),s=new Vector3();
/** foot = Vector3 (feet), moves it by dx,dz with radius r and body height h */
export const step=(b,foot,dx,dz,r,h)=>{const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));for(let i=0;i<n;i++){foot.x+=dx/n;foot.z+=dz/n;for(let it=0;it<3;it++){let hit=false;for(let y=Math.min(.21+r,h);y<=h+.001;y+=Math.max(.3,r)){s.set(foot.x,foot.y+y,foot.z);bb.min.set(s.x-r,s.y-r*.5,s.z-r);bb.max.set(s.x+r,s.y+r*.5,s.z+r);b.shapecast({intersectsBounds:k=>k.intersectsBox(bb),intersectsTriangle:t=>{if(Math.abs(t.getNormal(q).y)>.4)return false;t.closestPointToPoint(s,q);const ox=s.x-q.x,oz=s.z-q.z,oy=s.y-q.y,d=Math.hypot(ox,oz);if(Math.abs(oy)<r*.5&&d<r&&d>1e-5){const p=r-d+1e-4;foot.x+=ox/d*p;foot.z+=oz/d*p;s.x=foot.x;s.z=foot.z;hit=true}return false}})}if(!hit)break}
  const f=floor(b,foot,.5);if(f!==null)foot.y=f}return foot};
export const floor=(b,p,up=.5)=>{ray.origin.set(p.x,p.y+up,p.z);ray.direction.set(0,-1,0);const h=b.raycastFirst(ray,DoubleSide);const y=h?h.point.y:0;return Math.max(y,0)};
