// DSP-ADPCM encoder and WAV reader, shared by music.js and sounds.js
const fs=require('fs');
const enc=x=>{const n=x.length,fr=Math.ceil(n/14),get=i=>i<0?0:x[i];const st=[];for(let f=0;f<fr;f++){let a=0,b=0,c=0,d=0,e=0;for(let i=f*14;i<Math.min(n,f*14+14);i++){const p=get(i-1),q=get(i-2),v=x[i];a+=p*p;b+=p*q;c+=q*q;d+=v*p;e+=v*q}st.push([a,b,c,d,e])}
 const sol=L=>{let[a,b,c,d,e]=[0,0,0,0,0];for(const s of L){const w=1/(s[0]+1e4);a+=s[0]*w;b+=s[1]*w;c+=s[2]*w;d+=s[3]*w;e+=s[4]*w}a*=1.0001;c*=1.0001;a+=1e-6;c+=1e-6;const D=a*c-b*b;const k1=(d*c-e*b)/D,k2=(a*e-b*d)/D;const cl=v=>Math.max(-3.98,Math.min(3.98,v));return isFinite(k1+k2)?[cl(k1),cl(k2)]:[0,0]};
 let K=[[0,0],[.9,0],[1.8,-.85],[1.95,-.97],[1.5,-.6],[1.2,-.4],[.5,.3],[1.9,-.92]];const err=(s,k)=>k[0]*k[0]*s[0]+2*k[0]*k[1]*s[1]+k[1]*k[1]*s[2]-2*k[0]*s[3]-2*k[1]*s[4];
 for(let it=0;it<20;it++){const g=K.map(()=>[]);st.forEach(s=>{let b=0,m=1/0;K.forEach((k,i)=>{const e=err(s,k);if(e<m){m=e;b=i}});g[b].push(s)});K=K.map((k,i)=>i&&g[i].length?sol(g[i]):k)}
 const co=K.flat().map(v=>Math.round(v*2048));const out=Buffer.alloc(fr*8);let h1=0,h2=0;const dec=new Int16Array(n);
 for(let f=0;f<fr;f++){const p=f*14,m=Math.min(14,n-p);let B=null;for(let k=0;k<8;k++)for(let s=0;s<=11;s++){let u=h1,w=h2,E=0;const nb=[],vs=[];for(let j=0;j<m;j++){const pr=co[k*2]*u+co[k*2+1]*w;let q=Math.max(-8,Math.min(7,Math.round((x[p+j]-pr/2048)/(1<<s))));let v=Math.floor((q*(1<<s)*2048+1024+pr)/2048);v=Math.max(-32768,Math.min(32767,v));E+=(v-x[p+j])**2;nb.push(q&15);vs.push(v);w=u;u=v;if(B&&E>=B.E)break}if(nb.length==m&&(!B||E<B.E))B={E,ps:k<<4|s,nb,vs,u,w}}
  out[f*8]=B.ps;B.nb.forEach((q,j)=>out[f*8+1+(j>>1)]|=j&1?q:q<<4);dec.set(B.vs,p);h1=B.u;h2=B.w}
 let e=0,s=0;for(let i=0;i<n;i++){e+=(dec[i]-x[i])**2;s+=x[i]**2}return{co,out,dec,snr:10*Math.log10(s/(e+1e-9))}};
const readWav=f=>{const b=fs.readFileSync(f);if(b.toString('latin1',0,4)!='RIFF')throw new Error(f+': not a WAV');let p=12,F,D;
 while(p+8<=b.length){const id=b.toString('latin1',p,p+4),n=b.readUInt32LE(p+4);if(id=='fmt ')F=p+8;if(id=='data')D=[p+8,Math.min(n,b.length-p-8)];p+=8+n+(n&1)}
 if(!F||!D||b.readUInt16LE(F)!=1||b.readUInt16LE(F+14)!=16)throw new Error(f+': must be 16-bit PCM');
 const c=b.readUInt16LE(F+2),n=Math.floor(D[1]/2/c);if(!n)throw new Error(f+': is empty');
 const ch=[];for(let k=0;k<c;k++)ch.push(Int16Array.from({length:n},(_,i)=>b.readInt16LE(D[0]+(i*c+k)*2)));return{R:b.readUInt32LE(F+4),channels:ch,x:c==1?ch[0]:Int16Array.from({length:n},(_,i)=>Math.round(ch.reduce((s,q)=>s+q[i],0)/c))}};
module.exports={enc,readWav};
