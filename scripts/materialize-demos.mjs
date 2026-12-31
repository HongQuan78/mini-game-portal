import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=process.cwd();
const dist=path.join(root,'dist');
const bundleDir=path.join(root,'demo-bundles');
const manifest=JSON.parse(fs.readFileSync(path.join(bundleDir,'manifest.json'),'utf8'));
const ready=[];
for(const entry of manifest){
  if(!/^[a-z0-9-]+$/.test(entry.id)||!Number.isInteger(entry.parts)||entry.parts<1||entry.parts>200)throw new Error('Invalid demo entry');
  const dir=path.join(bundleDir,entry.id);
  const bytes=Buffer.concat(Array.from({length:entry.parts},(_,i)=>fs.readFileSync(path.join(dir,'part-'+String(i).padStart(3,'0')))));
  const sha=crypto.createHash('sha256').update(bytes).digest('hex');
  if(sha!==entry.sha256)throw new Error('Invalid archive checksum: '+entry.id);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hqdev-demo-'));
  const archive=path.join(tmp,'demo.tgz');
  fs.writeFileSync(archive,bytes);
  const target=path.join(dist,'games',entry.id);
  try{
    // Only compiled browser snapshots generated from the owner's projects are stored in this folder.
    const list=execFileSync('tar',['-tzf',archive],{encoding:'utf8'}).split('\n').filter(Boolean);
    if(list.some(s=>s.startsWith('/')||s.split('/').includes('..')))throw new Error('Unsafe bundle path');
    fs.rmSync(target,{recursive:true,force:true});fs.mkdirSync(target,{recursive:true});
    execFileSync('tar',['-xzf',archive,'-C',target,'--no-same-owner']);
    if(!fs.existsSync(path.join(target,'index.html')))throw new Error('Missing game entry: '+entry.id);
    ready.push(entry.id);
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
// Existing GitHub Pages workflow compiles both public games after this command and fails if either output is missing.
if(process.env.GITHUB_ACTIONS==='true')ready.push('punch-a-pic','chicken-shooting');
else for(const id of ['punch-a-pic','chicken-shooting'])if(fs.existsSync(path.join(dist,'games',id,'index.html')))ready.push(id);
const covers=fs.existsSync(path.join(dist,'covers'))?fs.readdirSync(path.join(dist,'covers')).filter(x=>x.endsWith('.webp')).map(x=>x.slice(0,-5)):[];
fs.writeFileSync(path.join(dist,'demo-manifest.json'),JSON.stringify({ready,covers}));
console.log('Portfolio demo snapshots: '+ready.join(', '));
