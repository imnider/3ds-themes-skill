// Extracts frames from an mp4 using a Chromium-based browser (it must support H.264; some Chromium builds do not). node frames.js video_folder output sheet name | frames name t0 t1 step
const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');const browser=require('../scripts/browser.js').find();if(!browser){console.error('No browser found (Edge, Chrome, Chromium or Brave). Set BROWSER_PATH.');process.exit(1)}
const [,,V,O,mode,n,t0,t1,step]=process.argv;
const html=`<video id=v muted playsinline preload=auto></video><script>
const q=new URLSearchParams(location.search),v=document.getElementById('v');const send=(name,b)=>fetch('/save?name='+encodeURIComponent(name),{method:'POST',body:b});
const seek=t=>new Promise(r=>{v.onseeked=()=>r();v.currentTime=t});
(async()=>{try{v.src='/v/${n}.mp4';await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error('codec '+v.error.message));setTimeout(()=>j(new Error('timeout')),15000)});
const W=v.videoWidth,H=v.videoHeight,D=v.duration;const c=document.createElement('canvas'),x=c.getContext('2d');
if('${mode}'=='sheet'){const N=20,w=Math.round(W>H?384:216),h=Math.round(w*H/W);c.width=w*5;c.height=h*4;for(let i=0;i<N;i++){const t=D*(i+.5)/N;await seek(t);x.drawImage(v,i%5*w,(i/5|0)*h,w,h);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.strokeText(t.toFixed(2),i%5*w+6,(i/5|0)*h+24);x.fillText(t.toFixed(2),i%5*w+6,(i/5|0)*h+24)}await send('s${n}.png',await new Promise(r=>c.toBlob(r)))}
else{c.width=W;c.height=H;for(let t=${+t0||0};t<=${+t1||0}+1e-6;t+=${+step||1}){await seek(t);x.drawImage(v,0,0);await send('v${n}_'+t.toFixed(3)+'.png',await new Promise(r=>c.toBlob(r)))}}
await send('done',W+'x'+H+' '+D.toFixed(3)+'s')}catch(e){await send('done','ERROR '+e.message)}})()</script>`;
let ch;const prof=path.join(require('os').tmpdir(),'frames_v'+n+'_'+process.pid);const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');if(u.pathname=='/')return r.setHeader('content-type','text/html'),r.end(html);
 if(u.pathname.startsWith('/v/')){const f=path.join(V,path.basename(decodeURIComponent(u.pathname))),z=fs.statSync(f).size,m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');const a=m?+m[1]:0,b=m&&m[2]?+m[2]:z-1;r.writeHead(m?206:200,{'content-type':'video/mp4','accept-ranges':'bytes','content-length':b-a+1,...(m?{'content-range':`bytes ${a}-${b}/${z}`}:{})});return fs.createReadStream(f,{start:a,end:b}).pipe(r)}
 if(u.pathname=='/save'){const p=[];q.on('data',d=>p.push(d)).on('end',()=>{r.end();const b=Buffer.concat(p),k=u.searchParams.get('name');if(k=='done'){console.log(n,b.toString());ch.kill();srv.close();setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true})}catch{}process.exit()},800)}else fs.writeFileSync(path.join(O,path.basename(k)),b)});return}r.writeHead(404).end()});
srv.listen(0,'127.0.0.1',()=>{ch=cp.spawn(browser,['--headless=new','--autoplay-policy=no-user-gesture-required','--no-first-run','--user-data-dir='+prof,'http://127.0.0.1:'+srv.address().port+'/'],{stdio:'ignore'})});
setTimeout(()=>{console.log(n,'no response');ch.kill();process.exit(1)},55000);
