// Renders each live page in Chrome and saves its words, SEO, links and media as structured data.
// usage: node harvest.cjs <parallel> [path ...]   (no paths = every sitemap page not saved yet)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const P=path.join(__dirname,'..'),OUT=P+'/data/pages',O='https://lumenandforge.com';
const slug=u=>{const p=new URL(u,O).pathname.replace(/^\/|\/$/g,'');return p?p.replace(/\//g,'__'):'index'};
const walk=()=>{
 const INL=new Set('A B STRONG I EM U BR SPAN SUP SUB SMALL MARK CODE S FONT ABBR TIME'.split(' '));
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const rel=h=>{if(h==null||!h.trim())return h==null?h:'';h=h.trim();return h.replace(/^https?:\/\/(www\.)?lumenandforge\.com(?=\/|$|#)/,'')||'/'};
 const inl=n=>{let o='';for(const c of n.childNodes){if(c.nodeType===3){o+=esc(c.textContent.replace(/\s+/g,' '));continue}if(c.nodeType!==1)continue;const t=c.tagName;
  if(/^(SCRIPT|STYLE|SVG|NOSCRIPT)$/i.test(t))continue;if(t==='BR'){o+='<br>';continue}if(t==='IMG'){continue}
  const x=inl(c);if(!x.trim()){o+=x?' ':'';continue}
  if(t==='A')o+=`<a href="${esc(rel(c.getAttribute('href')||''))}"${c.target?` target="${c.target}"`:''}${c.rel?` rel="${c.rel}"`:''}>${x}</a>`;
  else if(/^(B|STRONG)$/.test(t))o+=`<strong>${x}</strong>`;else if(/^(I|EM)$/.test(t))o+=`<em>${x}</em>`;else if(/^(SUP|SUB|CODE)$/.test(t))o+=`<${t.toLowerCase()}>${x}</${t.toLowerCase()}>`;
  else if(/^(P|DIV|LI|BLOCKQUOTE)$/.test(t))o+=(o?' ':'')+x;else o+=x}
  return o};
 const clean=s=>s.replace(/\s+/g,' ').replace(/^(\s|<br>)+|(\s|<br>)+$/g,'').trim();
 const bgof=e=>{for(const q of [null,'::before']){const m=getComputedStyle(e,q).backgroundImage.match(/url\("?([^")]+)"?\)/);if(m&&!m[1].startsWith('data:'))return rel(m[1])}const d=e.getAttribute&&e.getAttribute('data-bg');return d?rel(d):undefined};
 const vis=e=>!!(e.getClientRects().length)&&getComputedStyle(e).visibility!=='hidden';
 const img=e=>({t:'img',src:rel(e.getAttribute('data-src')||e.currentSrc&&!e.currentSrc.startsWith('data:')&&e.getAttribute('src')||e.getAttribute('src')||''),alt:e.getAttribute('alt')||'',w:+e.getAttribute('width')||e.naturalWidth||undefined,h:+e.getAttribute('height')||e.naturalHeight||undefined});
 const onlyInl=e=>[...e.childNodes].every(c=>c.nodeType!==1||(INL.has(c.tagName)&&onlyInl(c)&&!c.querySelector('img,video,iframe')));
 const go=e=>{const T=e.tagName;if(/^(SCRIPT|STYLE|NOSCRIPT|SVG|LINK|META|TEMPLATE)$/i.test(T))return null;
  const mk=o=>{if(!vis(e))o.x=1;return o};
  if(/^H[1-6]$/.test(T)){const h=clean(inl(e));const im=[...e.querySelectorAll('img')].map(img);return h?mk({t:'h',l:+T[1],h,id:e.id||undefined}):im[0]?mk(im[0]):null}
  if(T==='IMG')return mk(img(e));
  if(T==='VIDEO'){const s=[...e.querySelectorAll('source')].map(s=>rel(s.getAttribute('src')||s.dataset.src||''));return mk({t:'video',src:rel(e.getAttribute('src')||e.dataset.src||e.dataset.src0||'')||s[0],all:s,poster:rel(e.getAttribute('poster')||'')||undefined,bg:e.autoplay||undefined,title:e.title||e.getAttribute('aria-label')||undefined})}
  if(T==='IFRAME'){const s=e.getAttribute('src')||e.dataset.src||'';if(/googletagmanager|recaptcha/.test(s))return null;return mk({t:'iframe',src:s,title:e.title||undefined})}
  if(T==='FORM')return mk({t:'form',id:e.dataset.form_id,name:e.dataset.form_name,fields:[...e.querySelectorAll('input:not([type=hidden]),textarea,select')].filter(f=>!/^(hp|hpc)$/.test(f.name)).map(f=>({n:f.name,y:f.type,r:f.required||undefined,l:clean((f.labels&&f.labels[0]?inl(f.labels[0]):'')||f.placeholder||''),o:f.tagName==='SELECT'?[...f.options].map(o=>o.textContent):undefined})),btn:[...e.querySelectorAll('button')].map(b=>clean(b.textContent)).filter(Boolean)});
  if(T==='TABLE')return mk({t:'table',rows:[...e.rows].map(r=>[...r.cells].map(c=>({h:clean(inl(c)),th:c.tagName==='TH'||undefined})))});
  if(T==='UL'||T==='OL'){const li=[...e.children].filter(c=>c.tagName==='LI');if(li.length&&li.every(l=>!l.querySelector('img,video,iframe,h1,h2,h3,h4,h5,h6,button'))){const list=l=>[...l.children].filter(c=>c.tagName==='LI').map(c=>{const sub=[...c.querySelectorAll(':scope ul,:scope ol')][0];let k;if(sub){k=list(sub);const d=c.cloneNode(true);d.querySelectorAll('ul,ol').forEach(q=>q.remove());return {h:clean(inl(d)),k}}return {h:clean(inl(c))}}).filter(x=>x.h||x.k);const L=list(e);return L.length?mk({t:T.toLowerCase(),k:L}):null}}
  if(T==='P'||T==='BLOCKQUOTE'&&onlyInl(e)||T==='LABEL'){if(!e.querySelector('img,video,iframe')){const h=clean(inl(e));return h?mk({t:T==='BLOCKQUOTE'?'q':'p',h}):null}}
  if(T==='BUTTON'){const h=clean(inl(e));if(onlyInl(e))return h?mk({t:'btn',h}):null}
  if(T==='A'&&onlyInl(e)){const h=clean(inl(e));const a=e.getAttribute('aria-label');return h||a?mk({t:'a',href:rel(e.getAttribute('href')||''),h:h||undefined,aria:a||undefined,c:/btn/.test(e.className)?1:undefined,tg:e.target||undefined}):null}
  if(T!=='A'&&onlyInl(e)&&e.childNodes.length){const h=clean(inl(e));if(h)return mk({t:'p',h,c:(e.className&&e.className.baseVal===undefined?e.className:'')||undefined,bg:/(^| )show /.test(e.className+' ')?bgof(e):undefined})}
  const k=[];let run='';const fl=()=>{const h=clean(run);if(h)k.push({t:'p',h});run=''};
  for(const c of e.childNodes){if(c.nodeType===3){run+=esc(c.textContent.replace(/\s+/g,' '));continue}if(c.nodeType!==1)continue;
   if(/^(STRONG|B|EM|I|BR|U)$/.test(c.tagName)&&!c.querySelector('img')){run+=c.tagName==='BR'?'<br>':inl({childNodes:[c]});continue}
   if(c.tagName==='A'&&clean(run)&&onlyInl(c)){run+=inl({childNodes:[c]});continue}
   fl();const r=go(c);if(r)k.push(r)}fl();
  const bg=bgof(e);let vb;try{const q=e.dataset.backgroundVideo;if(q)vb=rel(JSON.parse(q).url)}catch(_){}const cls=typeof e.className==='string'?e.className.replace(/\b(sgb-component\S*|col|cell|row|container|img-fluid)\b/g,'').trim():'';
  if(!k.length&&!bg&&!vb)return null;
  if(T==='A')return mk({t:'link',href:rel(e.getAttribute('href')||''),aria:e.getAttribute('aria-label')||undefined,bg,k});
  if(k.length===1&&!bg&&!vb&&T!=='SECTION'&&T!=='DETAILS'&&!e.id.match(/^[a-z]+-[a-z]/)){if(cls&&!k[0].c)k[0].c=cls;return k[0]}
  return mk({t:T==='SECTION'?'sec':T==='DETAILS'?'det':T==='ARTICLE'?'art':'g',id:e.id||undefined,c:cls||undefined,bg,vb,k})};
 const M=n=>[...document.querySelectorAll(n)].map(m=>[m.getAttribute('name')||m.getAttribute('property'),m.getAttribute('content')]);
 const main=document.querySelector('main.site-content')||document.querySelector('main')||document.body;
 const pre=document.querySelector('#preFooter,.lumen-and-forge-pre-footer');
 return {title:document.title,meta:M('head meta[name],head meta[property]').filter(m=>!/viewport|sgen_version/.test(m[0])),canonical:(document.querySelector('link[rel=canonical]')||{}).href,hreflang:[...document.querySelectorAll('link[hreflang]')].map(l=>[l.hreflang,l.href]),lang:document.documentElement.lang,
  ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent),bodyClass:document.body.className,main:go(main),pre:pre?go(pre):null,
  popups:[...document.querySelectorAll('.sgpopup')].map(p=>({id:p.id,title:(p.querySelector('.sgpopup-title')||{}).textContent,k:p.querySelector('.sgpopup-content')?go(p.querySelector('.sgpopup-content')):null})),
  footer:(()=>{const f=document.querySelector('.site-footer');return f?go(f):null})()}};
(async()=>{
 const [,,n='4',...only]=process.argv;let list;
 if(only.length)list=only.map(p=>O+p);else{list=[];for(const s of ['pages','blog']){const t=await (await fetch(`${O}/sitemaps/sitemap-${s}.xml`)).text();for(const m of t.matchAll(/<loc>([^<]+)/g))list.push(m[1])}fs.writeFileSync(P+'/data/sitemap.json',JSON.stringify(list,null,1));if(!process.env.ALL)list=list.filter(u=>!fs.existsSync(`${OUT}/${slug(u)}.json`))}
 const b=await chromium.launch({channel:'chrome'});const fail=[];let done=0;const t0=Date.now();
 const work=async()=>{const c=await b.newContext({viewport:{width:1440,height:900}});await c.route('**/*',r=>{const q=r.request(),u=q.url();return /image|media|font/.test(q.resourceType())||/googletag|analytics|recaptcha|vimeocdn|player\.vimeo|youtube|doubleclick|facebook/.test(u)?r.abort():r.continue()});const p=await c.newPage();
  // the site takes src off clips that are not on screen, so note it as the page is read
  await p.addInitScript(()=>new MutationObserver(()=>document.querySelectorAll('video[src]:not([data-src0])').forEach(v=>v.dataset.src0=v.getAttribute('src'))).observe(document,{childList:true,subtree:true}));
  while(list.length){const u=list.shift();try{const r=await p.goto(u,{waitUntil:'load',timeout:40000});if(r.status()!==200)throw Error('http '+r.status());await p.waitForTimeout(350);const d=await p.evaluate(walk);d.url=u;d.path=new URL(u).pathname;d.status=r.status();d.final=p.url();fs.writeFileSync(`${OUT}/${slug(u)}.json`,JSON.stringify(d,null,1));done++}catch(e){fail.push([u,String(e.message).slice(0,120)])}}
  await c.close()};
 await Promise.all([...Array(+n)].map(work));await b.close();console.log('saved',done,'failed',fail.length,Math.round((Date.now()-t0)/1000)+'s');fail.forEach(f=>console.log(f.join(' ')))
})();
