// Compares proposals exactly as the console shows them, in a single image.
// Usage: node proposal.js output.png base.bin folder1 [folder2 ...] [--icons a.png,b.png]
// Each folder holds the PNGs that change (names from extract.js) and optionally colors.json; "current" shows the base unchanged.
// Columns: proposals in the given order. Rows: size 3, size 4, size 5 and folder opening.
const fs=require('fs'),path=require('path'),P=require('./png.js'),S=require('./simulate.js');const a=process.argv.slice(2),i=a.indexOf('--icons'),ex=i<0?[]:a.splice(i,2)[1].split(',').map(P.read);const[out,base,...dirs]=a;
if(!dirs.length){console.error('Usage: node proposal.js output.png base.bin folder1 [folder2 ...] [--icons ...]');process.exit(1)}
const N={top:'top',bottom:'bottom','folder-closed':'closed','folder-open':'open','frame-large':'large','frame-small':'small'},DIM={closed:[128,64],open:[128,64],large:[64,128],small:[32,64]},I=[...ex,...['f4f4f4','f0a020','2090c0','303030','18a088'].map(S.solid)];
const V=[[3,0],[4,0],[5,0],[5,.3]],cw=200,ch=176,x0=16,y0=36,Z=2,W=dirs.length*cw*Z,H=V.length*ch*Z,o=Buffer.alloc(W*H*4,255);
dirs.forEach((d,c)=>{const t=S.readTheme(base);if(d!='current'){let n=0;for(const k in N){const f=path.join(d,k+'.png');if(!fs.existsSync(f))continue;const m=P.read(f),q=DIM[N[k]];if(q&&(m.w!=q[0]||m.h!=q[1]))throw new Error(`${f}: ${m.w}x${m.h}, must be ${q.join('x')}`);t[N[k]]=m;n++}const j=path.join(d,'colors.json');if(fs.existsSync(j)){const v=JSON.parse(fs.readFileSync(j));for(const g in v)t.colors[g]=v[g]&&{...t.colors[g],...v[g]};n++}if(!n)throw new Error('no PNG or colors.json in '+d)}
 V.forEach(([size,panel_],r)=>{const f=S.SIZE[size].n;let k=0;const m=[0,'card',panel_?'open':'closed',1,2,3,4,5,6,7,8,9];const s=S.renderScreen(t,size,(x,y)=>m[x*f+y]??null,I,panel_?{panel:panel_}:{});
  for(let y=0;y<ch*Z;y++)for(let x=0;x<cw*Z;x++){const p=((y0+(y/Z|0))*320+x0+(x/Z|0))*4;s.px.copy(o,((r*ch*Z+y)*W+c*cw*Z+x)*4,p,p+3)}})});
P.write(out,W,H,o);console.log('done',out,'| columns:',dirs.map(d=>path.basename(d)).join(', '));
