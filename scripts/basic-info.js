// Writes basic-information.txt, ready to copy into the Theme Plaza upload form, and checks its limits.
// Usage: node basic-info.js info.json basic-information.txt
// info.json: {"name":"...", "short":"...", "description":"... or a list of paragraphs", "tags":["..."]}
const fs=require('fs'),[,,src,out]=process.argv;if(!out){console.error('Usage: node basic-info.js info.json basic-information.txt');process.exit(1)}
const j=JSON.parse(fs.readFileSync(src,'utf8')),d=[].concat(j.description||'').join('\n\n'),tags=j.tags||[],bad=[];
for(const[n,v,max,need]of[['name',j.name||'',32,1],['short',j.short||'',64,1],['description',d,2000,0]]){if(need&&!v.trim())bad.push(n+' is required');if(v.length>max)bad.push(`${n} has ${v.length} characters; the maximum is ${max}`)}
if(!tags.length)bad.push('at least one tag is required');for(const t of tags)if(!/^[A-Za-z0-9-]+$/.test(t))bad.push(`tag "${t}": only A-Z a-z 0-9 - are accepted`);
if(/https?:|www\./i.test(d))console.log('WARNING: the description has a link; donation and marketing links are not permitted');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
fs.writeFileSync(out,`Name\n${j.name}\n\nShort Description\n${j.short}\n\nDescription\n${d}\n\nTags\n${tags.join(', ')}\n`);console.log(`done ${out}: name ${j.name.length}/32, short ${j.short.length}/64, description ${d.length}/2000, ${tags.length} tags`);
