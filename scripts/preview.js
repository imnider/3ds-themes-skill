// Renders a 3DS theme preview exactly as the console shows it.
// Usage: node preview.js output.png [options]   (see --help)
const fs=require('fs'),path=require('path'),P=require('./png.js'),S=require('./simulate.js');
const HELP=`node preview.js output.png [options]
  --theme body_LZ.bin       compiled theme; backgrounds, frames and folders come from it
  --top / --bottom          PNG for the top (412x240 or more) / bottom background (320x240 or more)
  --frame-small PNG 32x64   --frame-large PNG 64x128      (textures exactly as stored in the theme)
  --folder-closed / --folder-open PNG 128x64
      loose PNGs replace the theme's; they also work without --theme
  --size 1-5 | all          icon size, 1 smallest and 5 largest (default 3)
  --icons a.png,b.png       app icons, in order; the rest are filled with solid colors
  --cells "..."             contents, column by column: a app, c closed folder, o open folder,
                            t empty game card, . empty slot
  --view grid|folder|transition   normal menu, inside a folder, or the moment it opens
  --digits 1,2              digit (0-9) of each folder, column by column; default 4
  --scroll N                bottom background scroll, in pixels
  --screen both|bottom|top     --scale N     --no-ui`;
const err=m=>{console.error('Error: '+m);process.exit(1)};
const a=process.argv.slice(2),o={};let out;const OP=['theme','top','bottom','frame-small','frame-large','folder-closed','folder-open','size','icons','cells','scroll','screen','scale','view','digits'];
for(let i=0;i<a.length;i++){if(a[i]=='--help'){console.log(HELP);process.exit()}if(a[i]=='--no-ui'){o.noUi=1;continue}if(a[i].startsWith('--')){const k=a[i].slice(2);if(!OP.includes(k))err('unknown option '+a[i]);if(a[i+1]==null)err('missing value for '+a[i]);o[k]=a[++i]}else out=a[i]}
if(!out)err('missing output file\n'+HELP);
const t=o.theme?S.readTheme(o.theme):{};
for(const[op,k,w,h,ex]of[['top','top',412,240],['bottom','bottom',320,240],['frame-small','small',32,64,1],['frame-large','large',64,128,1],['folder-closed','closed',128,64,1],['folder-open','open',128,64,1]])if(o[op]){const im=P.read(o[op]);if(ex?(im.w!=w||im.h!=h):(im.w<w||im.h<h))err(`${o[op]} is ${im.w}x${im.h}; expected ${w}x${h}${ex?'':' or more'}`);t[k]=im}
const screen=o.screen||'both',scale=+(o.scale||1),fx=+(o.scroll||0);if(!['both','bottom','top'].includes(screen))err('--screen '+screen);if(!(Number.isInteger(scale)&&scale>0))err('--scale must be a positive integer');if(!Number.isInteger(fx)||fx<0)err('--scroll must be an integer from 0');
const sizes=(o.size||'3')=='all'?[1,2,3,4,5]:[+(o.size||3)];if(sizes.some(n=>!S.SIZE[n]))err('--size goes from 1 to 5, or all');
const view=o.view||'grid';if(!['grid','folder','transition'].includes(view))err('--view grid, folder or transition');
let layout=o.cells||'ataacaaaaaaaaaa';if(view!='grid'&&!layout.includes('o'))layout=layout.replace('c','o');if(/[^acot.]/.test(layout))err('--cells only accepts a c o t .');
const ic=[...(o.icons?o.icons.split(',').map(f=>P.read(f)):[]),...['f4f4f4','f0a020','2090c0','303030','18a088'].map(S.solid)];
const nums=(o.digits||'').split(',').filter(Boolean).map(Number);if(nums.some(v=>!Number.isInteger(v)||v<0||v>9))err('--digits only accepts digits 0 to 9');
const render=n=>{const f=S.SIZE[n].n;let k=0;const m=[...layout].map(c=>c=='a'?k++:{c:'closed',o:'open',t:'card','.':null}[c]);
 const s=S.renderScreen(t,n,(c,r)=>{const v=m[c*f+r];return v===undefined?null:v},ic,{digits:nums,scroll:fx,ui:!o.noUi,panel:{folder:1,transition:.3}[view]});
 const W=screen=='bottom'?320:412,H=screen=='both'?480:240,q=Buffer.alloc(W*H*4);for(let i=3;i<q.length;i+=4)q[i]=255;
 if(screen!='bottom'&&t.top)for(let y=0;y<240;y++)t.top.px.copy(q,y*W*4,y*t.top.w*4,(y*t.top.w+412)*4);
 if(screen!='bottom'){for(let y=0;y<240;y++)for(const x of[0,1,2,3,4,5,406,407,408,409,410,411])for(let c=0;c<3;c++)q[(y*W+x)*4+c]>>=1; // the console shows 400 px; the 6 on each side are cut off
  if(!o.noUi){const u=S.tint(P.read(path.join(__dirname,'data/ui-top.png')),(x,y)=>y>=216?['top-corner','main','top-corner','text']:null,t.colors);for(let i=0;i<412*240;i++)if(u.px[i*4+3])u.px.copy(q,i*4,i*4,i*4+3)}}
 if(screen!='top')for(let y=0;y<240;y++)s.px.copy(q,((screen=='both'?240+y:y)*W+(screen=='both'?46:0))*4,y*320*4,(y+1)*320*4);
 const w=W*scale,h=H*scale,z=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y/scale|0)*W+(x/scale|0))*4;q.copy(z,(y*w+x)*4,i,i+4)}return[w,h,z]};
for(const n of sizes){const f=sizes.length>1?out.replace(/(\.png)?$/i,'_'+n+'.png'):out;P.write(f,...render(n));console.log('size',n,'->',f)}
