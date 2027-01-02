import {open} from '../../../../engine/browser.mjs';
const s=await open('windshield-frost',{scale:.25,captions:0});
const r=await s.page.evaluate(()=>{const o=document.getElementById('out'),g=o.getContext('2d'),W=o.width,D=t=>(window.__draw(t,1),g.getImageData(0,0,W,o.height).data);let prev,cap=[0,0],low=[0,0],still=[],run=0,quiet=0;
 for(let f=230;f<607;f++){const t=f/30,d=D(t);let c=0,l=0,m=0;for(let y=73;y<126;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(d[k]+d[k+1]+d[k+2]>170)c++}for(let y=400;y<480;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(Math.abs(d[k]-32)+Math.abs(d[k+2]-32)>30)l++}
 if(c>cap[1])cap=[t,c];if(l>low[1])low=[t,l];if(prev){for(let k=0;k<d.length;k+=4)if(Math.abs(d[k]-prev[k])+Math.abs(d[k+1]-prev[k+1])>24)m++;if(m<25){run++;if(run>quiet){quiet=run;still=[t,run]}}else run=0}prev=d}
 const a=D(19.6).slice();D(8);D(13.7);const b=D(19.6);let e=0;for(let k=0;k<a.length;k++)e=Math.max(e,Math.abs(a[k]-b[k]));return{cap,low,longestQuiet:still,repeatDiff:e}});
console.log(r,s.log);await s.close();
