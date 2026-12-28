// Renders every captured page through shared templates. All copy comes from data/pages/*.json, never from this file.
// usage: node tools/build.cjs [base path, e.g. /lumenandforge-com]   ("" for the live domain)
const fs=require('fs'),path=require('path');const {P,load,prune,strip,find,lead}=require('./lib.cjs');
const BASE=process.argv[2]??'/lumenandforge-com',PREVIEW=process.env.LIVE!=='1',OUT=P+'/dist',V=Date.now().toString(36);
const media=JSON.parse(fs.readFileSync(P+'/data/media.json')),video=JSON.parse(fs.readFileSync(P+'/data/video.json'));
const {FIX,CASE,HILITE,ICONS}=require('./edits.cjs');
const esc=s=>String(s??'').replace(/&(?!\w+;|#)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const A=p=>BASE+'/a/'+p,ico=(n,s='solid/on-dark')=>`<img class="ico" src="${A(`i/${s}/${n}.svg`)}" alt="" width="96" height="96" loading="lazy" decoding="async">`;
const norm=s=>strip(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const iconFor=t=>{for(const [r,i] of ICONS)if(r.test(t))return i;return 'projector'};
let C;// the page being built
// ---------------------------------------------------------------- links, words, pictures
const link=(h,txt='')=>{h=(h||'').trim();const t=norm(txt);
 if(h[0]==='#'){if(/^(book a call|ask us a question|send message|start a project|request a quote|get pricing|build your package|start a brief)$/.test(t))return ['#popup','data-popup'];if(/^(get in touch|contact)$/.test(t))return ['#contact',''];const id=C.anchor(h.slice(1),t);return ['#'+id,'']}
 if(h[0]==='/'){if(/\/uploads\//.test(h)){const m=media[h];return [m?big(h):'https://lumenandforge.com'+h,'']}const [p,q='']=h.split('#');return [BASE+(p==='/'?'/':p.replace(/\/$/,''))+(q?'#'+q:''),'']}return [h,'']};
const inline=h=>h.replace(/<a href="([^"]*)"([^>]*)>(.*?)<\/a>/g,(m,u,r,t)=>{const [x,d]=link(u.replace(/&amp;/g,'&'),t);return `<a href="${esc(x)}"${r}${d?' '+d:''}>${t}</a>`});
const fix=h=>{for(const [p,a,b] of FIX)if((!p||p===C.path)&&h.includes(a)){h=h.split(a).join(b);C.fixed.push([C.path,a,b])}return h};
const txt=h=>inline(fix(h));
const glow=(h,plain)=>{let t=fix(h).replace(/^\s*<strong>([^<]*)<\/strong>\s*$/,'$1');t=CASE[strip(t)]?CASE[strip(t)].replace(/&/g,'&amp;'):t;if(plain||/<(?!br)/.test(t))return inline(t);const s=strip(t);const k=HILITE[s.toLowerCase()];
 if(k&&t.toLowerCase().includes(k.toLowerCase())){const i=t.toLowerCase().indexOf(k.toLowerCase());return t.slice(0,i)+`<b>${t.slice(i,i+k.length)}</b>`+t.slice(i+k.length)}
 const w=t.split(' ');if(w.length<2)return t;let j=w.length-1;while(j>0&&(/^(it|in|on|us|you|we|up|go|to|of|and|&amp;|do|this|that|more|now|one|out|faq)$/i.test(w[j].replace(/[^\w&;]/g,''))||w[j].length<3))j--;if(/^(faq)$/i.test(w[w.length-1]))j=w.length-2;if(j<1&&w.length>1)j=w.length-1;if(w[j].includes('<br>')){const q=w[j].split('<br>');w[j]=q[0]+`<br><b>${q[1]}</b>`}else w[j]=`<b>${w[j]}</b>`;return w.join(' ')};
const big=(u)=>{const m=media[u];return m.svg?`${BASE}/m/${m.n}.svg`:`${BASE}/m/${m.n}-${m.s[m.s.length-1]}.webp`};
const small=(u,w=480)=>{const m=media[u];return m.svg?big(u):`${BASE}/m/${m.n}-${m.s.find(x=>x>=w)||m.s[m.s.length-1]}.webp`};
const pic=(u,alt,{sizes='100vw',cls='',eager,extra=''}={})=>{const m=media[u];if(!m){C.miss.push(u);return ''}return `<img${cls?` class="${cls}"`:''} src="${small(u,960)}"${m.s&&m.s.length>1?` srcset="${m.s.map(s=>`${BASE}/m/${m.n}-${s}.webp ${s}w`).join(', ')}" sizes="${sizes}"`:''} width="${m.w}" height="${m.h}" alt="${esc(alt)}"${eager?' fetchpriority="high"':' loading="lazy"'} decoding="async"${extra?' '+extra:''}>`};
const vid=src=>{const s=(src||'').trim();const v=s.match(/vimeo\.com\/(?:video\/)?(\d+)/);if(v)return {id:'v'+v[1],url:`https://player.vimeo.com/video/${v[1]}`,q:s};const y=s.match(/youtube[^/]*\/embed\/([\w-]+)/);if(y)return {id:'y'+y[1],url:`https://www.youtube-nocookie.com/embed/${y[1]}`,q:s};return null};
const player=(n)=>{const v=vid(n.src);if(!v)return map(n);const e=video.emb[v.id]||{};const t=n.title&&!/vimeo|youtube|player/i.test(n.title)?n.title:e.t||'';return `<div class="vid" data-embed="${v.url}" style="aspect-ratio:${e.w||16}/${e.h||9}">${e.p?`<img src="${BASE}/v/${v.id}.webp" alt="${esc(t)}" loading="lazy" decoding="async" width="${e.w||16}" height="${e.h||9}">`:''}<button type="button" class="play" aria-label="Play${t?' '+esc(t):''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path class="t" d="M42 34v32l26-16z"/></svg></button></div>`};
const map=n=>`<div class="map"><iframe src="${esc(n.src)}" title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
const btn=(h,href,kind='')=>{const [u,d]=link(href,h);const ext=/^https?:/.test(u);return `<a class="btn ${kind}" href="${esc(u)}"${d?' '+d:''}${ext?' target="_blank" rel="noopener"':''}><span>${h}</span></a>`};
// ---------------------------------------------------------------- reading the captured tree
const isCta=n=>n.t==='a'&&n.h&&n.c||(n.t==='p'&&/^<a [^>]*>[^<]*<\/a>$/.test(n.h)&&/cta/.test(n.c||''));
const ctaOf=n=>{if(n.t==='a')return [n.h,n.href];const m=n.h.match(/^<a href="([^"]*)"[^>]*>(.*?)<\/a>$/);return [m[2],m[1]]};
const leaf=n=>!n.k||n.t==='ul'||n.t==='ol';
const leaves=n=>find(n,leaf);
const cls=(n,r)=>r.test((n.c===1?'':n.c)||'');
const uniq=(a,f)=>{const s=new Set();return a.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true})};
// projects named on a page: title, link, picture, heading level
const projectsIn=n=>{const out=[];const w=x=>{if(!x||leaf(x))return;const hr=find(x,q=>(q.t==='a'||q.t==='link')&&/^\/projects\/./.test(q.href||''))[0]||(x.t==='link'&&/^\/projects\/./.test(x.href)?x:0);const h=find(x,q=>q.t==='h')[0],ti=find(x,q=>q.t==='p'&&q.c==='title')[0];const bg=find(x,q=>typeof q.bg==='string')[0],im=find(x,q=>q.t==='img')[0];const nh=find(x,q=>q.t==='h').length+(ti?find(x,q=>q.t==='p'&&q.c==='title').length:0);
  if(hr&&nh===1&&(bg||im)){out.push({href:hr.href,h:h?h.h:ti.h,l:h?h.l:0,img:bg?bg.bg:im.src,alt:im?im.alt:''});return}x.k.forEach(w)};w(n);return uniq(out,o=>o.href)};
const LV=(l,h,a='')=>l?`<h${l}${a}>${h}</h${l}>`:`<p${a}>${h}</p>`;
const walls=list=>`<div class="walls" data-walls>${list.map(p=>{const u=link(p.href)[0];return `<article class="wall">${pic(p.img,p.alt||strip(p.h),{sizes:'(max-width:820px) 100vw, 70vw',cls:'bw'})}<div class="cap">${LV(p.l,`<a href="${u}">${txt(p.h)}</a>`,' class="wt"')}<span class="go" aria-hidden="true">View Project</span></div></article>`}).join('')}</div>`;
const gallery=(imgs,kind='sheet')=>{imgs=uniq(imgs,i=>i.src).filter(i=>media[i.src]);return `<div class="${kind}" data-gallery>${imgs.map((i,k)=>`<a href="${big(i.src)}" class="shot">${pic(i.src,fix(i.alt),{sizes:kind==='reel'?'(max-width:820px) 80vw, 44vw':'(max-width:820px) 50vw, 33vw'})}</a>`).join('')}</div>`};
const faq=(items,title='')=>`<div class="faq">${items.map((i,k)=>`<details${k?'':' open'}><summary>${LV(i.l,txt(i.q))}</summary><div class="ans">${i.a}</div></details>`).join('')}</div>`;
const list=(n,deep)=>{const its=n.k;const linky=its.length>=3&&its.every(i=>/^<a [^>]*>[^<]*<\/a>$/.test(i.h||''));
 if(linky)return `<ul class="links">${its.map(i=>`<li>${txt(i.h)}</li>`).join('')}</ul>`;
 const lead=its.length>2&&its.every(i=>/^(<strong>|<a [^>]*>.*?<\/a>[,.])/.test(i.h||''));
 return `<${n.t}${lead&&!deep?' class="lead"':''}>${its.map(i=>`<li>${txt(i.h||'')}${i.k?list({t:'ul',k:i.k},1):''}</li>`).join('')}</${n.t}>`};
const table=n=>{const two=n.rows.every(r=>r.length===2);if(two)return `<dl class="spec">${n.rows.map(r=>`<div><dt>${txt(r[0].h)}</dt><dd>${txt(r[1].h)}</dd></div>`).join('')}</dl>`;return `<div class="tb" tabindex="0" role="region" aria-label="Table"><table>${n.rows.map((r,i)=>`<tr>${r.map(c=>`<${c.th||!i?'th':'td'}>${txt(c.h)}</${c.th||!i?'th':'td'}>`).join('')}</tr>`).join('')}</table></div>`};
const postCard=n=>{const h=find(n,q=>q.t==='h')[0],hr=find(n,q=>(q.t==='a'||q.t==='link')&&q.href)[0],im=find(n,q=>q.t==='img')[0];const ps=find(n,q=>q.t==='p'||q.t==='ul');if(!h||!hr)return '';const u=link(hr.href)[0];
 return `<article class="post"><a class="pi" href="${u}" tabindex="-1" aria-hidden="true">${im?pic(im.src,im.alt,{sizes:'(max-width:820px) 92vw, 380px',cls:'bw'}):''}</a><div>${ps.filter(p=>/categor/.test(p.c||'')).map(p=>`<p class="tag">${txt(p.h)}</p>`).join('')}${LV(h.l,`<a href="${u}">${txt(h.h)}</a>`)}${ps.filter(p=>!/categor/.test(p.c||'')).map(p=>p.t==='ul'?list(p):`<p class="${/date/.test(p.c||'')?'date':''}">${txt(p.h)}</p>`).join('')}</div></article>`};
// headings with a very long word get a slightly smaller size, so the word is never cut in two
const long=h=>h.replace(/<h([12])((?: id="[^"]*")?)>([\s\S]*?)<\/h\1>/g,(m,l,i,t)=>/[A-Za-z]{11,}/.test(t.replace(/<\/?b>/g,'').replace(/<[^>]*>/g,' '))?`<h${l}${i} class="lw">${t}</h${l}>`:m);
// ---------------------------------------------------------------- one captured node to one component
const one=(n,o={})=>{switch(n.t){
 case 'h':return `<h${n.l}>${glow(n.h,o.plain)}</h${n.l}>`;
 case 'p':case 'q':case 'btn':if(isCta(n)){const [h,u]=ctaOf(n);return btn(h,u,o.k||'solid')}
  {const c=n.c===1?'':n.c||'';if(/^\|$/.test(n.h))return '';const k=/\b(num|number|num-big|pricing)\b/.test(c)?'num':/\b(tags|lbl|label|title|show|sep)\b/.test(c)?'lab':/headin/.test(c)?'hd':'';if(n.t==='q')return `<blockquote>${txt(n.h)}</blockquote>`;if(/^<strong>/.test(n.h)&&strip(n.h).length>90)return `<p class="ld">${txt(n.h)}</p>`;return `<p${k?` class="${k}"`:''}>${txt(n.h)}</p>`}
 case 'a':return n.h?btn(n.h,n.href,'solid'):'';
 case 'ul':case 'ol':return list(n);
 case 'table':return table(n);
 case 'img':return media[n.src]?`<figure class="fig">${pic(n.src,fix(n.alt),{sizes:'(max-width:820px) 92vw, 50vw',extra:'data-zoom'})}</figure>`:(C.miss.push(n.src),'');
 case 'iframe':return player(n);case 'video':return '';
 case 'form':return `<!--form-->`;
 default:return comp(n,o)||n.k.map(k=>one(k,o)).join('')}};
const shape=n=>leaves(n).slice(0,2).map(l=>l.t).join();
const comp=(n,o={})=>{
 if(cls(n,/marquee-track/)){const t=uniq(find(n,q=>q.t==='p'&&!/^\|$/.test(q.h)),q=>norm(q.h));return `<div class="mq" data-mq><ul class="terms">${t.map(q=>`<li>${txt(q.h)}</li>`).join('')}</ul></div>`}
 if(cls(n,/airbnb-carousel-track/))return caps(n);
 if(cls(n,/pk3-track|carousel-track/)){const p=projectsIn(n),k=p.map(x=>x.href).join();const R=C.rows=C.rows||{};R[k]=R[k]||n.c;return walls(R[k]===n.c?p:[])}// the original repeats the row as thumbnails
 if(cls(n,/gallery-items/)){return gallery(find(n,q=>q.t==='img'),'reel')}
 if(cls(n,/\bsg-accordion\b/)&&!cls(n,/item|header|collapse|body/)){return faq(n.k.map(i=>{const b=find(i,q=>q.t==='btn')[0];const h=find(i,q=>q.t==='h')[0];const body=i.k.filter(k=>k!==b&&k.t!=='btn');return {q:(b||h||{}).h||'',l:0,a:body.map(k=>one(k,{plain:1})).join('')}}).filter(i=>i.q))}
 if(cls(n,/bulkpage-faq\b/)&&n.t==='sec'){const h=n.k.filter(k=>k.t==='h').map(k=>one(k)).join('');return h+faq(n.k.filter(k=>cls(k,/faq-item/)).map(i=>({q:i.k[0].h,l:i.k[0].l,a:i.k.slice(1).map(k=>one(k)).join('')})))}
 if(cls(n,/sgen--posts/))return `<div class="posts">${uniq(n.k,k=>(find(k,q=>q.href)[0]||{}).href).map(postCard).join('')}</div>`;
 if(cls(n,/dome-picker(?!__)|mega-picker(?!__)/))return picker(n);
 if(cls(n,/swiper-wrapper/))return gallery(find(n,q=>q.t==='img'),'reel');
 // cards with their own picture behind them
 const bgk=n.k.filter(k=>!leaf(k)&&typeof k.bg==='string'&&find(k,q=>q.t==='h').length);
 if(bgk.length&&bgk.length===n.k.length)return `<div class="panels">${n.k.map(panel).join('')}</div>`;
 // three or more alike blocks become a grid of cards
 const g=n.k.filter(k=>!leaf(k));
 if(n.k.length>=3&&g.length===n.k.length&&!g.some(k=>find(k,q=>typeof q.bg==='string'&&find(q,z=>z.t==='h').length).length)&&new Set(g.map(shape)).size<=2&&g.every(k=>leaves(k).length<=14&&leaves(k).length>=2)&&g.every(k=>leaves(k).reduce((x,l)=>x+strip(l.h||JSON.stringify(l.k||'')).length,0)<520))return `<div class="cards n${n.k.length}">${g.map(k=>`<div class="card">${k.k.map(q=>one(q,{plain:1,k:'glass'})).join('')}</div>`).join('')}</div>`;
 if(n.k.length>=4&&n.k.every(k=>k.t==='p'&&/show/.test(k.c||''))&&n.k.every(k=>media[k.bg]))return `<div class="mq phs" data-mq=".62"><ul>${n.k.map(k=>`<li${/logo/.test(k.bg)?' class="lgo"':''}>${pic(k.bg,'',{sizes:'(max-width:820px) 270px, 400px'})}<span>${txt(k.h)}</span></li>`).join('')}</ul></div>`;
 if(n.k.length>=4&&n.k.every(k=>k.t==='p'&&/show/.test(k.c||'')))return `<div class="mq" data-mq><ul class="terms cols">${n.k.map(k=>`<li>${txt(k.h)}</li>`).join('')}</ul></div>`;
 return ''};
const panel=k=>{const h=find(k,q=>q.t==='h')[0];const rest=leaves(k).filter(q=>q!==h);const ct=rest.filter(isCta),tx=rest.filter(q=>!isCta(q));return `<article class="panel">${pic(k.bg,'',{sizes:'(max-width:820px) 100vw, 50vw',cls:'bw'})}<div class="pin2">${ico(iconFor(strip(h.h)))}<div>${`<h${h.l}>${glow(h.h,1)}</h${h.l}>`}${tx.map(q=>one(q)).join('')}<div class="row">${ct.map((q,i)=>{const [t,u]=ctaOf(q);return btn(t,u,i===ct.length-1?'solid':'glass')}).join('')}</div></div></div></article>`};
// a silent loop: its real still first, plays only on screen, with a pause button
const clip=m=>{const v=video.vids[m.src],s=media[m.poster]?small(m.poster,960):'';return v?`<video data-bgv="${BASE}/v/${v.n}.mp4"${v.m?` data-bgvm="${BASE}/v/${v.n}-m.mp4"`:''} muted loop playsinline preload="none"${s?` poster="${s}"`:''} aria-label="${esc(m.title||'')}"></video><button type="button" class="vp" aria-pressed="false" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/><path d="M9 6l9 6-9 6z"/></svg></button>`:s?pic(m.poster,m.title||'',{cls:'bw'}):''};
// capability cards: picture, one title, the first sentence, the rest one tap away
const caps=n=>`<div class="caps">${uniq(n.k.filter(k=>!leaf(k)),k=>norm((find(k,q=>q.t==='h')[0]||{}).h||Math.random())).map((k,i)=>{const L=leaves(k),h=L.find(q=>q.t==='h');if(!h)return '';const m=L.find(q=>q.t==='img'||q.t==='iframe'||(q.t==='video'&&q.poster));let r=L.filter(q=>q!==h&&q!==m&&!(q.t==='h'&&norm(q.h)===norm(h.h)));const v=m&&m.t==='iframe'?vid(m.src):0;const hl=r.length&&find(n,q=>0);
 return `<article class="capc"><div class="ci">${m&&m.t==='img'&&media[m.src]?pic(m.src,m.alt,{sizes:'(max-width:820px) 92vw, 420px',cls:'bw'}):m&&m.t==='video'?clip(m):v?player(m):''}</div><div class="cb">${ico(iconFor(strip(h.h)))}<h${h.l}>${txt(h.h)}</h${h.l}>${r.length?fold(r):''}</div></article>`}).join('')}</div>`;
const fold=r=>{const f=r[0];const s=f.t==='p'?fix(f.h):'';const m=s&&!/<a[^>]*>[^<]*$/.test(s.slice(0,(s.match(/^.{40,}?[.!?](?=\s)/)||[''])[0].length))?s.match(/^(.{40,}?[.!?])\s+([\s\S]+)$/):null;const bal=m&&(m[1].match(/<\w/g)||[]).length===(m[1].match(/<\//g)||[]).length;
 if(bal)return `<p>${inline(m[1])}</p><details class="fold"><summary><span class="mo">More</span><span class="le">Less</span></summary><p>${inline(m[2])}</p>${r.slice(1).map(q=>one(q)).join('')}</details>`;if(r.length>1)return one(r[0])+`<details class="fold"><summary><span class="mo">More</span><span class="le">Less</span></summary>${r.slice(1).map(q=>one(q)).join('')}</details>`;return one(r[0])};
// the size pickers, now a live dome to scale. Sizes, words and renders are the live ones
const picker=n=>{const mega=cls(n,/mega/);const bs=find(n,q=>q.t==='btn'),h=find(n,q=>q.t==='h')[0],im=find(n,q=>q.t==='img')[0],ct=find(n,q=>q.t==='a')[0];const imgs=C.sizes[mega?1:0];const li=(C.sizeLists.find(l=>parseInt(strip(l.k[0].h))===parseInt(bs[0].h))||{k:[]}).k;
 return `<div class="picker" data-picker="${mega?'air':'geo'}"><div class="stage"><canvas aria-hidden="true"></canvas><p class="read" aria-live="polite">${bs[0].h}</p><figure class="render">${bs.map((b,i)=>{const u=imgs[i]||im.src;return media[u]?pic(u,strip(b.h)+(mega?' inflatable projection dome':' projection dome'),{sizes:'320px',cls:i?'':'on'}):''}).join('')}</figure></div><div class="sizes">${`<h${h.l}>${txt(h.h)}</h${h.l}>`}<ul>${bs.map((b,i)=>{const ft=parseInt(b.h);return `<li><button type="button" data-ft="${ft}" aria-pressed="${i?'false':'true'}"><strong>${b.h}</strong><span>${li[i]?strip(li[i].h).replace(/^\d+ ft\s*/,''):''}</span></button></li>`}).join('')}</ul>${btn(ct.h,ct.href,'solid')}</div></div>`};
// ---------------------------------------------------------------- sections
const WIDE=/class="(mq|walls|reel|sheet|panels|caps|cards|picker|links|posts|faq|terms|tb|map)/;
const part=(nodes)=>{// split a run of nodes into rows, one row per heading
 const rows=[];let r=null;const push=(n)=>{const k=n.t==='h';if(k&&(!r||r.b.length)){r={h:[],b:[]};rows.push(r)}if(!r){r={h:[],b:[]};rows.push(r)}if(k)r.h.push(n);else r.b.push(n)};
 const w=n=>{if(leaf(n)){push(n);return}const c=comp(n);if(c){push({t:'raw',html:c});return}n.k.forEach(w)};nodes.forEach(w);return rows};
// several points in one paragraph become points of their own; words like Next-Level stay in one piece in a title
const parts=body=>body.flatMap(b=>/^<p( class="ld")?>/.test(b)&&/(<br>\s*){2}/.test(b)?b.replace(/^<p[^>]*>|<\/p>$/g,'').split(/(?:\s*<br>\s*){2,}/).filter(x=>strip(x)).map(x=>`<p${/^<strong>/.test(x)&&strip(x).length>90?' class="ld"':''}>${x}</p>`):[b]);
const whole=hs=>hs.replace(/(^|[\s>])([A-Za-z]+-[A-Za-z]+)(?=[\s<])/g,(m,a,w)=>w.length<13?`${a}<span class="nb">${w}</span>`:m);
// Text without a photo. Short text stays beside its title (ev: a long title gets half the width, sm: a little more text in the normal size);
// longer text goes below a title across the page: two columns, points in a grid. spc: a list of facts stands beside the title and text
const words=(hs,body,cta)=>{hs=whole(hs);const lis=b=>b.match(/<li\b[\s\S]*?<\/li>/g)||[],ul=b=>/^<ul( class="lead")?>/.test(b),n=(b,k)=>Math.ceil(strip(b).length/k),hd=b=>/^<p class="hd">/.test(b||'');
 body=parts(body).map(b=>/^<ul>/.test(b)&&lis(b).length>1&&strip(b).length/lis(b).length>130?b.replace('<ul>','<ul class="lead">'):b);
 const f=body.findIndex(b=>/^<dl class="spec">/.test(b));if(f>0&&f===body.length-1)return `<div class="duo txt spc"><div class="dt">${hs}</div><div class="cp">${body.slice(0,f).join('')}</div>${body[f]}${cta}</div>`;
 const t=strip(hs).length,T=t>75?0:Math.ceil(t/(t>40?26:20))*55,S=(k,l)=>body.reduce((x,b,i)=>x+22+(ul(b)?lis(b).reduce((y,l)=>y+n(l,75)*29+(/^<ul class/.test(b)?37:9),0):i?n(b,75)*29:n(b,k)*l),-22)+(cta?90:0);
 const big=S(60,35)<=T+60;if(!body.every(b=>ul(b)||hd(b)||/^<p( class="ld")?>/.test(b))||big||S(68,29)<=T+80)return `<div class="split${t>40?' ev':''}${big?'':' sm'}"><div class="sh">${hs}</div><div class="cp">${body.join('')}${cta}</div></div>`;
 // short lines in large letters: the first one belongs to the title, the last one to the button
 const sub=hd(body[0])?body.shift():'',end=hd(body[body.length-1])?body.pop():'';if(end)cta=`<div class="row say2">${end}${cta.replace(/^<div class="row">|<\/div>$/g,'')}</div>`;
 const runs=[];body.forEach(b=>{const k=/^<p class="ld"/.test(b)?'ld':/^<ul class/.test(b)?'lead':'p',r=runs[runs.length-1];r&&r.k===k&&k!=='lead'?r.b.push(b):runs.push({k,b:[b]})});
 const R=[];runs.forEach(r=>{const m=r.k==='lead'?lis(r.b[0]).length:r.b.length,k=r.k==='ld'&&m<3?'p':r.k,l=R[R.length-1];k==='p'&&l&&l.k==='p'?l.b.push(...r.b):R.push({k,b:r.b,m})});
 return `<div class="duo txt"><div class="dt">${hs}${sub}</div>${R.map((r,i)=>{if(r.done)return '';const x=r.b.join('');if(r.k==='p')return `<div class="cp${strip(x).length>300?' two':''}">${x}</div>`;
  // rows of three; two or four points at the end take half the page each, so no cell stays empty. br: on tablets very uneven points flow through both columns
  const c=r.m%3===0||r.m>4?3:2,z=R[i+1],tl=z&&z.k==='p'&&z.b.length===1&&r.m%c===c-1&&strip(z.b[0]).length<420?z:0;const len=[...(r.k==='lead'?lis(r.b[0]):r.b),...(tl?tl.b:[])].map(b=>strip(b).length),br=len.some((l,i)=>i%2&&Math.abs(l-len[i-1])>280);if(tl)tl.done=1;return `<div class="pt${br?' br':''}${tl||r.m<5||r.m%3===0?'':r.m%3===2?' z2':' z4'}" style="--c:${c}">${r.k==='lead'?x.replace('class="lead"','class="lead" role="list"'):`<div class="lead">${x}</div>`}${tl?tl.b[0].replace('<p','<p class="tl"'):''}</div>`}).join('')}${cta}</div>`};
// Text beside a photo or film. The arrangement follows the length of the text, so both sides end together and no large area stays empty (tools/compact.cjs checks it):
//  li    points: the photo stands tall in the first of three columns, the points fill the other cells
//  side  short text: title and text together, beside the photo
//  over  longer text: title across the page, text and photo below it. run: very long text goes on under the photo. led: the photo opens, the first words under it.
//        flow: the same, but the text runs on from under the photo into the second column where no paragraph ends in the right place
//  only  text without a title
const duo=(hs,body,cta,med='',{flip=0}={})=>{if(!med)return words(hs,body,cta);body=parts(body);hs=whole(hs);const all=cta?[...body,cta]:body,box=(cl,t,x)=>`<div class="duo ${cl}">${hs?`<div class="dt">${hs}${t||''}</div>`:''}${x}</div>`,me=`<div class="me">${med}</div>`,fl=flip?' flip':'';
 const pt=b=>/^<ul class="lead"|^<p class="ld"/.test(b),a=body.findIndex(pt);let z=a;while(z>=0&&z<body.length&&pt(body[z]))z++;const pts=a<0?[]:body.slice(a,z),n=pts.join('').split(/<li\b|<p class="ld"/).length-1;
 if(n>=4){const up=(3-n%3)%3||3,intro=body.slice(0,a).map(b=>strip(b).length>320&&n%3?b.replace('<p','<p class="lng"'):b).join(''),end=body.slice(z).join('')+cta,tall=up>2;return box('li'+(tall?' tall':''),tall?'':intro,`<div class="me" style="--n:${tall&&end?4:up};--m:${n%2?1:2}">${tall?intro:''}${med}</div>${/^<ul/.test(pts[0])?pts.join('').replace('class="lead"','class="lead pts" role="list"'):`<div class="lead pts">${pts.join('')}</div>`}${end?`<div class="cp end">${end}</div>`:''}`)}
 if(!hs)return box('only','',`${me}<div class="cp">${all.join('')}</div>`);
 // heights in a window 1440 wide: columns of 627 px, 71 letters and 27 px a line. A photo may grow by 40 % to end level with the text, a film keeps its shape
 const [,w,h]=med.match(/width="(\d+)" height="(\d+)"/)||[0,16,9],P=627*h/w,G=/class="vid"/.test(med)?P:P*1.4,cut=y=>y>P?(1-P/y)*700:0,t=strip(hs).length,sum=L=>L.reduce((x,b)=>x+22+(/^<div class="row"/.test(b)?68:Math.ceil(strip(b).length/71)*27),-22);
 const L=Math.ceil(t/23)*60+22+sum(all),opt=[{H:Math.max(L,P),e:L<P?(P-L)/2:Math.max(0,L-G)+cut(Math.min(L,G)),x:()=>box('side'+fl,'',`${me}<div class="cp">${all.join('')}</div>`)}];
 all.forEach((_,i)=>{const k=i+1,l=sum(all.slice(0,k)),o=k===all.length,r=o?P:P+24+sum(all.slice(k)),T=Math.ceil(t/48)*60+32;if(!o){const a=P+24+l,b=sum(all.slice(k));opt.push({H:T+Math.max(a,b),e:Math.abs(a-b),x:()=>box('led','',`${me}<div class="cp">${all.slice(0,k).join('')}</div><div class="cp c2">${all.slice(k).join('')}</div>`)})}
  opt.push({H:T+Math.max(l,r),e:o?Math.max(0,l-G,P-l)+cut(Math.min(l,G)):Math.abs(l-r),x:()=>o?box('over'+fl,'',`${me}<div class="cp">${all.join('')}</div>`):box('run','',`${me}<div class="cp">${all.slice(0,k).join('')}</div><div class="cp c2">${all.slice(k).join('')}</div>`)})});
 const half=(P+24+sum(all))/2;if(half-P>105)opt.push({H:Math.ceil(t/48)*60+47+half,e:95,x:()=>box('flow','',`${me}<div class="cp">${all.join('')}</div>`)});
 return opt.sort((a,b)=>a.H+a.e*.6-b.H-b.e*.6)[0].x()};
const rowsHtml=(rows,_,k=0)=>rows.map(r=>{const seen=new Set();const hs=r.h.filter(h=>{const k=norm(h.h);if(seen.has(k))return false;seen.add(k);return true}).map(h=>one(h)).join('');const ct=r.b.filter(n=>n.t!=='raw'&&isCta(n));const body=r.b.filter(n=>!ct.includes(n)).map(n=>n.t==='raw'?n.html:one(n));const wide=body.filter(b=>WIDE.test(b)||/^<figure|^<div class="vid"/.test(b)),nar=body.filter(b=>!wide.includes(b));const media1=wide.length===1&&/^<figure|^<div class="vid"/.test(wide[0])&&nar.length;
 const cta=ct.length?`<div class="row">${ct.map((q,i)=>{const [t,u]=ctaOf(q);return btn(t,u,i?'line':'solid')}).join('')}</div>`:'';
 const copy=nar.join('')+cta;
 if(media1)return duo(hs,nar,cta,wide[0],{flip:k++%2});
 return (hs&&copy?words(hs,nar,cta):hs||copy?`<div class="split${!copy?' solo':''}${!hs?' nohead':''}"><div class="sh">${hs}</div>${copy?`<div class="cp">${copy}</div>`:''}</div>`:'')+wide.join('')}).join('');
const sect=(inner,{id='',tone='',cl=''}={})=>`<section${id?` id="${id}"`:''} class="s ${tone} ${cl}"><div class="in">${inner}</div></section>`;
const crumbs=n=>`<nav class="crumbs" aria-label="Breadcrumb"><ol>${n.k.map(i=>`<li>${txt(i.h.replace(/^\/\s*/,''))}</li>`).join('')}</ol></nav>`;
const FIELD='<div class="field" data-field data-embers aria-hidden="true"></div>';
const lamp=(u,alt,cl='')=>`<div class="lamp ${cl}">${pic(u,alt,{eager:1})}</div>`;
const hero=(sec,img,{extra='',alt='',cl='',icon='',media:md=''}={})=>{const cr=find(sec,q=>q.t==='ol')[0];const L=leaves(sec).filter(q=>q!==cr&&!(q.t==='img')&&!(q.t==='p'&&/marquee|^sep/.test(q.c||'')));const ct=L.filter(isCta),re=L.filter(q=>!isCta(q));const mq=find(sec,q=>cls(q,/marquee-track/))[0];
 return `<section class="hero2 ${cl}" id="top">${md||(img?lamp(img,alt):FIELD)}<div class="ht">${cr?crumbs(cr):''}${icon?ico(icon):''}${re.map(q=>one(q)).join('')}${ct.length?`<div class="row">${ct.map((q,i)=>{const [t,u]=ctaOf(q);return btn(t,u,i===ct.length-1?'solid':'glass')}).join('')}</div>`:''}${extra}</div>${mq?`<div class="hm">${comp(mq)}</div>`:''}</section>`};
const secs=d=>{let k=d.m.k||[];while(k.length===1&&!leaf(k[0])&&!/lg-8/.test(k[0].c||''))k=k[0].k;return k};
const tones=['','w','w',''];// pairs, so a page changes between black and white as few times as possible
const tpl=(d,o={})=>{const S=secs(d);const heroImg=o.img;let i=0,lastT='';const out=[];const tone=(k,inner)=>{if(/class="(walls|panels|reel)/.test(inner))return lastT='';const nx=S[k+1];if(!lastT&&nx&&!leaf(nx)&&(cls(nx,/track/)||/class="walls/.test(rowsHtml(part([nx])))))return lastT='';return lastT=tones[i++%4]};S.forEach((s,k)=>{if(k===0){out.push(hero(s,heroImg,o));return}const own=o.own&&o.own(s,C.ids[k]);if(own){out.push(own);return}
  if(leaf(s)){if(isCta(s)){const [t,u]=ctaOf(s);out.push(`<div class="mid">${btn(t,u,'solid')}</div>`)}else out.push(sect(rowsHtml(part([s])),{id:C.ids[k],tone:tone(k,'')}));return}
  if(s.t==='sec'&&typeof s.bg==='string'&&!s.k.length)return;
  const isF=cls(s,/faq/);const track=cls(s,/track/);if(track){out.push(`<div class="s bleed" id="${C.ids[k]||''}">${comp(s)}</div>`);return}
  if(isF){const items=part(s.k);const acc=items.map(r=>r);out.push(faqSec(s,C.ids[k]));return}
  let inner=rowsHtml(part([s]));if(!inner.trim())return;if(/^<div class="picker/.test(inner)){out.push(`<section class="s bleed"${C.ids[k]?` id="${C.ids[k]}"`:''}><div class="in">${inner}</div></section>`);return}const bg=typeof s.bg==='string'&&media[s.bg]?s.bg:0;
  out.push(sect(inner,{id:C.ids[k],tone:tone(k,inner)}))});return out.join('\n')};
const faqSec=(s,id)=>{const h=find(s,q=>q.t==='h');const ac=find(s,q=>cls(q,/\bsg-accordion\b/)&&!cls(q,/item|header|collapse|body/))[0];if(!ac)return sect(rowsHtml(part([s])),{id});const inA=new Set(leaves(ac));const L=leaves(s).filter(q=>!inA.has(q));const i=L.findIndex((q,k)=>k&&q.t==='h');const a=L.slice(0,i<0?1:i),b=i<0?L.slice(1):L.slice(i);
 return `<section class="s fq"${id?` id="${id}"`:''}><div class="in fqg"><div class="fql"><div class="sh">${a.map(q=>one(q)).join('')}</div>${b.length?`<div class="ask">${b.map(q=>one(q,{plain:1})).join('')}</div>`:''}</div>${comp(ac)}</div></section>`};
Object.assign(module.exports,{});
const T={BASE,A,ico,pic,small,big,link,txt,glow,one,comp,leaves,leaf,find,strip,norm,isCta,ctaOf,btn,projectsIn,walls,gallery,player,vid,video,media,sect,part,rowsHtml,duo,crumbs,lamp,FIELD,hero,secs,tpl,faqSec,picker,panel,caps,list,cls,uniq,esc,iconFor,postCard,LV,P,fs,prune,lead,get C(){return C}};
const pages=require('./pages.cjs')(T),shell=require('./shell.cjs')(T);
// ---------------------------------------------------------------- build
const all=load();fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const report={fixed:[],miss:[]};
// jump links that arrive from another page keep their live ids
const CROSS={};for(const d of all)for(const m of JSON.stringify([d.main,d.footer]).matchAll(/(\/[\w\/-]*)#([\w-]+)/g)){const p=m[1].replace(/\/$/,'')||'/';(CROSS[p]=CROSS[p]||new Set()).add(m[2])}const byPath=Object.fromEntries(all.map(d=>[d.path,d]));T.all=byPath;
for(const d of all){d.m=prune(d.main);d.raw=d.main;
 C=T._c={path:d.path,d,fixed:[],miss:[],ids:{},sizes:[[],[]],sizeLists:[]};
 // where the in-page buttons really point
 const S=secs(d),J=S.map(s=>JSON.stringify(s));const used={};C.anchor=(id,t)=>{if(used[id])return used[id];let k=J.findIndex(j=>j.includes(`"id":"${id}"`));if(k<1){const r=/project|case/.test(t)?/pk3|carousel-track|"\/projects\//:/capab|what we|solution|package|how it/.test(t)?/airbnb|cap-list/:0;k=r?J.findIndex((j,i)=>i&&r.test(j)):-1}
  if(k<1)return 'contact';const nm=C.ids[k]||(/project|case/.test(t)?'projects':t.replace(/\s+/g,'-')||'s'+k);C.ids[k]=nm;return used[id]=nm};
 for(const m of JSON.stringify(d.m).matchAll(/<a href=\\"(#[^\\]*)\\"[^>]*>(.*?)<\/a>/g))link(m[1],m[2]);
 C.cross=[...CROSS[d.path]||[]];const alias=[];for(const x of C.cross){const k=J.findIndex(j=>j.includes(`"id":"${x}"`));if(k>0){if(C.ids[k]&&C.ids[k]!==x)alias.push([C.ids[k],x]);else C.ids[k]=x}}
 let body=pages(d);for(const [n,x] of alias)if(!body.includes(`id="${x}"`))body=body.replace(new RegExp(`(<(?:section|div)[^>]*id="${n}"[^>]*>)`),`$1<span id="${x}"></span>`);
 for(const x of C.cross)if(!body.includes(`id="${x}"`)&&!/^(contact|popup)$/.test(x))C.miss.push('jump target '+x);
 let html=shell(d,body,{PREVIEW,V});
 const f=d.path==='/'?'/index.html':d.path+'.html';fs.mkdirSync(path.dirname(OUT+f),{recursive:true});fs.writeFileSync(OUT+f,long(html));report.fixed.push(...C.fixed);report.miss.push(...C.miss.map(m=>d.path+' '+m))}
C=T._c={path:'/404',d:{title:'404',meta:[],ld:[],path:'/404'},fixed:[],miss:[],ids:{},anchor:()=>'contact'};fs.writeFileSync(OUT+'/404.html',shell({title:'Page not found | Lumen and Forge',meta:[],ld:[],path:'/404',lang:'en'},pages.nf(),{PREVIEW,V}));
fs.cpSync(P+'/static',OUT,{recursive:true});fs.writeFileSync(OUT+'/.nojekyll','');
fs.writeFileSync(P+'/data/build-report.json',JSON.stringify({fixed:uniq(report.fixed,x=>x.join('|')),missing:uniq(report.miss,x=>x)},null,1));
console.log('pages',all.length,'fixes',uniq(report.fixed,x=>x.join('|')).length,'missing media',uniq(report.miss,x=>x).length);
// ---------------------------------------------------------------- styles and scripts
const es=require('esbuild');const min=(f,l)=>es.transformSync(fs.readFileSync(P+'/src/'+f,'utf8'),{loader:l,minify:true}).code;
fs.writeFileSync(OUT+'/a/site.css',min('site.css','css'));fs.writeFileSync(OUT+'/a/core.js',min('js/core.js','js'));fs.writeFileSync(OUT+'/a/halo.js',min('js/halo.js','js'));fs.writeFileSync(OUT+'/a/blog.js',min('js/blog.js','js'));fs.writeFileSync(OUT+'/a/home.js',es.transformSync(['halo','deep','home'].map(f=>fs.readFileSync(`${P}/src/js/${f}.js`,'utf8')).join('\n'),{minify:true}).code);fs.writeFileSync(OUT+'/a/three.js',fs.readFileSync(P+'/src/vendor/three.min.js','utf8')+'\n'+min('js/rooms.js','js'));
if(PREVIEW)fs.writeFileSync(OUT+'/robots.txt','# Preview: every page carries noindex, nofollow. Remove at launch.\nUser-agent: *\nAllow: /\n');
