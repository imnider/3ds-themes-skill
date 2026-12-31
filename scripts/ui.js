// Console interface drawn over the theme: status bar, shortcuts, corner buttons, bottom bar and arrows.
// The icons come from ui-art.js; the colors are mixed from the theme with tables solved from direct captures of two themes.
const ART=require('./ui-art.js'),art={},load=n=>(art[n]=art[n]||ART.load(n)).px;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(T,v)=>{if(v<=T[0][0])return T[0].slice(1);for(let i=1;i<T.length;i++)if(v<=T[i][0]){const a=T[i-1],b=T[i],k=(v-a[0])/(b[0]-a[0]);return a.slice(1).map((q,j)=>q+(b[j+1]-q)*k)}return T[T.length-1].slice(1)};
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),DEF={main:'dcdce0',light:'ffffff',dark:'b0b0b8'};
exports.color=(C,g,c,d)=>rgb((C&&C[g]&&C[g][c]||d||DEF[c]||'707078').slice(0,6));
// l = share of "light", d = share of "dark" over "main"
const mix=exports.mix=(m,L,D,l,d)=>m.map((v,k)=>v+(L[k]-v)*l+(D[k]-v)*d);
// Shapes: distance to the edge, negative inside
const circle=(x,y,r)=>(X,Y)=>Math.hypot(X-x,Y-y)-r;
const rr=exports.rr=(x0,y0,x1,y1,r)=>(X,Y)=>{const a=Math.max(x0+r-X,X-x1+r),b=Math.max(y0+r-Y,Y-y1+r);return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r};
const line=(x0,y0,x1,y1,w)=>(X,Y)=>{const a=x1-x0,b=y1-y0,t=clamp(((X-x0)*a+(Y-y0)*b)/(a*a+b*b||1));return Math.hypot(X-x0-t*a,Y-y0-t*b)-w/2};
const path=(p,w)=>any(...p.slice(1).map((q,i)=>line(...p[i],...q,w)));
const any=(...f)=>(X,Y)=>Math.min(...f.map(g=>g(X,Y))),cut=(f,...g)=>(X,Y)=>Math.max(f(X,Y),...g.map(q=>-q(X,Y))),ring=(f,w)=>(X,Y)=>Math.abs(f(X,Y))-w/2,grow=(f,w)=>(X,Y)=>f(X,Y)-w;
// Paints a shape on an RGBA buffer. color and alpha may depend on the pixel.
const paint=exports.paint=(o,W,[x0,y0,x1,y1],f,color,alpha=1)=>{const H=o.length/4/W;for(let y=Math.max(0,Math.floor(y0));y<Math.min(H,y1);y++)for(let x=Math.max(0,Math.floor(x0));x<Math.min(W,x1);x++){const X=x+.5,Y=y+.5,a=clamp(.5-f(X,Y))*(typeof alpha=='function'?alpha(X,Y):alpha);if(a<=0)continue;const c=typeof color=='function'?color(X,Y):color,i=(y*W+x)*4;for(let k=0;k<3;k++)o[i+k]=clamp(Math.round(o[i+k]+(c[k]-o[i+k])*a),0,255)}};

const over=(o,i,D,j)=>{const a=D[j+3]/255;if(a)for(let k=0;k<3;k++)o[i+k]=Math.round(o[i+k]+(D[j+k]-o[i+k])*a)};

// ---------- shortcuts of the bottom screen ----------
exports.shortcuts=o=>{const D=load('ui-bottom');for(let y=0;y<34;y++)for(let x=55;x<264;x++){const i=(y*320+x)*4;over(o,i,D,i-4)}};

// ---------- corner buttons of the bottom screen ----------
// The corners piece: R = share of border or icon, G = share of "light", B = zone x80 (1 background and border, 2 icons), A = opacity;
// its lower half holds "enlarge" and "shrink" disabled.
// Icons mix "icon" with 45% of "icon-light". Video compression blurred their edges in the captures, so they are sharpened here.
const E=exports.CORNER={x:51.75,y:32.25,r:9}; // outline of the buttons
exports.corners=(o,C,{enlarge=true,shrink=true}={})=>{const D=load('corners'),c=(k,d)=>exports.color(C,'bottom-corner',k,d),m=c('main'),L=c('light'),b=c('dark','ffffff'),ic=mix(c('icon'),c('icon-light',C&&C['bottom-corner']&&C['bottom-corner'].icon),[0,0,0],.45,0);
 for(let y=0;y<34;y++)for(let x=0;x<320;x++){const off=x>=264&&(x<293?!enlarge:x>=296&&!shrink),i=((off?y+34:y)*320+x)*4,a=D[i+3]/255;if(!a)continue;
  const icon=D[i+2]==160,t=icon?clamp((D[i]/255-.15)/.65):D[i]/255,n=D[i+1]/255,e=icon?ic:b,q=(y*320+x)*4;for(let k=0;k<3;k++){const v=m[k]*(1-t)+e[k]*t;o[q+k]=Math.round(o[q+k]*(1-a)+(v+(L[k]-v)*n)*a)}}};

// ---------- bottom bar: [light, dark] for each row from y=214, solved from two themes ----------
const BAR=[[.8,0],[.78,0],[.5,0],[.29,0],[.19,.02],[.14,.02],[.13,.01],[.1,.01],[.09,0],[.07,0],[.04,.02],[.03,.01],[.02,.01],[.01,.01],[0,.02],[0,.04],[0,.06],[0,.08],[0,.1],[0,.11],[0,.13],[0,.14],[0,.17],[0,.18],[0,.2],[0,.21]];
exports.bar=(o,C)=>{const c=k=>exports.color(C,'open',k),m=c('main'),L=c('light'),D=c('dark');paint(o,320,[0,213,320,240],rr(0,214.5,320,270,9),(X,Y)=>mix(m,L,D,...BAR[clamp(Math.floor(Y)-214,0,25)]))};

// ---------- side arrow: [distance to the edge, light, dark] at four heights, solved from two themes ----------
const RIM=[[100,[[.5,.41,.07],[1.5,.33,.01],[2.5,.23,.02],[3.5,.16,.02],[4.5,.12,.02],[6.5,.07,.03],[12.5,.09,.08]]],[112,[[.5,.54,.04],[1.5,.45,.01],[2.5,.34,.01],[3.5,.24,.02],[4.5,.15,.03],[5.5,.09,.05],[7.5,.05,.06],[14,.06,.06]]],[135,[[.5,.54,.04],[1.5,.42,.02],[2.5,.29,.02],[3.5,.18,.02],[4.5,.08,.04],[6.5,.03,.08],[9,.03,.1],[14,.04,.08]]],[146,[[.5,.36,.06],[1.5,.2,.03],[2.5,.09,.04],[3.5,.02,.1],[4.5,.01,.15],[6,.02,.18],[12,.05,.16]]]];
const BUTTON=exports.BUTTON={x:340.75,y:123,r:40.5};
exports.arrow=(o,C,left)=>{const c=k=>exports.color(C,'arrow-button',k),m=c('main'),L=c('light'),D=c('dark'),n=exports.color(C,'arrow','normal'),B=BUTTON,x0=left?320-B.x:B.x,f=circle(x0,B.y,B.r),box=left?[0,80,28,168]:[292,80,320,168];
 paint(o,320,box,f,(X,Y)=>{const d=-f(X,Y);return mix(m,L,D,...lerp(RIM.map(([y,t])=>[y,...lerp(t,d)]),Y))});
 const A=load('folder-menu');for(let y=108;y<138;y++)for(let x=294;x<320;x++){const i=(y*320+x)*4,q=(y*320+(left?319-x:x))*4;if(A[i+2]==80)for(let k=0;k<3;k++)o[q+k]=Math.round(o[q+k]+(n[k]-o[q+k])*A[i+1]/255)}};

// ---------- pieces of the open folder menu ----------
const piece=(o,zone,c,op)=>{const D=load('folder-menu');for(let i=0;i<D.length;i+=4)if(D[i+2]==zone)for(let k=0;k<3;k++)o[i+k]=Math.round(o[i+k]+(c[k]-o[i+k])*D[i+3]/255*op)};
exports.back=(o,C,op=1)=>piece(o,120,exports.color(C,'folder-back','arrow'),op);
exports.cursor=(o,c,op=1)=>piece(o,200,c,op);
exports.slot=(o,x,y,L,D,op=1)=>{const f=rr(x-13,y-12,x+13,y+12,4),box=[x-15,y-14,x+15,y+14];paint(o,320,box,f,D,(X,Y)=>op*(Y<y-7?.17-.03*(Y-y+12):.02));paint(o,320,box,cut(f,grow(f,-1)),L,(X,Y)=>Y<y-8?0:.1*op)};

// ---------- top screen: 412 px wide, 6 hidden on each side ----------
const letter={Y:(x,y)=>any(path([[x-3,y-4],[x,y],[x+3,y-4]],1.7),line(x,y,x,y+4,1.7)),L:(x,y)=>path([[x-2.2,y-4],[x-2.2,y+4],[x+2.8,y+4]],1.7),R:(x,y)=>any(path([[x-2.5,y+4],[x-2.5,y-4],[x+1,y-4],[x+2.4,y-2],[x+1,y],[x-2.5,y]],1.7),line(x,y,x+2.8,y+4,1.7))};
const camera=(x,y,k=1)=>cut(any(rr(x-8*k,y-4.5*k,x+8*k,y+6.5*k,2*k),rr(x-3.5*k,y-7*k,x+3.5*k,y-2*k,1.5*k)),circle(x,y+k,3.1*k));
exports.top=(o,C)=>{const W=412,D=load('ui-top'),c=k=>exports.color(C,'top-corner',k),m=c('main'),t=c('text');
 // corner buttons: they let 16% of the background through and fade in at the top
 for(const s of[0,1]){const X0=x=>s?W-x:x,f=(X,Y)=>{const x=X0(X)-6,e=lerp([[216,73.5],[218.5,77],[222.5,79.7],[226.5,81.3],[230.5,82.3],[234.5,83.6],[238.5,85.3]],Y)[0];return Math.max(x-e,215-Y)};paint(o,W,s?[318,214,412,240]:[0,214,94,240],f,(X,Y)=>mix(m,c('light'),c('shadow'),.05,Y>223&&Y<235?.08:0),(X,Y)=>.84*clamp((Y-214.4)/4.4))}
 paint(o,W,[18,217,46,240],cut(ring(rr(21,221.5,38,235,2),1.8),grow(camera(38,232.6,.75),1.8)),t);paint(o,W,[26,217,50,240],camera(38,232.6,.75),t);
 paint(o,W,[52,217,76,240],any(ring(circle(64,229,7.4),1.6),letter.Y(64,229)),t);
 paint(o,W,[328,217,352,240],camera(340,229),t);
 for(const[x,k]of[[362.2,'L'],[394,'R']])paint(o,W,[x-10,217,x+10,240],any(ring(rr(x-7,222,x+7,236,3),1.6),letter[k](x,229)),t);paint(o,W,[372,220,385,238],any(line(374.8,229,381.2,229,1.8),line(378,225.8,378,232.2,1.8)),t)
 for(let i=0;i<D.length;i+=4)over(o,i,D,i)}; // status bar
if(require.main===module){console.error('This file is a library: use preview.js to see the interface.');process.exit(1)}
