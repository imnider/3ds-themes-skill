// Menu shown when a folder is opened (bottom screen). Identical at the 5 grid sizes.
// Measured on direct captures of two themes: every piece mixes the theme's "main", "light" and "dark" colors.
const UI=require('./ui.js');
const M=exports.MENU={panel:{x:10.63,y:64.69,y1:207.31,r:4.5},tab:{x:24.7,x1:93.3,y:45,r:9,opacity:.97},slots:{x:76,y:138,step:84,n:3},
 rim:[[.3,.2,.07],[1.3,.05,.04],[2.3,.01,0]], // [distance to the edge, share of light, share of dark]
 rows:[[.06,.47],[.85,0],[.91,0],[.8,0],[.63,.02],[.44,.02],[.32,.02],[.26,.05],[.23,.06],[.19,.11],[.17,.13],[.13,.17],[.13,.18],[.11,.22],[.12,.23],[.12,.25],[.12,.27],[.08,.32],[.08,.32],[.08,.32]], // tab, from y=45: [light, dark]
 dim:[[38,0],[42,.01],[46,.04],[50,.07],[54,.11],[58,.15],[62,.17],[66,.19],[80,.2],[190,.265],[210,.28],[222,.29],[240,.29]],
 shadow:{strength:.25,blur:5,drop:4}};
const erf=z=>{const t=1/(1+.3275911*Math.abs(z)),v=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return z<0?-v:v},Q=z=>.5*(1+erf(z/Math.SQRT2));
const table=(T,v)=>{if(v<=T[0][0])return T[0].slice(1);for(let i=1;i<T.length;i++)if(v<=T[i][0]){const a=T[i-1],b=T[i],k=(v-a[0])/(b[0]-a[0]);return a.slice(1).map((q,j)=>q+(b[j+1]-q)*k)}return T[T.length-1].slice(1)};
exports.draw=(o,colors,op=1)=>{const W=320,H=240,c=(g,k,d)=>UI.color(colors,g,k,d),cov=d=>Math.max(0,Math.min(1,d+.5)),put=(x,y,q,a)=>{const i=(y*W+x)*4;for(let k=0;k<3;k++)o[i+k]=Math.round(o[i+k]+(q[k]-o[i+k])*a*op)};
 const A=M.panel,B=M.tab,S=M.shadow,K=M.slots,p=['main','light','dark'].map(k=>c('folder-panel',k)),v=['main','light','dark'].map(k=>c('folder-back',k)),tab=UI.rr(B.x,B.y,B.x1,B.y+60,B.r),panel=UI.rr(A.x,A.y,W+40,A.y1,A.r);
 // darkening and shadow, tab, and its arrow
 for(let y=36;y<H;y++)for(let x=0;x<W;x++){const X=x+.5,Y=y+.5,s=S.blur,cast=S.strength*Q((X-A.x)/s)*(Q((Y-A.y-S.drop)/s)-Q((Y-A.y1-S.drop)/s));put(x,y,[0,0,0],1-(1-table(M.dim,Y)[0])*(1-cast));
  const d=-tab(X,Y),n=y-B.y;if(d>-.5&&n>=0&&n<M.rows.length){const[l,k]=M.rows[n];put(x,y,UI.mix(...v,...(n<9?[l,k]:d<1?[0,.55]:d<2?[.14,.22]:[Math.max(0,l-.05*Math.max(0,1-(d-2)/8)),k])),cov(d)*B.opacity)}}
 UI.back(o,colors,op);
 for(let y=Math.floor(A.y)-1;y<=A.y1+1;y++)for(let x=0;x<W;x++){const d=-panel(x+.5,y+.5);if(d>-.5)put(x,y,UI.mix(...p,...(d>3.2?[0,0]:table([...M.rim,[3.2,0,0]],d))),cov(d))}
 for(let i=0;i<K.n;i++)UI.slot(o,K.x+i*K.step,K.y,p[1],p[2],op);
 UI.arrow(o,colors);if(op==1){const a=c('cursor','main','50c0e0'),b=c('cursor','glow','ffffff');UI.cursor(o,a.map((q,k)=>q+(b[k]-q)*.73))}};
