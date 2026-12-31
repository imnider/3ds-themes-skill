// Finds where to draw small folder details so they look even at every size.
// When scaled down, a 3-texel bar can show as 1 or 2 pixels depending on its starting column.
// Usage: node symmetry.js closed|open pair width from to [0,3,6]    symmetric pairs (eyes); the list holds the blocks on each side
//        node symmetry.js closed|open row width count               most even spacing for a row of identical dots
//        node symmetry.js closed|open height height from to         rows (v) where a horizontal line looks sharpest
const {FOLDER}=require('./simulate.js');const[,,c,mode,A,B,C,G='0']=process.argv,w=+A;if(!FOLDER[1][c]||!['pair','row','height'].includes(mode)||!(w>0)){console.error('Usage: node symmetry.js closed|open pair|row|height width ...');process.exit(1)}
const WEIGHT={1:.6,2:.8,3:1.5,4:1.5},M=c=='closed'?37:41.5;
const profile=(n,a,axis)=>{const p=FOLDER[n][c],k=p[axis],o=p[2+axis],r=[];for(let x=-60;x<60;x++){const u=(x+.5-o)/k-.5,f=Math.floor(u),h=u-f,z=(f>=a&&f<a+w?1-h:0)+(f+1>=a&&f+1<a+w?h:0);if(z>.02)r.push(z)}return r};
const diff=(a,b)=>{let d=0;for(let i=0;i<Math.max(a.length,b.length);i++)d+=Math.abs((a[i]||0)-(b[i]||0));return d},sorted=a=>[...a].sort((x,y)=>y-x),txt=a=>a.map(v=>v.toFixed(1)).join('/');
let R=[];
if(mode=='pair'){const g=G.split(',').map(Number);for(let a=+B;a<=+C;a++)for(let e=-1;e<=1;e++){const bs=g.map(d=>2*M-w-a-d+e);if(!Number.isInteger(bs[0]))continue;let s=Math.abs(e)*.4;for(const n in WEIGHT)g.forEach((d,i)=>{s+=WEIGHT[n]*diff(sorted(profile(n,a+d,0)),sorted(profile(n,bs[i],0)))/g.length});R.push([s,`left u=${g.map(d=>a+d)}  right u=${bs}  size 3: ${g.map((d,i)=>txt(profile(3,a+d,0))+' | '+txt(profile(3,bs[i],0))).join('  ')}`])}}
if(mode=='row'){const N=+B;for(let p=w+1;p<=w+6;p++){const t=(N-1)*p+w,u0=Math.round(M-t/2);for(let o=-1;o<=1;o++){let s=Math.abs(o)*.3;for(const n in WEIGHT){const q=[...Array(N)].map((_,i)=>sorted(profile(n,u0+o+i*p,0)));for(let i=1;i<N;i++)s+=WEIGHT[n]*diff(q[0],q[i])/(N-1)}R.push([s,`starts at u=${u0+o}, every ${p}`])}}}
if(mode=='height')for(let a=+B;a<=+C;a++){let s=0;for(const n in WEIGHT)s+=WEIGHT[n]*profile(n,a,1).reduce((t,v)=>t+Math.min(v,1-v),0);R.push([s,`v=${a}  size 3: ${txt(profile(3,a,1))}`])}
R.sort((a,b)=>a[0]-b[0]).slice(0,6).forEach(r=>console.log(r[0].toFixed(2),r[1]));console.log('(lower is better; above 2 it shows)');
