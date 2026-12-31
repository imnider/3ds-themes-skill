// Draws the folder outline along the real console silhouette and fills whatever falls outside it.
// Usage: node outline.js tex_folder hex_color [thickness=2]   (edits folder-closed.png and folder-open.png)
const fs=require('fs'),path=require('path'),P=require('./png.js'),{SILHOUETTE:L}=require('./parts.js');const[,,d,hex,g=2]=process.argv;if(!d||!/^[0-9a-f]{6}$/i.test(hex||'')){console.error('Usage: node outline.js tex_folder hex_color [thickness]');process.exit(1)}
const C=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)),isEdge=(f,u,v)=>{for(let a=0;a<16;a++){const t=a*Math.PI/8;if(!f(u+Math.cos(t)*g,v+Math.sin(t)*g))return true}return false};
const T={'folder-closed':(u,v)=>isEdge(L.closed,u,v),'folder-open':(u,v)=>v>=19.5?(v>=19.5+ +g?isEdge(L.front,u,v):isEdge((x,y)=>L.front(x,Math.max(20,y)),u,v)):isEdge((x,y)=>L.back(x,Math.min(y,25)),u,v)};
for(const n in T){const f=path.join(d,n+'.png');if(!fs.existsSync(f))continue;const p=P.read(f);for(let v=0;v<p.h;v++)for(let u=0;u<p.w;u++)if(T[n](u+.5,v+.5))C.forEach((c,k)=>p.px[(v*p.w+u)*4+k]=c);P.write(f,p.w,p.h,p.px);console.log(n)}
