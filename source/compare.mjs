// Also prints how much of each picture changed; under 12 % is marked LOOK. Views with a lot of sky score low even when the house changed, so judge those on the sheet.
// node compare.mjs oldDir newDir outPrefix   same view from two versions side by side, 20 pairs per sheet. A pair that looks the same is a place that is not finished
import fs from 'fs';import sharp from 'sharp';import {execFileSync} from 'child_process';
const[a,b,o='compare']=process.argv.slice(2),N=fs.readdirSync(b).filter(f=>f.endsWith('.jpg')&&fs.existsSync(a+'/'+f)),me=new URL('sheet.mjs',import.meta.url).pathname;
for(let i=0;i<N.length;i+=20){const f=`${o}${i/20+1}.jpg`;execFileSync('node',[me,f,'4','480',...N.slice(i,i+20).flatMap(n=>[a+'/'+n,b+'/'+n])]);console.log(f,N.slice(i,i+20).map(n=>n.slice(0,-4)).join(' '))}
const px=f=>sharp(f).resize(96,64,{fit:'cover'}).removeAlpha().raw().toBuffer(),R=[];for(const n of N){const[p,q]=await Promise.all([px(a+'/'+n),px(b+'/'+n)]);let c=0;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>45)c++;R.push([Math.round(c/(p.length/3)*100),n.slice(0,-4)])}
console.log(R.sort((x,y)=>x[0]-y[0]).map(([v,n])=>v+'% '+n+(v<12?' LOOK: changed little':'')).join('\n'));
