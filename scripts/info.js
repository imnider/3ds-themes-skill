// Creates info.smdh. Usage: node info.js icon48x48.png info.smdh "Title" "Author" ["Description"]
const fs=require('fs'),P=require('./png.js');const [,,ic,out,ti,au,de]=process.argv;if(!au){console.error('Usage: node info.js icon.png info.smdh "Title" "Author" ["Description"]');process.exit(1)}
const im=P.read(ic);if(im.w!=48||im.h!=48)throw new Error('the icon must be 48x48');const s=Buffer.alloc(0x36c0);s.write('SMDH');
for(const[t,m]of[[ti,0x40],[de||ti,0x80],[au,0x40]])if(t.length>=m)throw new Error('text too long: '+t);
for(let i=0;i<12;i++){const o=8+i*512;s.write(ti,o,'utf16le');s.write(de||ti,o+0x80,'utf16le');s.write(au,o+0x180,'utf16le')}s[0x200f]=0x80;
const p24={w:24,h:24,px:Buffer.alloc(24*24*4,255)};for(let y=0;y<24;y++)for(let x=0;x<24;x++)for(let k=0;k<3;k++)p24.px[(y*24+x)*4+k]=Math.round([[0,0],[1,0],[0,1],[1,1]].reduce((a,[i,j])=>a+im.px[((y*2+j)*48+x*2+i)*4+k],0)/4);
const put=(m,o)=>{for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){let z=0;for(let k=0;k<3;k++)z|=((x>>k&1)<<2*k)|((y>>k&1)<<2*k+1);const i=(y*m.w+x)*4;s.writeUInt16LE(Math.round(m.px[i]*31/255)<<11|Math.round(m.px[i+1]*63/255)<<5|Math.round(m.px[i+2]*31/255),o+(((y>>3)*(m.w>>3)+(x>>3))*64+z)*2)}};put(p24,0x2040);put(im,0x24c0);fs.writeFileSync(out,s);console.log('done',out);
