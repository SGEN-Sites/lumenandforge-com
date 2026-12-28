// The two featured photos of the Blog page stand as wide as the page, but the originals are only 1080 px wide.
// This makes a larger, sharpened copy of each (2160 px) and notes it in data/media.json. Run it after tools/media.cjs and when the featured articles change.
const fs=require('fs'),sharp=require('sharp'),crypto=require('crypto');const {P,load,prune,find,lead}=require('./lib.cjs');
const all=Object.fromEntries(load().map(d=>[d.path,d])),MAP=P+'/data/media.json',map=JSON.parse(fs.readFileSync(MAP)),W=2160;
(async()=>{for(const k of find(prune(all['/blog'].main),q=>/sgen--posts/.test(q.c||''))[0].k){const x=lead(all[find(k,q=>q.href)[0].href]),m=map[x.src],s=P+'/media-src/'+crypto.createHash('md5').update(x.src).digest('hex'),f=`${m.n}-${W}.webp`;
 if(m.w>=W)continue;await sharp(s).rotate().resize(W,Math.round(W*m.h/m.w),{kernel:'lanczos3'}).sharpen({sigma:1.6,m1:.6,m2:2.6,x1:2,y2:9,y3:14}).webp({quality:78,effort:5}).toFile(`${P}/static/m/${f}`);m.s=[...m.s.filter(w=>w<W),W];console.log(f,Math.round(fs.statSync(`${P}/static/m/${f}`).size/1024)+' KB')}
fs.writeFileSync(MAP,JSON.stringify(map,null,0))})();
