// Copies the brand kit files the site uses, plus the live size-picker renders. usage: node assets.cjs <kit folder>
const fs=require('fs'),path=require('path'),sharp=require('sharp');const P=path.join(__dirname,'..'),K=process.argv[2],S=P+'/static',A=S+'/a';
const cp=(a,b)=>{fs.mkdirSync(path.dirname(A+'/'+b),{recursive:true});fs.cpSync(K+'/'+a,A+'/'+b,{recursive:true})};
cp('assets/logos/svg/on-dark/LF_horizontal_white_orange-beam.svg','l/LF_horizontal_white_orange-beam.svg');cp('assets/logos/svg/on-dark/LF_url_white_orange-beam.svg','l/LF_url_white_orange-beam.svg');cp('assets/logos/svg/on-orange/LF_horizontal_black_white-beam.svg','l/LF_horizontal_black_white-beam.svg');
for(const c of ['on-dark','on-light'])cp('assets/icons/solid-hexagon/'+c,'i/solid-hexagon/'+c);
cp('fonts/archivo/archivo-latin.woff2','f/archivo-latin.woff2');cp('fonts/archivo/archivo-latin-ext.woff2','f/archivo-latin-ext.woff2');cp('fonts/archivo/OFL.txt','f/OFL.txt');
const w=async(a,b,sz,q=76)=>{fs.mkdirSync(A+'/b',{recursive:true});await sharp(K+'/assets/'+a).resize({width:sz,withoutEnlargement:true}).webp({quality:q}).toFile(A+'/b/'+b+'.webp')};
const MAP=P+'/data/media.json',map=JSON.parse(fs.readFileSync(MAP));
(async()=>{for(const c of ['anvil-cover','anvil-hearth','anvil-rising','hero-anvil']){await w(`concept-art/${c}.jpg`,c,1920,80);await w(`concept-art/${c}.jpg`,c+'-m',1200,72)}
 await w('concept-art/dome-rim.jpg','dome-rim',1600,60);await w('concept-art/workshop-hall.jpg','workshop-hall',1600,66);
 for(const c of ['hearth-dark','quiet-dark','plexus-dark','temper-dark-1','prism-dark'])await w(`backgrounds/dark/${c}.jpg`,c,1600,66);
 for(const c of ['temper-white-1','temper-white-2','quiet-white','hearth-white-crack','plexus-white'])await w(`backgrounds/white/${c}.jpg`,c,1600,70);
 for(const c of ['quiet-orange','temper-orange'])await w(`backgrounds/orange/${c}.jpg`,c,1600,72);
 for(const f of fs.readdirSync(K+'/assets/photos')){const n='kit-'+f.replace(/\.\w+$/,'');const b=K+'/assets/photos/'+f;const m=await sharp(b).metadata();const s=[];for(const x of [480,960,1600]){const q=Math.min(x,m.width);if(s.includes(q))continue;await sharp(b).resize({width:q}).webp({quality:78}).toFile(`${S}/m/${n}-${q}.webp`);s.push(q)}map['kit:'+f.replace(/\.\w+$/,'')]={n,w:m.width,h:m.height,s}}
 const O='https://lumenandforge.com/sites/sgen_lumenandforge_com/uploads/2026/';const pk=JSON.parse(fs.readFileSync(P+'/data/pickers.json'));for(const u of pk.flat()){if(map[u])continue;const r=await fetch(O.replace('/sites/sgen_lumenandforge_com/uploads/2026/','')+u);if(!r.ok){console.log('FAIL',u);continue}const b=Buffer.from(await r.arrayBuffer());const m=await sharp(b).metadata();const n='pick-'+u.split('/').pop().replace(/\.\w+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');await sharp(b).resize({width:Math.min(880,m.width)}).webp({quality:78}).toFile(`${S}/m/${n}-880.webp`);map[u]={n,w:m.width,h:m.height,s:[880]}}
 fs.writeFileSync(MAP,JSON.stringify(map));const fv=await fetch('https://lumenandforge.com/sites/sgen_lumenandforge_com/uploads/2026/04/favicon.png');fs.writeFileSync(S+'/favicon.png',Buffer.from(await fv.arrayBuffer()));
 for(const f of ['sitemap.xml','sitemaps/sitemap-pages.xml','sitemaps/sitemap-blog.xml','sitemaps/sitemap-video.xml','llms.txt']){const r=await fetch('https://lumenandforge.com/'+f);if(r.ok){fs.mkdirSync(path.dirname(S+'/'+f),{recursive:true});fs.writeFileSync(S+'/'+f,await r.text())}}
 console.log('ok',Object.keys(map).length)})();
