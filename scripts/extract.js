// Extracts the textures of a body_LZ.bin as PNG. Usage: node extract.js body_LZ.bin folder
const fs=require('fs'),path=require('path'),P=require('./png.js'),t=require('./simulate.js').readTheme(process.argv[2]),d=process.argv[3];
fs.mkdirSync(d,{recursive:true});const N={top:'top',bottom:'bottom',closed:'folder-closed',open:'folder-open',large:'frame-large',small:'frame-small'};
for(const k in N)if(t[k]){P.write(path.join(d,N[k]+'.png'),t[k].w,t[k].h,t[k].px);console.log(N[k],t[k].w+'x'+t[k].h)}
