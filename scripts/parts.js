// Draws folders and frames like the console: bilinear texture sampling, antialiased silhouette and a blurred downward shadow.
// Values fitted against a direct screen capture (320x240, no camera).
const W=320,H=240;
// ---- silhouettes in texels: at size 5 the folder shows 1:1
const rrect=(x,y,x0,y0,x1,y1,r)=>{const a=Math.max(x0+r-x,0,x-x1+r),b=Math.max(y0+r-y,0,y-y1+r);return x>=x0&&x<=x1&&y>=y0&&y<=y1&&Math.hypot(a,b)<=r};
const SILHOUETTE=exports.SILHOUETTE={
 closed:(u,v)=>rrect(u,v,2,1.8,72,62,1.8)&&!(v<5.8&&u>29.5+(v-1.8)*.6),
 back:(u,v)=>v<30&&rrect(u,v,5.4,1.5,77,40,1.5)&&!(v<5.5&&u>33.6+(v-1.5)*.5),
 front:(u,v)=>{const e=(v-19.5)/43.5,a=2.2+4.1*e,b=80.5-3.8*e;return v>=19.5&&rrect(u,v,a,0,b,63,3)}};
const memo=new WeakMap();
const withAlpha=(t,g,trim,soft)=>{const f=trim>0?(u,v)=>g(u-trim,v)&&g(u+trim,v)&&g(u,v-trim)&&g(u,v+trim):g,D=1+soft;const o={w:t.w,h:t.h,px:Buffer.from(t.px)};for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){let n=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)n+=f(x+.5+((i+.5)/4-.5)*D,y+.5+((j+.5)/4-.5)*D)?1:0;o.px[(y*t.w+x)*4+3]=n*255/16}return o};
const layers=(t,c,trim,soft)=>{const id=c+trim.toFixed(2)+'/'+soft.toFixed(2);let m=memo.get(t);if(!m)memo.set(t,m={});return m[id]??=(c=='closed'?['closed']:['back','front']).map(k=>withAlpha(t,SILHOUETTE[k],trim,soft))};
// bilinear sample with premultiplied alpha
const bil=(T,u,v,o)=>{u-=.5;v-=.5;const a=Math.floor(u),b=Math.floor(v),f=u-a,h=v-b;o[0]=o[1]=o[2]=o[3]=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=a+i,y=b+j;if(x<0||y<0||x>=T.w||y>=T.h)continue;const p=(y*T.w+x)*4,A=T.px[p+3]/255*(i?f:1-f)*(j?h:1-h);o[0]+=T.px[p]*A;o[1]+=T.px[p+1]*A;o[2]+=T.px[p+2]*A;o[3]+=A}};
// coverage map -> gaussian shadow shifted sy downwards
exports.shadow=(o,cov,bw,bh,bx,by,A,s,sy)=>{if(!(A>0))return;const R=Math.ceil(3*s+Math.abs(sy)+1),kernel=d=>{const k=[];let t=0;for(let i=-R;i<=R;i++){const e=Math.exp(-((i-d)**2)/2/s/s);k.push(e);t+=e}return k.map(v=>v/t)},kx=kernel(0),ky=kernel(sy),tmp=new Float32Array(bw*bh);
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let q=0;for(let i=-R;i<=R;i++){const X=x-i;if(X>=0&&X<bw)q+=cov[y*bw+X]*kx[i+R]}tmp[y*bw+x]=q}
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const X=bx+x,Y=by+y;if(X<0||Y<0||X>=W||Y>=H)continue;let q=0;for(let i=-R;i<=R;i++){const Z=y-i;if(Z>=0&&Z<bh)q+=tmp[Z*bw+x]*ky[i+R]}const p=(Y*W+X)*4,k=1-A*q;for(let c=0;c<3;c++)o[p+c]=o[p+c]*k}};
// p = [kx,ky,x0,y0,trim,soft] relative to the cell center; trim = edge cut and soft = edge softening, in texels; s = [strength, blur, offset]
exports.folder=(o,t,c,cx,cy,p,s)=>{const[kx,ky,X0,Y0,trim=0,soft=0]=p,L=layers(t[c],c,trim,soft),M=12,bx=Math.floor(cx+X0)-M,by=Math.floor(cy+Y0)-M,bw=Math.ceil(84*kx)+2*M,bh=Math.ceil(64*ky)+2*M,cov=new Float32Array(bw*bh),q=[0,0,0,0],F=L.map(()=>new Float32Array(bw*bh*4));
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const u=(bx+x+.5-cx-X0)/kx,v=(by+y+.5-cy-Y0)/ky;L.forEach((T,i)=>{bil(T,u,v,q);F[i].set(q,(y*bw+x)*4);cov[y*bw+x]=1-(1-cov[y*bw+x])*(1-q[3])})}
 exports.shadow(o,cov,bw,bh,bx,by,...s);
 for(const f of F)for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const X=bx+x,Y=by+y,i=(y*bw+x)*4;if(!f[i+3]||X<0||Y<0||X>=W||Y>=H)continue;const d=(Y*W+X)*4;for(let k=0;k<3;k++)o[d+k]=o[d+k]*(1-f[i+3])+f[i+k]}};
// Icon frame: the texture stores the right half and the console mirrors it. m = [side,dx,dy,radius] ; vis = visible area [width,height]
exports.frame=(o,t,vis,cx,cy,m,s)=>{const[F,dx,dy,r]=m,x0=cx+dx-F/2,y0=cy+dy-F/2,M=12,bx=Math.floor(x0)-M,by=Math.floor(y0)-M,n=Math.ceil(F)+1+2*M,cov=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=bx+x+.5,Y=by+y+.5;if(X<x0||Y<y0||X>x0+F||Y>y0+F)continue;let a=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)a+=rrect(X-.5+(i+.5)/4,Y-.5+(j+.5)/4,x0-.5,y0-.5,x0+F+.5,y0+F+.5,r+.5)?1:0;cov[y*n+x]=a/16}
 exports.shadow(o,cov,n,n,bx,by,...s);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const A=cov[y*n+x],X=bx+x,Y=by+y;if(!A||X<0||Y<0||X>=W||Y>=H)continue;let u=Math.abs((X+.5-x0)/F*2-1)*vis[0],v=(Y+.5-y0)/F*vis[1];u=Math.max(.5,Math.min(vis[0]-.5,u));v=Math.max(.5,Math.min(vis[1]-.5,v));const d=(Y*W+X)*4;u-=.5;v-=.5;const a=Math.floor(u),b=Math.floor(v),f=u-a,h=v-b,G=(i,j,c)=>t?t.px[(Math.min(vis[1]-1,b+j)*t.w+Math.min(vis[0]-1,a+i))*4+c]:239;
  for(let c=0;c<3;c++){const z=(G(0,0,c)*(1-f)+G(1,0,c)*f)*(1-h)+(G(0,1,c)*(1-f)+G(1,1,c)*f)*h;o[d+c]=o[d+c]*(1-A)+z*A}}};
// Digit in the middle of the folder: grey stroke with a light border, both translucent. c = [height,width,dy,radius,border,strokeOpacity,borderOpacity,grey,light]
const lin=(...p)=>p.slice(1).map((q,i)=>[...p[i],...q]),arc=(cx,cy,rx,ry,a,b)=>lin(...Array.from({length:13},(_,i)=>{const t=(a+(b-a)*i/12)*Math.PI/180;return[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]}));
const STROKES=[arc(.5,.5,.33,.5,0,360),lin([.27,.2],[.55,0],[.55,1]),[...arc(.5,.28,.32,.28,190,395),...lin([.762,.44],[.18,1],[.85,1])],[...arc(.48,.25,.3,.25,200,450),...arc(.48,.75,.34,.25,-90,160)],lin([.66,0],[0,.7],[1,.7]).concat(lin([.66,0],[.66,1])),[...lin([.8,0],[.27,0],[.22,.45]),...arc(.48,.68,.34,.32,-140,150)],[...arc(.5,.68,.32,.32,0,360),...lin([.68,0],[.2,.6])],lin([.15,0],[.85,0],[.42,1]),[...arc(.5,.25,.28,.25,0,360),...arc(.5,.75,.33,.25,0,360)],[...arc(.5,.32,.32,.32,0,360),...lin([.8,.4],[.32,1])]];
exports.digit=(o,n,cx,cy,[h,w,dy,g,b,ot,ob,grey=87,light=252])=>{const S=STROKES[n%10].map(([a,b,c,d])=>[(a-.5)*w,(b-.5)*h,(c-.5)*w,(d-.5)*h]),y0=cy+dy,R=g+b+1;
 for(let y=Math.max(0,Math.floor(y0-h/2-R));y<Math.min(H,y0+h/2+R);y++)for(let x=Math.max(0,Math.floor(cx-w/2-R));x<Math.min(W,cx+w/2+R);x++){let t=0,e=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const p=x+(i+.5)/4-cx,q=y+(j+.5)/4-y0;let d=1e9;for(const[a,b,c,f]of S){const l=(c-a)**2+(f-b)**2,k=Math.max(0,Math.min(1,((p-a)*(c-a)+(q-b)*(f-b))/l));d=Math.min(d,Math.hypot(p-a-k*(c-a),q-b-k*(f-b)))}if(d<g)t++;else if(d<g+b)e++}
  if(!t&&!e)continue;t*=ot/16;e*=ob/16;const i=(y*W+x)*4;for(let c=0;c<3;c++)o[i+c]=o[i+c]*(1-t-e)+grey*t+light*e}};
// Top corner buttons (bottom screen). data/corners.png: R = share of border or icon, G = black,
// B = zone x80 (1 background and border, 2 icons), A = opacity; the lower half holds "enlarge" and "shrink" disabled.
exports.corners=(o,colors,{enlarge=true,shrink=true}={})=>{const D=require('./png.js').read(require('path').join(__dirname,'data/corners.png')).px,C=colors&&colors['bottom-corner'],h=(c,d)=>{const v=(C&&C[c]||d).slice(0,6);return[0,2,4].map(i=>parseInt(v.slice(i,i+2),16))};
 const p=h('main','dcdce0'),b=h('dark','ffffff'),ic=h('icon','707078');for(let y=0;y<34;y++)for(let x=0;x<320;x++){const ap=x>=264&&(x<293?!enlarge:x>=296&&!shrink),i=((ap?y+34:y)*320+x)*4,a=D[i+3]/255;if(!a)continue;
  const t=D[i]/255,n=D[i+1]/255,c=D[i+2]==160?ic:b,q=(y*320+x)*4;for(let k=0;k<3;k++)o[q+k]=Math.round(o[q+k]*(1-a)+(p[k]*(1-t)+c[k]*t)*(1-n)*a)}};
