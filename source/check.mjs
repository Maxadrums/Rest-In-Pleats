// node check.mjs   budget, walk routes, faces with closed and open doors, and flicker at the same time; prints only what needs attention
import fs from 'fs';import {execFile} from 'child_process';
const D=new URL('.',import.meta.url).pathname,run=a=>new Promise(r=>execFile('node',a,{cwd:D,maxBuffer:1e8},(e,o,x)=>r(o+(e?'\nFAILED '+a[0]+' '+x.slice(0,300):''))));
const glb=fs.readdirSync(D+'..').find(f=>/^SM_D_.*\.glb$/.test(f)),b=fs.readFileSync(D+'../'+glb),J=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));let tri=0;for(const n of J.nodes)if(n.mesh!=null&&!n.name.endsWith('_col'))for(const p of J.meshes[n.mesh].primitives)tri+=J.accessors[p.indices].count/3;
const js=fs.readdirSync(D+'..').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(D+'../'+f))).find(j=>j.lights),L=js?js.lights.length:0;
console.log('triangles',tri,tri>1.4e6?'TOO MANY':'ok','| materials',J.materials.length,J.materials.length>15?'TOO MANY':'ok','| lights',L,L>40?'TOO MANY':'ok','| MB',(b.length/1e6).toFixed(1),b.length>1e8?'TOO BIG':'ok');
const[w,f,o,k]=await Promise.all([['walktest.mjs'],['facecheck.mjs'],['facecheck.mjs','open'],['flicker.mjs']].map(run));
console.log('walk:',w.split('\n').filter(l=>l&&!l.startsWith('ok')).join('\n'));
for(const x of[f,o]){const l=x.split('\n');console.log(l[0]);console.log(l.filter(s=>/cm2 \d/.test(s)).filter(s=>{const m=s.match(/\/(\w+) \+ \S+\/(\w+)/);return m&&m[1]!=m[2]&&parseFloat(s)>20}).slice(0,6).join('\n'))}
console.log('too dark or burnt out:',k.split('\n').filter(l=>l.startsWith('LIGHT')).map(l=>l.slice(6)).join(' | ')||'none');
console.log('flicker over 1500 pixels:',k.split('\n').filter(l=>+(l.match(/pixels (\d+)/)||[])[1]>1500||/FAILED/.test(l)).join('\n')||'none');
