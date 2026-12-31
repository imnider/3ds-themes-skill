// Finds Edge, Chrome, Chromium or Brave on Windows, macOS and Linux. BROWSER_PATH=/path/to/browser overrides the search.
const fs=require('fs'),path=require('path'),os=require('os');
exports.candidates=(platform=process.platform,env=process.env,home=os.homedir())=>{
 if(platform=='win32'){const roots=[env['ProgramFiles(x86)'],env.ProgramFiles,env.LOCALAPPDATA].filter(Boolean);return['Microsoft/Edge/Application/msedge.exe','Google/Chrome/Application/chrome.exe','Chromium/Application/chrome.exe','BraveSoftware/Brave-Browser/Application/brave.exe'].flatMap(f=>roots.map(r=>path.win32.join(r,f)))}
 if(platform=='darwin')return['Google Chrome','Microsoft Edge','Chromium','Brave Browser'].flatMap(n=>['/Applications',home+'/Applications'].map(r=>`${r}/${n}.app/Contents/MacOS/${n}`));
 const dirs=[...new Set([...(env.PATH||'').split(':').filter(Boolean),'/usr/bin','/usr/local/bin','/snap/bin'])];return['google-chrome','google-chrome-stable','microsoft-edge','microsoft-edge-stable','chromium','chromium-browser','brave-browser'].flatMap(n=>dirs.map(d=>path.posix.join(d,n)))};
exports.find=()=>{const f=process.env.BROWSER_PATH;if(f){if(fs.existsSync(f))return f;console.error('BROWSER_PATH does not exist: '+f);process.exit(1)}return exports.candidates().find(c=>fs.existsSync(c))};
