// Simulates the 3DS bottom screen at the 5 grid sizes from a body_LZ.bin.
// Usage: node simulate.js body_LZ.bin output_folder [icon.png ...]
const fs=require('fs'),path=require('path'),P=require('./png.js'),{dec}=require('./lz.js'),MC=require('./folder-menu.js'),Z=require('./parts.js');
// Measured on a direct capture: c = center of the first icon, p = pitch, f = frame, i = icon (centered), r = radius, n = rows, my = vertical offset of the frame
const T=exports.SIZE={1:{c:[34,54],p:28,f:26,i:20,d:[3,3],r:4.4,n:6},2:{c:[32,60],p:32,f:30,i:24,d:[3,3],r:5,n:5},3:{c:[40,64],p:40,f:35.4,i:28,d:[3.7,3.7],r:5.8,n:4,my:.4},4:{c:[52,70],p:54,f:48,i:38,d:[5,5],r:7,n:3},5:{c:[76,82],p:84,f:70,i:48,d:[11,11],r:11.8,n:2}};
// Visible part of the texture: starts at (0,0). Sizes 1-4 use the small one; size 5 the large one.
const VIS=exports.VIS={small:[24,48],large:[35,70]};
// Folder per size, relative to the cell center: [x scale, y scale, x0, y0, trim, softening]; the last two only matter when scaling down
const FOLDER=exports.FOLDER={1:{closed:[.3785,.406,-14,-13,2,2],open:[.39,.405,-15.99,-11.97,2,3]},2:{closed:[.4327,.436,-16.01,-12.98,1.6,1],open:[.438,.437,-17.98,-11.97,1.6,2]},3:{closed:[.54,.562,-19.99,-17,.9,1],open:[.536,.562,-22,-16,.6,2]},4:{closed:[.702,.718,-25.95,-22,.6,1],open:[.707,.718,-29,-21,.6,0]},5:{closed:[1,1,-37,-29,0,0],open:[1,1,-41,-28,0,0]}};
// Digit: [height, width, vertical offset, stroke radius, border] in pixels
const DIGIT=exports.DIGIT={1:{closed:[8.9,10.7,1.17,.62,.99],open:[7.2,11.1,5.1,.75,.63]},2:{closed:[10.3,11.9,2.2,.79,1],open:[7.6,12.5,6.7,.79,.5]},3:{closed:[10.95,13.4,3.24,.76,1.25],open:[8.4,13.5,8.2,.8,.72]},4:{closed:[13.3,15.9,3.35,.89,1.6],open:[10.4,16.3,10.27,.87,1.2]},5:{closed:[17.8,21.4,6.4,1.27,2],open:[13.8,22.1,15.74,1.05,1.73]}};
exports.readTheme=f=>{const b=dec(fs.readFileSync(f)),u=o=>b.readUInt32LE(o);const tex=(o,w,h,n)=>{const px=Buffer.alloc(w*h*4,255);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let k=0;k<3;k++)m|=((x>>k&1)<<2*k)|((y>>k&1)<<2*k+1);const p=o+(((y>>3)*(w>>3)+(x>>3))*64+m)*n,q=(y*w+x)*4;if(n==2){const v=b.readUInt16LE(p);px[q]=(v>>11)*255/31;px[q+1]=(v>>5&63)*255/63;px[q+2]=(v&31)*255/31}else{px[q]=b[p+2];px[q+1]=b[p+1];px[q+2]=b[p]}}return{w,h,px}};
 const t={};if(u(0x20)==3)t.bottom=tex(u(0x28),u(0x24)==1?512:1024,256,2);if(u(0xc)==3)t.top=tex(u(0x18),u(0x10)==1?512:1024,256,2);if(u(0x3c))[t.closed,t.open]=[tex(u(0x40),128,64,3),tex(u(0x44),128,64,3)];if(u(0x50))[t.large,t.small]=[tex(u(0x54),64,128,3),tex(u(0x58),32,64,3)];t.colors=require('./colors.js').readColors(b);return t};
// Shadow: [strength, blur, downward offset]
const SHADOW=exports.SHADOW={1:[.2,1.8,1.7],2:[.25,2,1.6],3:[.3,2.1,1.5],4:[.3,2.1,1.5],5:[.32,2.4,1.8]};
exports.renderScreen=(t,size,cells,icons,op={})=>{const W=320,H=240,N=5,g=T[size],o=Buffer.alloc(W*H*4,255);if(t.bottom)for(let y=0;y<H;y++){const fx=Math.max(0,Math.min(t.bottom.w-W,op.scroll||0));t.bottom.px.copy(o,y*W*4,(y*t.bottom.w+fx)*4,(y*t.bottom.w+fx+W)*4)};
 const paint=(x0,y0,w,h,f)=>{for(let y=Math.floor(y0);y<y0+h;y++)for(let x=Math.floor(x0);x<x0+w;x++){if(x<0||y<0||x>=W||y>=H)continue;let r=0,G=0,b=0,a=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=x+(i+.5)/N-x0,Y=y+(j+.5)/N-y0;if(X<0||Y<0||X>=w||Y>=h)continue;const c=f(X,Y);if(c){r+=c[0]*c[3];G+=c[1]*c[3];b+=c[2]*c[3];a+=c[3]}}if(!a)continue;const q=(y*W+x)*4,A=a/N/N;[r,G,b].forEach((v,k)=>o[q+k]=Math.round(o[q+k]*(1-A)+v/a*A))}};
 const rrect=(x,y,w,h,r)=>{const dx=Math.max(r-x,0,x-w+r),dy=Math.max(r-y,0,y-h+r);return dx*dx+dy*dy<=r*r};const px=(c,x,y)=>{const i=(Math.min(c.h-1,Math.floor(y))*c.w+Math.min(c.w-1,Math.floor(x)))*4;return[c.px[i],c.px[i+1],c.px[i+2],1]};
 let nc=0;const M=size==5?t.large:t.small,[vw,vh]=size==5?VIS.large:VIS.small,F=g.f;
 for(let col=0;g.c[0]+col*g.p-F<W;col++)for(let row=0;row<g.n;row++){const cx=g.c[0]+col*g.p,cy=g.c[1]+row*g.p,x0=cx-F/2,y0=cy-F/2,c=cells(col,row);
  if(c==null){const e=F/3;paint(cx-e/2,cy-e/2,e,e,(x,y)=>rrect(x,y,e,e,e/6)?[255,255,255,.1]:null);continue}
  if(c=='card'){paint(x0,y0,F,F,(x,y)=>rrect(x,y,F,F,g.r)?[214,217,224,.85]:null);continue}
  if(c=='closed'||c=='open'){if(!t[c])continue;const p=FOLDER[size][c],isOpen=c=='open';Z.folder(o,t,c,cx,cy,p,SHADOW[size]);
   Z.digit(o,(op.digits||[])[nc++]??4,cx,cy,[...DIGIT[size][c],isOpen?.9:.87,isOpen?.72:.81,isOpen?68:85,isOpen?194:252]);continue}
  const I=icons[c%icons.length];
  Z.frame(o,M,[vw,vh],cx,cy,[F,0,g.my||0,g.r],SHADOW[size]);
  paint(cx-g.i/2,cy-g.i/2,g.i,g.i,(X,Y)=>rrect(X,Y,g.i,g.i,g.i/16)?px(I,X*I.w/g.i,Y*I.h/g.i):null)}
 // open-folder menu over the grid; op.panel is its opacity (1 = fully open)
 if(op.ui!==false&&op.panel<1)MC.arrow(o,t.colors);
 if(op.panel)MC.draw(o,t.colors,op.panel);
 if(op.ui===false)return{w:W,h:H,px:o};const ui=exports.tint(P.read(path.join(__dirname,'data/ui-bottom.png')),(x,y)=>y>=212?['open','main','open','text']:y>=34?['arrow-button','main','arrow','normal']:x<54||x>=264?['bottom-corner','main','bottom-corner','icon']:null,t.colors);for(let y=0;y<240;y++)for(let x=0;x<320;x++)if((x>=294&&y>=80&&y<172)||(op.panel==1&&y>=204))ui.px[(y*320+x)*4+3]=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y<34&&(x<55||x>=264))continue;const i=(y*W+x)*4,j=y<34?i-4:i;if(ui.px[j+3])ui.px.copy(o,i,j,j+3)}
 if(!op.panel)MC.arrow(o,t.colors);
 Z.corners(o,t.colors,{enlarge:!op.panel,shrink:size!=1||!!op.panel});return{w:W,h:H,px:o}};
// The UI art is drawn in blue 30a8f8 with icons f0c848; this recolors it with the theme colors
exports.tint=(ui,zone,C)=>{const v=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),L=c=>.3*c[0]+.6*c[1]+.1*c[2];for(let y=0;y<ui.h;y++)for(let x=0;x<ui.w;x++){const i=(y*ui.w+x)*4,z=zone(x,y);if(!ui.px[i+3]||!z)continue;const p=[ui.px[i],ui.px[i+1],ui.px[i+2]],icon=p[0]>p[2]+50,[g,c]=icon?z.slice(2):z,h=C?(C[g]&&C[g][c]||(icon?'707078':'dcdce0')).slice(0,6):icon?'f0c848':'30a8f8',b=icon?'f0c848':'30a8f8';if(h==b)continue;const k=L(p)/L(v(b)),d=v(h);for(let q=0;q<3;q++)ui.px[i+q]=Math.min(255,Math.round(k<=1?d[q]*k:d[q]+(255-d[q])*(k-1)))}return ui};
exports.solid=h=>{const px=Buffer.alloc(4,255);Buffer.from(h,'hex').copy(px);return{w:1,h:1,px}};
if(require.main===module){const [,,f,out,...ics]=process.argv;fs.mkdirSync(out,{recursive:true});const t=exports.readTheme(f);const solid=h=>{const px=Buffer.alloc(4,255);Buffer.from(h,'hex').copy(px);return{w:1,h:1,px}};
 const I=[...ics.map(P.read),...['ffffff','f0a020','2090c0','202020','18a088'].map(solid)];const Z=2,o=Buffer.alloc(320*3*Z*240*2*Z*4,255);
 for(const k of[1,2,3,4,5]){const n=T[k].n,s=exports.renderScreen(t,k,(c,r)=>{const i=c*n+r;return i==0?0:i==1?'card':i==2?'closed':i==3?'open':i<16?i-3:null},I);P.write(path.join(out,'size_'+k+'.png'),320,240,s.px);const a=(k-1)%3,b=(k-1)/3|0;for(let y=0;y<240*Z;y++)for(let x=0;x<320*Z;x++){const q=((y/Z|0)*320+(x/Z|0))*4;s.px.copy(o,((b*240*Z+y)*960*Z+a*320*Z+x)*4,q,q+3)}}
 P.write(path.join(out,'all.png'),960*Z,480*Z,o);console.log('done',out)}
