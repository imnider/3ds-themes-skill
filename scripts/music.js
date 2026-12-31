// 16-bit PCM WAV -> looping stereo bgm.bcstm. Usage: node music.js song.wav bgm.bcstm [--db N]
// --db raises or lowers the volume; a limiter prevents clipping. Reports the average volume (RMS) at the end.
const fs=require('fs'),{enc,readWav}=require('./dsp.js');const a=process.argv.slice(2),i=a.indexOf('--db'),db=i<0?0:+a.splice(i,2)[1];const[src,out]=a;
if(!out||!isFinite(db)){console.error('Usage: node music.js song.wav bgm.bcstm [--db N]');process.exit(1)}
const w=readWav(src),N=w.channels[0].length,g=10**(db/20),cap=32767*10**(-1/20);if(w.channels.length>2)throw new Error('use a mono or stereo WAV');if(w.R>48000)throw new Error('maximum sample rate: 48000 Hz');
// look-ahead limiter, identical on both channels
const W=160,mn=new Float64Array(N).fill(1);let limited=0;for(let t=0;t<N;t++){let p=0;for(const c of w.channels)p=Math.max(p,Math.abs(c[t]*g));if(p>cap){limited++;const k=cap/p;for(let j=Math.max(0,t-W);j<=Math.min(N-1,t+W);j++)if(k<mn[j])mn[j]=k}}
const cs=new Float64Array(N+1);for(let t=0;t<N;t++)cs[t+1]=cs[t]+mn[t];
const y=w.channels.map(c=>Int16Array.from(c,(v,t)=>{const p=Math.max(0,t-W),q=Math.min(N,t+W+1);return Math.max(-32768,Math.min(32767,Math.round(v*g*(cs[q]-cs[p])/(q-p))))}));
const E=y.map(enc),C=[E[0],E[1]||E[0]];const SP=0x3800,BS=0x2000,nb=Math.ceil(N/SP),ls=N-(nb-1)*SP,lb=Math.ceil(ls/14)*8,lsz=Math.floor(ls/14)*8+(ls%14?1+Math.ceil(ls%14/2):0),lp=Math.ceil(lb/32)*32;
const al=v=>Math.ceil(v/32)*32,sk=al(8+nb*8),so=0x160,doff=so+sk,dsz=0x20+(nb-1)*BS*2+lp*2,b=Buffer.alloc(doff+dsz),u=(o,...v)=>v.forEach((x,k)=>b.writeUInt32LE(x>>>0,o+k*4));
b.write('CSTM',0);u(4,0x0040feff,0x02000000,b.length,3,0x4000,0x40,0x120,0x4001,so,sk,0x4002,doff,dsz);
b.write('INFO',0x40);u(0x44,0x120,0x4100,0x18,0x101,0x5c,0x101,0x7c,0x00020102,w.R,0,N,nb,BS,SP,lsz,ls,lp,4,SP,0x1f00,0x18,0x100,0,0xffffffff,1,0x4101,0xc,0x407f,0x100,0xc,2,0x100,2,0x4102,0x14,0x4102,0x1c,0x300,0x10,0x300,0x38);
C.forEach((e,c)=>{const o=0xe8+c*0x30;e.co.forEach((v,k)=>b.writeInt16LE(v,o+k*2));b.writeUInt16LE(e.out[0],o+32);b.writeUInt16LE(e.out[0],o+38)});
b.write('SEEK',so);u(so+4,sk);for(let k=1;k<nb;k++)C.forEach((e,c)=>{const o=so+8+(k*2+c)*4;b.writeInt16LE(e.dec[k*SP-2],o);b.writeInt16LE(e.dec[k*SP-1],o+2)});
b.write('DATA',doff);u(doff+4,dsz);for(let k=0;k<nb;k++)C.forEach((e,c)=>e.out.copy(b,doff+0x20+k*BS*2+c*(k==nb-1?lp:BS),k*BS,Math.min(e.out.length,(k+1)*BS)));
fs.writeFileSync(out,b);let s=0,p=0;for(const v of C[0].dec){s+=v*v;p=Math.max(p,Math.abs(v))}const D=v=>(20*Math.log10(v/32768)).toFixed(1);
console.log('done',out,b.length,'bytes;',(N/w.R).toFixed(1)+' s;',w.R+' Hz; peak',D(p)+' dB; RMS',D(Math.sqrt(s/N))+' dB; limited samples',limited+'; fidelity',C[0].snr.toFixed(0)+' dB');
if(b.length>3371008)console.log('WARNING: over 3.3 MB; Anemone rejects music that large. Shorten the song or lower the sample rate to 32000 Hz.');
