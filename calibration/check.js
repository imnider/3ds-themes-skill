// Checks that the simulator interface looks clean over any background and with any theme colors. Run it after every change to the simulator.
// Usage: node check.js   (exit code 1 and a list of problems if something is wrong)
const path=require('path'),S=path.join(__dirname,'..','scripts'),UI=require(path.join(S,'ui.js')),MC=require(path.join(S,'folder-menu.js'));
const errors=[],fail=(w,t)=>errors.push(w+': '+t);
// Draws over black and over white: the difference gives the real opacity and color of each pixel
const layer=(w,h,draw)=>{const B=Buffer.alloc(w*h*4),A=Buffer.alloc(w*h*4,255);draw(B);draw(A);const a=new Float32Array(w*h),c=[];for(let i=0;i<w*h;i++){const d=[0,1,2].map(k=>A[i*4+k]-B[i*4+k]);a[i]=1-(d[0]+d[1]+d[2])/765;c.push(a[i]>.05?[0,1,2].map(k=>Math.min(255,B[i*4+k]/a[i])):null)}return{w,h,a,c}};
const list=p=>p.length+' pixels, e.g. '+p.slice(0,4).map(q=>q.join(',')).join(' ');
const around=[[1,0],[-1,0],[0,1],[0,-1]];
// Pieces with a white outline: complete outline, no residue of an old background, no loose specks
const outlined=(name,L,x0,y0,x1,y1)=>{const at=(x,y)=>x<x0||y<y0||x>=x1||y>=y1?0:L.a[y*L.w+x],gaps=[],dirty=[],specks=[],dull=[],seen=new Set();
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const a=at(x,y),c=L.c[y*L.w+x];if(a<.05)continue;const edge=around.some(([i,j])=>at(x+i,y+j)<.05);
  if(edge&&a>.9&&Math.min(...c)<150)gaps.push([x,y]);
  if(edge&&a>.1&&a<=.9&&Math.min(...c)<200)dull.push([x,y]);
  if(edge&&a>.3&&c[1]>c[0]+25&&c[1]>c[2]+15)dirty.push([x,y]);
  if(!seen.has(y*L.w+x)){const st=[[x,y]];let n=0;seen.add(y*L.w+x);while(st.length){const[u,v]=st.pop();n++;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=(v+j)*L.w+u+i;if(at(u+i,v+j)>=.05&&!seen.has(k)){seen.add(k);st.push([u+i,v+j])}}}if(n<12)specks.push([x,y])}}
 if(gaps.length>4)fail(name,'the white outline has gaps ('+list(gaps)+')');if(dirty.length>4)fail(name,'residue of another background ('+list(dirty)+')');if(dull.length)fail(name,'the soft edge is not white ('+list(dull)+')');if(specks.length)fail(name,'loose specks ('+list(specks)+')')};
const hex=()=>[0,0,0].map(()=>Math.floor(Math.random()*256).toString(16).padStart(2,'0')).join('');
const palette=()=>{const C={};for(const g of['top-corner','bottom-corner','open','arrow-button','arrow','folder-panel','folder-back','cursor'])C[g]=Object.fromEntries(['main','light','dark','shadow','text','icon','icon-light','glow','normal','arrow'].map(k=>[k,hex()]));return C};
const plain={'bottom-corner':{main:'808080',light:'808080',dark:'808080',icon:'808080','icon-light':'808080'},'top-corner':{main:'808080',light:'808080',shadow:'808080',text:'808080'}};
outlined('status bar',layer(412,240,o=>UI.top(o,plain)),0,0,412,24);
outlined('shortcuts',layer(320,240,o=>UI.shortcuts(o)),0,0,320,36);
// Bottom corner buttons: nothing outside their rounded shape
{const E=UI.CORNER,L=layer(320,240,o=>UI.corners(o,plain)),out=[],holes=[],l=UI.rr(-20,-20,E.x,E.y,E.r),r=UI.rr(319.65-E.x,-20,340,E.y,E.r);for(let y=0;y<60;y++)for(let x=0;x<320;x++){const d=Math.min(l(x+.5,y+.5),r(x+.5,y+.5)),a=L.a[y*320+x];if(d>1&&a>.02)out.push([x,y]);if(d<-1&&a<.95)holes.push([x,y])}if(out.length)fail('bottom corner buttons','pixels outside the shape ('+list(out)+')');if(holes.length)fail('bottom corner buttons','holes ('+list(holes)+')')}
// Everything must draw with any colors, and with colors missing
for(const C of[null,{},plain,...Array.from({length:20},palette)])try{const t=Buffer.alloc(412*240*4,255),b=Buffer.alloc(320*240*4,255);UI.top(t,C);UI.bar(b,C);UI.shortcuts(b);UI.corners(b,C,{enlarge:false});UI.arrow(b,C);UI.arrow(b,C,true);MC.draw(b,C,.5);MC.draw(b,C)}catch(e){fail('drawing','fails with some colors ('+e.message+')');break}
if(errors.length){console.log(errors.map(e=>'WRONG '+e).join('\n'));process.exit(1)}console.log('OK: the interface is clean over any background');
