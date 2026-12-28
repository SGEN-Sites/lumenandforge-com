// Downloads every real image the pages use and writes web sizes. Pictures are only resized, never retouched.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const P=path.join(__dirname,'..'),D=P+'/data/pages/',SRC=P+'/media-src',OUT=P+'/static/m';fs.mkdirSync(SRC,{recursive:true});fs.mkdirSync(OUT,{recursive:true});
sharp.concurrency(2);const O='https://lumenandforge.com';const set=new Set();
const walk=n=>{if(!n)return;if(n.t==='img'&&n.src)set.add(n.src);if(n.t==='video'&&n.poster)set.add(n.poster);if(typeof n.bg==='string')set.add(n.bg);if(n.t==='ul'||n.t==='ol')return;(n.k||[]).forEach(walk)};
for(const f of fs.readdirSync(D)){const d=JSON.parse(fs.readFileSync(D+f));walk(d.main);walk(d.pre)}
const MAP=P+'/data/media.json';const map=fs.existsSync(MAP)?JSON.parse(fs.readFileSync(MAP)):{};const names=new Set(Object.values(map).map(m=>m.n));
const list=[...set].filter(u=>!map[u]&&!u.startsWith('data:'));const fail=[];const t0=Date.now();
const nm=u=>{let b=decodeURIComponent(u.split('?')[0].split('/').pop()).replace(/\.\w+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);if(names.has(b))b+='-'+crypto.createHash('md5').update(u).digest('hex').slice(0,5);names.add(b);return b};
const one=async u=>{try{const url=u.startsWith('http')?u:O+encodeURI(decodeURI(u));const c=SRC+'/'+crypto.createHash('md5').update(u).digest('hex');let b;if(fs.existsSync(c))b=fs.readFileSync(c);else{const r=await fetch(url,{signal:AbortSignal.timeout(40000)});if(!r.ok)throw Error('http '+r.status);b=Buffer.from(await r.arrayBuffer());fs.writeFileSync(c,b)}
 const n=nm(u);if(/\.svg/.test(u)){fs.writeFileSync(`${OUT}/${n}.svg`,b);map[u]={n,svg:1,w:300,h:300};return}
 const im=sharp(b,{limitInputPixels:false}).rotate();const m=await im.metadata();const sw=(m.orientation||1)>4;const W=sw?m.height:m.width,H=sw?m.width:m.height;const s=[];
 for(const w of [480,960,1600]){if(w>=W&&s.length&&s[s.length-1]>=W*.8)break;const q=Math.min(w,W);await sharp(b,{limitInputPixels:false}).rotate().resize({width:q}).webp({quality:w===1600?74:78,effort:4}).toFile(`${OUT}/${n}-${q}.webp`);s.push(q);if(q===W)break}
 map[u]={n,w:W,h:H,s,a:m.hasAlpha||undefined}}catch(e){fail.push(u+' '+e.message)}};
(async()=>{const total=list.length;const lim=+process.argv[2]||1e9;const stop=Date.now()+lim*1000;await Promise.all([...Array(8)].map(async()=>{while(list.length&&Date.now()<stop)await one(list.shift())}));fs.writeFileSync(MAP,JSON.stringify(map,null,0));console.log('images',Object.keys(map).length,'of',set.size,'left',list.length,'failed',fail.length,Math.round((Date.now()-t0)/1000)+'s');fail.slice(0,30).forEach(f=>console.log(f))})();
