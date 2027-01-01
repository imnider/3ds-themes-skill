const z=require('zlib'),fs=require('fs');
// zlib.crc32 only exists in recent Node versions
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc32=b=>{let c=~0;for(const v of b)c=CRC[(c^v)&255]^c>>>8;return~c>>>0};
exports.write=(f,w,h,px)=>{const s=w*4,r=Buffer.alloc((s+1)*h);for(let y=0;y<h;y++)px.copy(r,y*(s+1)+1,y*s,y*s+s);
const ch=(t,d)=>{const x=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc32(x));return Buffer.concat([l,x,c])};
const i=Buffer.alloc(13);i.writeUInt32BE(w,0);i.writeUInt32BE(h,4);i[8]=8;i[9]=6;fs.writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',i),ch('IDAT',z.deflateSync(r,{level:9})),ch('IEND',Buffer.alloc(0))]))};
exports.read=f=>{const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20),n=b[25]==6?4:3;let p=8,d=[];while(p<b.length){const l=b.readUInt32BE(p);if(b.toString('latin1',p+4,p+8)=='IDAT')d.push(b.subarray(p+8,p+8+l));p+=l+12}
const r=z.inflateSync(Buffer.concat(d)),s=w*n,o=Buffer.alloc(s*h);for(let y=0;y<h;y++){const t=r[y*(s+1)];for(let x=0;x<s;x++){const a=x>=n?o[y*s+x-n]:0,u=y?o[(y-1)*s+x]:0,c=x>=n&&y?o[(y-1)*s+x-n]:0;let v=r[y*(s+1)+1+x];if(t==1)v+=a;else if(t==2)v+=u;else if(t==3)v+=(a+u)>>1;else if(t==4){const q=a+u-c,A=Math.abs(q-a),B=Math.abs(q-u),C=Math.abs(q-c);v+=A<=B&&A<=C?a:B<=C?u:c}o[y*s+x]=v}}
const px=Buffer.alloc(w*h*4,255);for(let i=0;i<w*h;i++){for(let k=0;k<n;k++)px[i*4+k]=o[i*n+k]}return{w,h,px}};
