// Paints in magenta whatever the console never shows. Usage: node zones.js tex_folder output_folder
const fs=require('fs'),path=require('path'),P=require('./png.js'),{SILHOUETTE:L}=require('./parts.js');const[,,d,s]=process.argv;fs.mkdirSync(s,{recursive:true});
const frame=(w,h,r,ic)=>(x,y)=>{if(x>=w||y>=h)return 0;const X=(w-x-.5)*1,Y=y+.5;return!(X<r&&(Y<r?Math.hypot(r-X,r-Y)>r:h-Y<r?Math.hypot(r-X,r-h+Y)>r:0))};
const Z={'frame-small':frame(24,48,7),'frame-large':frame(35,70,12),'folder-closed':(u,v)=>L.closed(u+.5,v+.5),'folder-open':(u,v)=>L.back(u+.5,v+.5)||L.front(u+.5,v+.5),top:(x,y)=>x>=6&&x<406&&y<240,bottom:(x,y)=>y<240};
for(const n in Z){const f=path.join(d,n+'.png');if(!fs.existsSync(f))continue;const p=P.read(f);for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(!Z[n](x,y)){const i=(y*p.w+x)*4;p.px[i]=255;p.px[i+1]=0;p.px[i+2]=255;p.px[i+3]=255}P.write(path.join(s,n+'.png'),p.w,p.h,p.px);console.log(n)}
