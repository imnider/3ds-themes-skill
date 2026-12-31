// Puts 8 sounds into a body_LZ.bin.
// Usage: node sounds.js base.bin output.bin folder   |   node sounds.js base.bin output.bin --no-sounds
// The folder holds 16-bit PCM WAVs whose names start with 1_ ... 8_, in ORDER. All 8 are required.
const fs=require('fs'),path=require('path'),{dec}=require('./lz.js'),{comp}=require('./compress.js');
const ORDER=['cursor','launch app','create folder','delete folder','unidentified 0','unidentified 1','unidentified 2','open lid'];
const {enc,readWav}=require('./dsp.js');
// CWAV with the same layout as the reference files: 2 channels, INFO 0xC0, DATA at 0x100
const cwav=(x,R)=>{const E=enc(x),n=E.out.length,ds=0x20+Math.ceil(2*n/32)*32,b=Buffer.alloc(0x100+ds),w=(o,...v)=>v.forEach((q,i)=>b.writeUInt32LE(q>>>0,o+i*4));
 b.write('CWAV',0);w(4,0x0040feff,0x02010000,b.length,2,0x7000,0x40,0xc0,0x7001,0x100,ds);b.write('INFO',0x40);w(0x44,0xc0,2|2<<16,R,0,x.length,0,2,0x7100,0x14,0x7101,0x54);
 b[0x48]=2;b[0x49]=0;for(let c=0;c<2;c++){const o=0x70+c*0x40;w(o,0x1f00|c,0x18+c*n,0x300|c,0x14,0);E.co.forEach((v,i)=>b.writeInt16LE(v,o+0x14+i*2));b.writeUInt16LE(E.out[0],o+0x34);E.out.copy(b,0x120+c*n)}
 b.write('DATA',0x100);w(0x104,ds);return{b,snr:E.snr,dec:E.dec}};
const [,,base,out,dir]=process.argv;if(!dir){console.error('Usage: node sounds.js base.bin output.bin folder|--no-sounds');process.exit(1)}
let b=dec(fs.readFileSync(base));const u=o=>b.readUInt32LE(o);
// existing sounds are only removed when they sit at the end of the file
if(u(0xb8)&&u(0xbc)){const end=u(0xc0)+u(0xbc);if(b.length-end>=16||[0x18,0x28,0x40,0x44,0x54,0x58].some(o=>u(o)>=u(0xc0)))throw new Error('the current sounds are not at the end; use a base without sounds');b=b.subarray(0,u(0xc0))}
let n=Buffer.from(b);for(const o of[0xb8,0xbc,0xc0])n.writeUInt32LE(0,o);
if(dir!='--no-sounds'){
 const q=(...v)=>{const r=Buffer.alloc(v.length*4);v.forEach((x,i)=>r.writeUInt32LE(x,i*4));return r},L=fs.readdirSync(dir),P=[q(2,0x64)];
 for(let i=0;i<8;i++){if(i==4)P.push(q(0,100,0,100,100,0,100,100,0,0,0));
  const f=L.find(f=>f.startsWith(i+1+'_')&&/\.wav$/i.test(f));if(!f)throw new Error(`missing ${i+1}_*.wav (${ORDER[i]})`);
  const w=readWav(path.join(dir,f)),c=cwav(w.x,w.R);P.push(q(c.b.length,0x50),c.b);console.log(ORDER[i]+':',(w.x.length/w.R).toFixed(2)+' s,',c.b.length+' bytes, fidelity',c.snr.toFixed(0)+' dB')}
 const s=Buffer.concat(P);if(s.length>=0x2dc00)throw new Error('the sounds take '+s.length+' bytes; the maximum is '+0x2dc00);
 const o=Math.ceil(n.length/128)*128,m=Buffer.alloc(Math.ceil((o+s.length)/16)*16);n.copy(m);s.copy(m,o);m.writeUInt32LE(1,0xb8);m.writeUInt32LE(s.length,0xbc);m.writeUInt32LE(o,0xc0);n=m}
const z=comp(n);if(!dec(z).equals(n))throw new Error('compression round trip failed');if(z.length>0x150000)throw new Error('compressed size exceeds 0x150000 bytes');fs.writeFileSync(out,z);console.log('done',out,z.length,'bytes');
