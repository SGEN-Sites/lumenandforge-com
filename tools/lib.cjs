const fs=require('fs'),path=require('path');const P=path.join(__dirname,'..');
const load=()=>{const D=P+'/data/pages/';return fs.readdirSync(D).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(D+f)))};
// What a visitor of the live page can read: visible blocks, plus the folded FAQ answers.
const isAcc=n=>/accordion|collapse/.test((n.c||'')+(n.id||''));
const prune=(n,acc)=>{if(!n)return null;acc=acc||isAcc(n);if(n.x&&!acc)return null;if(n.t==='ul'||n.t==='ol'||!n.k)return {...n};const k=n.k.map(c=>prune(c,acc)).filter(Boolean);if(!k.length&&!(typeof n.bg==='string')&&!n.vb)return null;return {...n,k}};
const strip=s=>String(s||'').replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;|\u00a0/g,' ').replace(/\s+/g,' ').trim();
const find=(n,t,o=[])=>{if(!n)return o;if(t(n))o.push(n);if(n.t!=='ul'&&n.t!=='ol')(n.k||[]).forEach(k=>find(k,t,o));return o};
// an article's own photo: the first thing after its title and date
const lead=d=>{const m=prune(d.main),L=find(find(m,q=>/lg-8/.test(q.c||''))[0]||m,q=>/^(h|p|img|ul|ol|video)$/.test(q.t)),x=L.slice(L.findIndex(q=>q.t==='h'&&q.l===1)+1).find(q=>!(q.t==='p'&&/^\w+ \d+, \d{4}$/.test(strip(q.h||''))));return x&&x.t==='img'?x:null};
module.exports={P,load,prune,strip,find,isAcc,lead};
