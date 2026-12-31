const fs=require('fs');
exports.dec=b=>{let n=b.readUIntLE(1,3),p=4;if(!n){n=b.readUInt32LE(4);p=8}
const o=Buffer.alloc(n);let q=0,bad=0,min=1e9;
while(q<n){if(p>=b.length){console.log('INPUT EXHAUSTED at out',q);break}const f=b[p++];for(let i=7;i>=0&&q<n;i--){if(f>>i&1){let h=b[p]>>4,l,d;
if(h==0){l=((b[p]&15)<<4|b[p+1]>>4)+0x11;d=((b[p+1]&15)<<8|b[p+2])+1;p+=3}
else if(h==1){l=((b[p]&15)<<12|b[p+1]<<4|b[p+2]>>4)+0x111;d=((b[p+2]&15)<<8|b[p+3])+1;p+=4}
else{l=h+1;d=((b[p]&15)<<8|b[p+1])+1;p+=2}
if(d>q)bad++;min=Math.min(min,d);if(q+l>n)console.log('OVERRUN',q+l-n);
while(l--&&q<n){o[q]=o[q-d];q++}}else o[q++]=b[p++]}}
if(bad||q!==n)throw new Error('corrupt LZ11 data');return o}
if(require.main===module){const o=exports.dec(fs.readFileSync(process.argv[2]));fs.writeFileSync(process.argv[3],o)}
