// Places console | simulator side by side and measures the difference.
// Usage: node compare.js body_LZ.bin output.png size column row closed|open frame.png [digit=8]
const path=require('path'),K=path.join(__dirname,'../scripts'),s=require(K+'/simulate.js'),P=require(K+'/png.js');const[,,body,out,T,C,R,e,file,num='8']=process.argv,n=+T,c0=+C,f0=+R,t=s.readTheme(body),w=t.bottom,g=s.SIZE[n],p=P.read(file);if(p.w!=400||p.h!=480)throw new Error('the frame must be 400x480');
const px=(x,y,c)=>p.px[((240+y)*400+40+x)*4+c];
// background scroll: the one that deviates least from the capture
let dx=0,b=1e9;for(let d=0;d<=w.w-320;d++){let q=0;for(let y=36;y<205;y+=4)for(let x=24;x<296;x+=4)q+=Math.min(40,Math.abs(px(x,y,1)-w.px[(y*w.w+x+d)*4+1]));if(q<b)b=q,dx=d}
// occupied cells: where the capture differs from the background along the top edge of the frame
const occ=(c,r)=>{const x=Math.round(g.c[0]+c*g.p),y=Math.round(g.c[1]+r*g.p-g.f/2+1);if(x>314)return false;let d=0;for(let i=-4;i<=4;i++)d+=Math.abs(px(x+i,y,1)-w.px[(y*w.w+x+i+dx)*4+1]);return d>225};
const sim=s.renderScreen(t,n,(c,r)=>c==c0&&r==f0?e:occ(c,r)?0:null,[s.solid('808080')],{digits:[+num],scroll:dx}),cx=g.c[0]+c0*g.p,cy=g.c[1]+f0*g.p,h=g.p*.6,Q=600,o=Buffer.alloc(Q*2*Q*4,255);let E=0,m=0;
for(let y=0;y<Q;y++)for(let x=0;x<Q*2-4;x++){const L=x>=Q,u=Math.floor(cx-h+(x%Q)/Q*2*h),v=Math.floor(cy-h+y/Q*2*h);if(u<0||v<0||u>319||v>239)continue;for(let c=0;c<3;c++)o[(y*Q*2+x)*4+c]=L?sim.px[(v*320+u)*4+c]:px(u,v,c)}
for(let y=Math.ceil(cy-g.p*.55);y<cy+g.p*.55;y++)for(let x=Math.ceil(cx-g.p*.5);x<Math.min(319,cx+g.p*.5);x++)for(let c=0;c<3;c++){E+=Math.abs(px(x,y,c)-sim.px[(y*320+x)*4+c]);m++}
P.write(out,Q*2,Q,o);console.log(`size ${n} ${e}: mean difference ${(E/m).toFixed(1)} of 255, background scroll ${dx} px`);
