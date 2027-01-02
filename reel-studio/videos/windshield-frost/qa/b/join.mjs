import {open} from '../../../../engine/browser.mjs'; import fs from 'node:fs'; import {spawnSync} from 'node:child_process';
const d=new URL('.',import.meta.url).pathname,s=await open('windshield-frost',{scale:.5,captions:0}); const fps=30,F=[];
console.log(JSON.stringify(s.info.scenes.map(x=>[x.id,x.from,x.to])));
for(const id of ['s3','s4','s5','s6']){const c=s.info.scenes.find(x=>x.id===id).from;
 const diff=await s.page.evaluate(([c])=>{const o=document.getElementById('out'),g=o.getContext('2d'),D=t=>(window.__draw(t,1),g.getImageData(0,0,o.width,o.height).data);const r=[];
  for(const [a,b] of [[c-.0344,c-.0011],[c-.001,c+.001],[c+.0011,c+.0344]]){const A=D(a),B=D(b);let m=0,n=0,x0=1e9,y0=1e9,x1=0,y1=0;for(let k=0;k<A.length;k+=4){const q=Math.abs(A[k]-B[k])+Math.abs(A[k+1]-B[k+1])+Math.abs(A[k+2]-B[k+2]);m+=q;if(q>90){n++;const p=k/4,x=p%o.width,y=p/o.width|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}r.push([(m/(A.length/4)).toFixed(3),n,n?[x0*2,y0*2,x1*2,y1*2]:0])}return r},[c]);
 console.log(id,'before / AT CUT / after',JSON.stringify(diff));
 for(const t of [c-.034,c-.001,c+.001,c+.034]){const f=`${d}_j${String(F.length).padStart(2,'0')}.jpg`;fs.writeFileSync(f,await s.frame(t,2));F.push(f)}}
if(s.log.length)console.log([...new Set(s.log)].join('\n'));await s.close();
spawnSync('ffmpeg',['-v','error','-y','-framerate','1','-i',`${d}_j%02d.jpg`,'-vf','scale=270:-1,tile=8x2:padding=4','-frames:v','1','-update','1',`${d}joins.jpg`],{stdio:'inherit'});F.forEach(f=>fs.rmSync(f));
