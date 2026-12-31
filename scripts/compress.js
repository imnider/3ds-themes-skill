// LZ11 compressor (Nintendo)
function comp(d){const N=d.length,o=[0x11,N&255,N>>8&255,N>>16],head=new Int32Array(1<<16).fill(-1),prev=new Int32Array(N);
const ins=i=>{if(i+2<N){const k=((d[i]<<8|d[i+1])*31+d[i+2]*7919)&65535;prev[i]=head[k];head[k]=i}};
let i=0;while(i<N){const fp=o.length;o.push(0);for(let bit=7;bit>=0&&i<N;bit--){let bl=0,bd=0;
if(i+2<N){let c=head[((d[i]<<8|d[i+1])*31+d[i+2]*7919)&65535],t=0;while(c>=0&&i-c<=4096&&t++<512){const D=i-c;if(D>=2){let l=0;while(l<0xffff&&i+l<N&&d[c+l]===d[i+l])l++;if(l>bl){bl=l;bd=D}}c=prev[c]}}
if(bl>=3){o[fp]|=1<<bit;const D=bd-1;if(bl<=16)o.push((bl-1)<<4|D>>8,D&255);else if(bl<=0x110){const l=bl-0x11;o.push(l>>4,(l&15)<<4|D>>8,D&255)}else{const l=bl-0x111;o.push(0x10|l>>12,l>>4&255,(l&15)<<4|D>>8,D&255)}
for(let k=0;k<bl;k++)ins(i+k);i+=bl}else{o.push(d[i]);ins(i);i++}}}
while(o.length%4)o.push(0);return Buffer.from(o)}
exports.comp=comp;
