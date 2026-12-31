// Menu shown when a folder is opened (bottom screen). Identical at the 5 grid sizes.
// Measured on a direct capture: every piece is a mix of the theme's "main" and "light" colors.
// data/folder-menu.png stores the pieces with their own artwork: R = share of "light", G = black (or arrow in zone 2),
// B = zone x40 (1 button, 2 its arrow, 3 back arrow, 4 empty slot, 5 cursor), A = opacity.
const path=require('path'),P=require('./png.js');
const M=exports.MENU={panel:{x:10.63,y:64.69,y1:207.31,r:4.5},tab:{x:25,x1:93,y:45,r:8,opacity:.97},slots:{x:76,y:138,step:84,n:3},
 rim:[[.3,.22],[1.3,.23],[2.3,.07]], // [distance to the edge, share of light]
 rows:[.5,.84,.91,.79,.65,.47,.36,.33,.31,.29,.27,.265,.265,.28,.29,.31,.33,.35,.34,.34], // tab, from y=45
 dim:[[38,0],[42,.01],[46,.04],[50,.07],[54,.11],[58,.15],[62,.17],[66,.19],[80,.2],[190,.265],[210,.28],[222,.29],[240,.29]],
 button:{x:340.75,y:123,r:40.5},
 shadow:{strength:.25,blur:5,drop:4}};
const erf=z=>{const t=1/(1+.3275911*Math.abs(z)),v=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return z<0?-v:v},Q=z=>.5*(1+erf(z/Math.SQRT2));
const lerpTable=(T,v)=>{if(v<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(v<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(v-a)/(c-a)}return T[T.length-1][1]};
// inward distance from a rounded rectangle (negative outside)
const inside=(x,y,x0,y0,x1,y1,r)=>{const a=Math.max(x0+r-x,x-x1+r),b=Math.max(y0+r-y,y-y1+r);return r-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0)};
exports.draw=(o,colors,op=1)=>{const W=320,H=240,C=colors||{},hex=(g,c,d)=>{const h=(C[g]&&C[g][c]||d).slice(0,6);return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
 const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),put=(x,y,c,a)=>{const i=(y*W+x)*4;for(let k=0;k<3;k++)o[i+k]=Math.round(o[i+k]+(c[k]-o[i+k])*a*op)},cov=d=>Math.max(0,Math.min(1,d+.5));
 const p=hex('folder-panel','main','dcdce0'),pc=hex('folder-panel','light','ffffff'),v=hex('folder-back','main','dcdce0'),vc=hex('folder-back','light','ffffff'),vf=hex('folder-back','arrow','707078'),
  b=hex('arrow-button','main','dcdce0'),bc=hex('arrow-button','light','ffffff'),bf=hex('arrow','normal','707078'),k=mix(hex('cursor','main','50c0e0'),hex('cursor','glow','ffffff'),.73);
 const A=M.panel,T=M.tab,S=M.shadow,D=P.read(path.join(__dirname,'data/folder-menu.png')).px,K=M.slots;
 for(let y=36;y<H;y++)for(let x=0;x<W;x++){const X=x+.5,Y=y+.5,s=S.blur;
  const cast=S.strength*Q((X-A.x)/s)*(Q((Y-A.y-S.drop)/s)-Q((Y-A.y1-S.drop)/s));put(x,y,[0,0,0],1-(1-lerpTable(M.dim,Y))*(1-cast));
  const dt=inside(X,Y,T.x,T.y,T.x1,T.y+60,T.r),n=y-T.y;if(dt>-.5&&n>=0&&n<M.rows.length)put(x,y,mix(v,vc,Math.max(M.rows[n],dt<1?.66:dt<2?.36:0)),cov(dt)*T.opacity);
  let i=(y*W+x)*4;if(D[i+2]==120)put(x,y,vf,D[i+3]/255);
  const dp=inside(X,Y,A.x,A.y,W+40,A.y1,A.r);if(dp<=-.5)continue;put(x,y,mix(p,pc,dp>3.2?0:Math.max(0,lerpTable([...M.rim,[3.2,0]],dp))),cov(dp));
  const z=D[i+2]/40;
  const cb=cov(M.button.r-Math.hypot(X-M.button.x,Y-M.button.y));if(z!=1&&cb)put(x,y,b,cb);
  if(z==1)put(x,y,mix(mix(mix(p,b,cb),bc,D[i]/255),[0,0,0],D[i+1]/255),D[i+3]/255);
  if(z==2)put(x,y,mix(mix(b,bc,D[i]/255),bf,D[i+1]/255),1);
  if(op==1&&z==5)put(x,y,k,D[i+3]/255);
  for(let c=0;c<K.n;c++){const q=x-c*K.step;if(q<61||q>90)continue;const j=(y*W+q)*4;if(D[j+2]==160)put(x,y,pc,D[j]/255)}}};
// The same arrow button in the normal menu; left = true for the one on the other side.
exports.arrow=(o,colors,left)=>{const C=colors||{},hex=(g,c,d)=>{const h=(C[g]&&C[g][c]||d).slice(0,6);return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
 const b=hex('arrow-button','main','dcdce0'),bc=hex('arrow-button','light','ffffff'),bf=hex('arrow','normal','707078'),D=P.read(path.join(__dirname,'data/folder-menu.png')).px,B=M.button;
 for(let y=80;y<172;y++)for(let x=294;x<320;x++){const a=Math.max(0,Math.min(1,B.r-Math.hypot(x+.5-B.x,y+.5-B.y)+.5));if(!a)continue;const i=(y*320+x)*4,z=D[i+2]/40,c=z==2?mix(mix(b,bc,D[i]/255),bf,D[i+1]/255):mix(mix(b,bc,z==1?D[i]/255:0),[0,0,0],z==1?D[i+1]/255:0),q=(y*320+(left?319-x:x))*4;for(let k=0;k<3;k++)o[q+k]=Math.round(o[q+k]*(1-a)+c[k]*a)}};
