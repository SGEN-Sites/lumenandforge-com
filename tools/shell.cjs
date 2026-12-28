// Everything around the page: head, header, contact, footer, popup.
module.exports=T=>{const {BASE,A,esc,find,strip,norm,link,txt,glow,inl}=T;
const NAV=[['Home','/'],['Services','/services'],['Projects','/projects'],['About','/about-us'],['Blog','/blog'],['Contact','/contact-us']];
const SV=[['Dome Projection','dome-projection','dome'],['Event Design','event-and-project-design','event-design'],['Animation','animation-visual-storytelling','animation'],['Projection Mapping','projection-mapping','projection-mapping'],['Interactivity','programming-and-interactivity','interactivity'],['Tradeshow Tech','tradeshow-technologies','tradeshow']];
const u=p=>BASE+p;const cur=(d,p)=>d.path===p||(p!=='/'&&d.path.startsWith(p+'/'))?' aria-current="page"':'';
let FORM;const field=(f,pre,sup)=>{const l=f.l.replace(/\s*(<[^>]*>)?\s*\*\s*(<\/[^>]*>)?$/,'');const id=pre+f.n;if(f.y==='checkbox')return `<div class="fc w2"><input type="checkbox" id="${id}" name="${f.n}"${f.r?' required':''}><label for="${id}">${txt(f.l)}</label><p class="er" id="${id}-e" hidden>Required</p></div>`;
 const ac={first_name:'given-name',last_name:'family-name',email:'email',phone_number:'tel',company:'organization',project_location:'address-level2',area_code:'tel-area-code'}[f.n];
 const at=`id="${id}" name="${f.n}"${f.r?' required':''} placeholder=" "${ac?` autocomplete="${ac}"`:''} aria-describedby="${id}-e"`;
 return `<div class="fd${f.y==='textarea'?' w2':''}${f.n==='project_location'?' w2':''}">${f.y==='textarea'?`<textarea rows="4" ${at}></textarea>`:`<input type="${f.y}" ${at}>`}<label for="${id}">${strip(l)}${f.r?' <span aria-hidden="true">*</span>':''}</label><p class="er" id="${id}-e" hidden>${f.y==='email'?'Enter a valid email address':'Required'}</p></div>`};
const form=(f,pre)=>`<form class="form" data-demo novalidate aria-label="${esc(f.name||'Contact Us')}">${f.fields.filter(x=>x.n!=='captcha_answer').map(x=>field(x,pre)).join('')}<div class="w2 fe"><button class="btn solid" type="submit"><span>${f.btn.filter(b=>/\w/.test(b))[0]}</span></button><p class="demo">Demo mode: this form does not send anything yet.</p></div><div class="ok" role="status" tabindex="-1" hidden><p class="hd">Demo mode</p><p>The form works. Nothing was sent.</p><button type="button" class="btn line" data-again><span>Close</span></button></div></form>`;
T.form=form;T.getForm=()=>FORM||(FORM=find(T.all['/'].pre,n=>n.t==='form')[0]);
const PIN='4625 Polaris Ave #112 Las Vegas, NV 89103';
const contact=d=>`<section class="shut" id="contact" data-shut><div class="iris"><div class="in"><div class="ct"><h2>${glow('Contact Us')}</h2><p class="ad">${PIN}<br><a href="tel:+18553458636">+1 855-345-8636</a></p><img class="cl" src="${A('l/LF_horizontal_black_white-beam.svg')}" alt="lumen forge logo" width="354" height="104" loading="lazy"></div><div class="paper">${form(T.getForm(),'c-')}</div></div></div></section>`;
T.contact=contact;
const SOC={Instagram:'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM17.500 6.300v.4',Facebook:'M14 8h3V4h-3a4 4 0 0 0-4 4v2.500H7V14h3v7h4v-7h3l.700-3.500H14V8.500z',Vimeo:'M2.500 8.500C5 6 7 4.500 8.500 5c2.500.8 2 8.500 4 9.500 1.500 0 4-4.500 3.500-6-.4-1-1.500-.7-2.300-.4C14.500 5 17 3.500 19 4c3.500 1 2 6-1.500 10.500S11 20.500 9.500 19.500C7 18 6.500 9 4.500 9.500z',YouTube:'M3 7.500C3.200 6 4 5.500 5.500 5.300 8 5 16 5 18.500 5.300c1.500.2 2.300.7 2.500 2.200.3 3 .3 6 0 9-.2 1.500-1 2-2.500 2.200-2.500.3-10.500.3-13 0C4 18.500 3.200 18 3 16.500c-.3-3-.3-6 0-9zM10 9v6l5-3z',LinkedIn:'M4 9.500h3.500V20H4zM5.700 4v.6M11 20V9.500h3.300v1.700c2-3 6.700-2.200 6.700 2.300V20h-3.500v-6c0-2.500-3-2.500-3 0v6z'};
const footer=()=>{const f=T.all['/'].footer;const ul=find(f,n=>n.t==='ul');const hs=find(f,n=>n.t==='h');const so=find(f,n=>n.t==='a'&&/instagram|facebook|vimeo|youtube|linkedin/.test(n.href));const so2=so.length?so:[];const li=l=>l.k.map(i=>`<li>${txt(i.h)}</li>`).join('');
 const byl=r=>ul.find(l=>l.k.some(i=>r.test(i.h)));const help=byl(/About Us/),leg=byl(/Copyright Notice/),city=byl(/Atlanta/);
 const socials=[['Instagram','https://www.instagram.com/lumenandforge/'],['Facebook','https://www.facebook.com/LumenandForge/'],['Vimeo','https://vimeo.com/lumenandforge'],['YouTube','https://www.youtube.com/channel/UChEbvQ7HwO3VO4blXpWL6pw'],['LinkedIn','https://www.linkedin.com/company/lumen-and-forge']];
 return `<footer class="foot"><div class="hearth" data-embers aria-hidden="true"></div><div class="in"><a class="flogo" href="${u('/')}" aria-label="Lumen &amp; Forge — Home"><img src="${A('l/LF_url_white_orange-beam.svg')}" alt="Lumen &amp; Forge" width="900" height="92" loading="lazy"></a>
<div class="fcols"><div><h3>Helpful Links</h3><ul>${li(help)}</ul></div><nav aria-label="Legal and support"><ul>${li(leg)}</ul></nav><div><h3>Contact Information</h3><ul><li><a href="${u('/contact-us')}">Contact Us Now</a></li><li>${PIN}</li></ul><p class="lab">Follow Us</p><ul class="soc">${socials.map(([n,h])=>`<li><a href="${h}" aria-label="${n}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SOC[n]}"/></svg></a></li>`).join('')}</ul></div></div>
<nav class="cities" aria-label="Cities we serve"><p class="lab">Projection Mapping Cities We Serve</p><ul>${li(city)}</ul></nav><p class="legal">Copyright © 2026 Lumen &amp; Forge. All Rights Reserved. Marketing and SEO by <a href="https://sgen.com" target="_blank" rel="noopener noreferrer">SGEN.com</a></p></div></footer>`};
const logoSvg=T.fs.readFileSync(T.P+'/static/a/l/LF_horizontal_white_orange-beam.svg','utf8');
const splash=()=>{let n=0;return `<div class="splash" id="splash" hidden><div class="slogo"><div class="sbeam"></div>${logoSvg.replace('<svg ','<svg role="img" aria-label="Lumen &amp; Forge" ').replace(/<path /g,m=>{n++;return n<=3?'<path class="anv" ':n===4?'<path class="tip" ':m})}</div><button type="button" class="skip2">Skip</button></div><script>(function(){try{var s=document.getElementById('splash');if(!sessionStorage.lf&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash){s.hidden=false;document.documentElement.classList.add('sp')}sessionStorage.lf=1}catch(e){}})()</script>`};
return (d,body,{PREVIEW,V})=>{const drop=/^robots$/;const contactPage=d.path==='/contact-us';
const metas=d.meta.filter(m=>m[0]&&!drop.test(m[0])&&!/^theme-color$/.test(m[0])).map(([k,v])=>`<meta ${/^(og|article|fb|video):/.test(k)?'property':'name'}="${esc(k)}" content="${esc(v)}">`).join('\n');
const live=(d.meta.find(m=>m[0]==='robots')||[])[1];const three=/data-(dome|picker|field)/.test(body);
return `<!DOCTYPE html>
<html lang="${d.lang||'en'}" class="nojs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
${PREVIEW?`<!-- PREVIEW ONLY: remove the next line at launch and restore: ${esc(live||'index, follow')} -->\n<meta name="robots" content="noindex, nofollow">`:`<meta name="robots" content="${esc(live||'index, follow')}">`}
${metas}
${d.canonical?`<link rel="canonical" href="${esc(d.canonical)}">`:''}
<link rel="icon" type="image/png" href="${BASE}/favicon.png">
<meta name="theme-color" content="#090A0D">
<link rel="preload" href="${A('f/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A('site.css')}?${V}">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/sxi3plr.css" media="print" onload="this.media='all'">
${d.ld.map(j=>`<script type="application/ld+json">${j.trim()}</script>`).join('\n')}
<script>document.documentElement.className='js';window.LF={base:"${BASE}",v:"${V}"}</script>
</head>
<body data-page="${esc(d.path)}">
${d.path==='/'?splash():''}<a class="skip" href="#main">Skip to content</a>
<header class="top" id="top-bar"><a class="logo" href="${u('/')}" aria-label="Lumen &amp; Forge — Home"><img src="${A('l/LF_horizontal_white_orange-beam.svg')}" alt="Lumen &amp; Forge" width="170" height="50"></a>
<nav class="nav" aria-label="Primary navigation"><ul>${NAV.map(([n,p])=>n==='Services'?`<li class="has"><a href="${u(p)}"${cur(d,p)}>${n}</a><button type="button" aria-expanded="false" aria-controls="sm" aria-label="Services menu"><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1.500 1.500 4.500 4.500 4.500-4.500"/></svg></button><ul class="sub" id="sm">${SV.map(([t,s,i])=>`<li><a href="${u('/services/'+s)}"><img src="${A(`i/solid-hexagon/on-dark/${i}.svg`)}" alt="" width="64" height="64" loading="lazy">${t}</a></li>`).join('')}</ul></li>`:`<li><a href="${u(p)}"${cur(d,p)}>${n}</a></li>`).join('')}</ul></nav>
<button type="button" class="snd" aria-pressed="false" aria-label="Sound"><i></i><i></i><i></i><i></i><span>Sound off</span></button><a class="btn solid sm book" href="#popup" data-popup><span>Book a Call</span></a>
<button type="button" class="burger" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 40 44" aria-hidden="true"><path class="hx" d="M20 1.500 38 11.700v20.600L20 42.500 2 32.300V11.700z"/><path d="M12 17h16M12 22h16M12 27h16"/></svg><span class="vh">Menu</span></button></header>
<div class="menu" id="menu" hidden><nav aria-label="Mobile navigation"><ul>${NAV.map(([n,p])=>`<li><a href="${u(p)}"${cur(d,p)}>${n}</a></li>`).join('')}</ul><ul class="msv">${SV.map(([t,s])=>`<li><a href="${u('/services/'+s)}">${t}</a></li>`).join('')}</ul><a class="btn solid" href="#popup" data-popup><span>Book a Call</span></a></nav></div>
<main id="main">
${body}
${contactPage?'':contact(d)}
</main>
${footer()}
<div class="stick" id="stick"><a class="btn solid" href="#popup" data-popup><span>Book a Call</span></a></div>
<dialog class="pop" id="popup" aria-labelledby="pop-t"><button type="button" class="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><h4 id="pop-t">Send us a <b>message</b></h4>${form(T.getForm(),'p-')}</dialog>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ember" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values=".3 .55 .15 0 0 .3 .55 .15 0 0 .3 .55 .15 0 0 0 0 0 1 0" result="g"/><feComponentTransfer in="g" result="c"><feFuncR type="table" tableValues="0 .2 .5 .8 1"/><feFuncG type="table" tableValues="0 .2 .5 .8 1"/><feFuncB type="table" tableValues="0 .2 .5 .8 1"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values=".5 .6 .1 0 .1 .18 .27 .05 0 .02 .04 .1 .02 0 0 2.1 -.35 -1.75 0 -.28" result="o"/><feMerge><feMergeNode in="c"/><feMergeNode in="o"/></feMerge></filter></svg>
<script src="${A('core.js')}?${V}" defer></script>${d.path==='/'?`<script src="${A('home.js')}?${V}" defer></script>`:''}${three?`<script>window.LF.three="${A('three.js')}?${V}"</script>`:''}
</body>
</html>`}};
