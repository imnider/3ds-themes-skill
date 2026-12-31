// Replaces textures in a working body_LZ.bin without touching anything else.
// Usage: node build.js base.bin output.bin folder   (PNGs named as in extract.js; missing ones stay unchanged)
const fs=require('fs'),path=require('path'),P=require('./png.js'),{dec}=require('./lz.js'),{comp}=require('./compress.js');
const [,,base,out,dir]=process.argv,b=dec(fs.readFileSync(base)),u=o=>b.readUInt32LE(o);
const T=[['top',u(0xc)==3&&u(0x18),u(0x10)==1?512:1024,256,2],['bottom',u(0x20)==3&&u(0x28),u(0x24)==1?512:1024,256,2],['folder-closed',u(0x3c)&&u(0x40),128,64,3],['folder-open',u(0x3c)&&u(0x44),128,64,3],['frame-large',u(0x50)&&u(0x54),64,128,3],['frame-small',u(0x50)&&u(0x58),32,64,3]];
let k=0;for(const[n,off,w,h,bpp]of T){const f=path.join(dir,n+'.png');if(!fs.existsSync(f))continue;if(!off)throw new Error('the base theme has no '+n);const im=P.read(f);if(im.w!=w||im.h!=h)throw new Error(`${n}: ${im.w}x${im.h}, must be ${w}x${h}`);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let i=0;i<3;i++)m|=((x>>i&1)<<2*i)|((y>>i&1)<<2*i+1);const p=off+(((y>>3)*(w>>3)+(x>>3))*64+m)*bpp,q=(y*w+x)*4,[r,g,B]=im.px.subarray(q,q+3);if(bpp==3){b[p]=B;b[p+1]=g;b[p+2]=r}else b.writeUInt16LE(Math.round(r*31/255)<<11|Math.round(g*63/255)<<5|Math.round(B*31/255),p)}k++}
const z=comp(b);if(!dec(z).equals(b))throw new Error('compression round trip failed');if(z.length>0x150000)throw new Error('compressed size exceeds 0x150000 bytes');fs.writeFileSync(out,z);console.log(k,'textures replaced;',z.length,'bytes ->',out);
