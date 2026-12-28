// Walks through the Services section on Home like a visitor: scroll, buttons, progress lines, keyboard, phones, reduced motion,
// and what is left when WebGL 2, a photo or scripts are missing.
// usage: node tools/services.cjs [site address]   WK=1 runs it in Safari's engine   ONLY=desk,phone picks groups
const {chromium,webkit}=require('playwright'),sharp=require('sharp');
const U=process.argv[2]||'http://127.0.0.1:4173/lumenandforge-com',WK=!!process.env.WK;
const NAMES=['Dome projection systems','Event and project design','Animation & visual storytelling','Projection mapping','Programming & interactivity','Tradeshow technology'];
const PAGES=['dome-projection','event-and-project-design','animation-visual-storytelling','projection-mapping','programming-and-interactivity','tradeshow-technologies'];
// a quiet moment of each photo, as a part of the way through the section, and the service it belongs to
const STOPS=[[.05,0],[.23,1],[.35,2],[.47,2],[.62,3],[.77,4],[.95,5]];
let bad=0,n=0;const ok=(name,v,more='')=>{n++;if(!v)bad++;console.log(v?'ok  ':'FAIL',name+(v?'':' '+more))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
const b=await(WK?webkit.launch():chromium.launch({channel:'chrome',args:['--use-gl=angle','--ignore-gpu-blocklist']}));
const open=async(o={},{before,js=true}={})=>{
  const c=await b.newContext({viewport:{width:1440,height:900},...o,javaScriptEnabled:js}),g=await c.newPage();
  g.errs=[];g.on('pageerror',e=>g.errs.push(e.message));if(before)await before(g,c);
  await g.addInitScript(()=>{try{sessionStorage.lf=1}catch(e){}});await g.goto(U+'/',{waitUntil:'load'});return g};
// scroll to a part of the way through the section (0 = it just filled the screen, 1 = it is about to leave)
const to=async(g,f,ms=1000)=>{const go=()=>g.evaluate(f=>{const e=document.querySelector('#services'),r=e.getBoundingClientRect(),H=e.querySelector('.pin').clientHeight;scrollTo({top:Math.round(scrollY+r.top+(r.height-H)*f),behavior:'instant'})},f);await go();await wait(200);await go();await wait(ms)};
const ready=(g,k='deep')=>g.waitForSelector('#services.'+k,{state:'attached',timeout:15000}).then(()=>1,()=>0);
const all=g=>g.waitForFunction(()=>performance.getEntriesByType('resource').filter(e=>/\/a\/services\/.*webp/.test(e.name)&&e.responseEnd).length>=14,null,{timeout:20000}).then(()=>1,()=>0);
// what a visitor can read: titles that are really visible
const titles=g=>g.evaluate(()=>[...document.querySelectorAll('#services h3')].filter(h=>{let o=1;for(let e=h;e&&e.id!=='services';e=e.parentElement)o*=+getComputedStyle(e).opacity;const r=h.getBoundingClientRect();return o>.9&&r.width&&r.bottom>0&&r.top<innerHeight}).map(h=>h.textContent.trim()));
const is=(t,i)=>t.length===1&&t[0]===NAMES[i];
const pic=async(g,clip)=>{const {data,info}=await sharp(await g.screenshot({clip})).removeAlpha().resize(240).raw().toBuffer({resolveWithObject:true});return {d:data,mean:data.reduce((a,x)=>a+x,0)/data.length,w:info.width}};
const diff=(a,b)=>{let s=0;for(let i=0;i<a.d.length;i++)s+=Math.abs(a.d[i]-b.d[i]);return s/a.d.length};

const G={
desk:async()=>{const g=await open();await to(g,0);ok('photos with depth start',await ready(g));ok('all photos and depth pictures arrive',await all(g));await wait(600);
  const clip={x:640,y:90,width:780,height:560},seen=[];for(const [f,i] of STOPS){await to(g,f,1100);const t=await titles(g);ok(`at ${f} the title is ${NAMES[i]}`,is(t,i),JSON.stringify(t));seen.push(await pic(g,clip))}
  ok('every photo is bright enough to see',seen.every(p=>p.mean>14),seen.map(p=>p.mean.toFixed(0)).join());ok('every stop shows a different photo',seen.every((p,i)=>!i||diff(p,seen[i-1])>8),seen.map((p,i)=>i?diff(p,seen[i-1]).toFixed(0):'').join());
  await to(g,.23,900);await g.mouse.move(80,450);await wait(1500);const l=await pic(g,clip);await g.mouse.move(1360,450);await wait(1500);const r=await pic(g,clip);ok('the photo moves with the mouse',diff(l,r)>1.5,diff(l,r).toFixed(2));
  await g.locator('#services .idx button').nth(4).click();await wait(2600);let t=await titles(g);ok('a progress line jumps to its service',is(t,4),JSON.stringify(t));
  const link=await g.locator('#services li.on .row a').last().getAttribute('href');ok('its button names the right page',link.endsWith('/services/'+PAGES[4]),link);
  ok('all buttons go to their own page or the form',JSON.stringify(await g.$$eval('#services .row',r=>r.map(x=>[...x.querySelectorAll('a')].map(a=>a.getAttribute('href').split('/').pop()))))===JSON.stringify(PAGES.map(p=>['#contact',p])));
  await g.locator('#services li.on .row a').last().click();await g.waitForLoadState();ok('the button opens that page',g.url().endsWith('/services/'+PAGES[4]),g.url());ok('no script errors, desktop',!g.errs.length,g.errs.join())},
keys:async()=>{const g=await open();await to(g,.05);await ready(g);await g.locator('#services li.on .row a').last().focus();await g.keyboard.press(WK?'Alt+Tab':'Tab');await wait(2600);
  const at=await g.evaluate(()=>[...document.querySelectorAll('#services li')].indexOf(document.activeElement.closest('li')));const t=await titles(g);ok('the Tab key walks on to the next service',at===1&&is(t,1),at+' '+JSON.stringify(t));
  await to(g,.05);await g.locator('#services li.on .row a').first().click();await wait(1700);ok('Contact reaches the form',await g.evaluate(()=>{const r=document.querySelector('#contact form').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}))},
phone:async()=>{const sizes=[[390,844],[375,553],[320,568],[430,932],[768,1024],[750,331],[667,331],[915,412]];
  await Promise.all(sizes.map(async([w,h])=>{const g=await open({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:w>=768?1:2});await to(g,0);const up=await ready(g);const out=[];
    for(const [f,i] of STOPS){await to(g,f,900);const t=await titles(g);if(!is(t,i))out.push(f+' shows '+JSON.stringify(t));
      out.push(...await g.evaluate(()=>{const R=(n,e)=>{const r=e.getBoundingClientRect();return {n,l:r.left,t:r.top,r:r.right,b:r.bottom}},L=document.querySelector('#services li.on'),st=document.querySelector('#stick'),o=[];
        const box=[R('header',document.querySelector('.top')),R('title',L.querySelector('h3')),...[...L.querySelectorAll('.btn')].map((e,i)=>R('button '+(i+1),e))];const ic=L.querySelector('.ico');if(ic&&ic.offsetWidth)box.push(R('icon',ic));
        const ln=[...document.querySelectorAll('#services .idx button')].map(e=>{const r=e.getBoundingClientRect(),y=r.top+(parseFloat(getComputedStyle(e,'::before').top)||0);return {l:r.left,r:r.right,t:y,b:y+3}});box.push({n:'progress lines',l:ln[0].l,r:ln[5].r,t:ln[0].t,b:ln[0].b});
        if(getComputedStyle(st).display!=='none')box.push(R('Book a Call',st.querySelector('.btn')));
        for(let i=0;i<box.length;i++){const a=box[i];if(a.l<-1||a.r>innerWidth+1||a.t<-1||a.b>innerHeight+1)o.push(a.n+' is off the screen');for(let j=i+1;j<box.length;j++){const c=box[j];if(a.l<c.r-1&&c.l<a.r-1&&a.t<c.b-1&&c.t<a.b-1)o.push(a.n+' touches '+c.n)}}return o}))}
    ok(`phone ${w}x${h}: right titles, nothing overlaps`,up&&!out.length,[...new Set(out)].join('; '));
    if(w===390){await g.locator('#services .idx button').nth(3).tap();await wait(2600);const t=await titles(g);ok('phone: a tap on a line jumps to its service',is(t,3),JSON.stringify(t));ok('phone: no sideways scroll',await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const turn=[];for(const v of [{width:844,height:390},{width:390,height:844}]){await g.setViewportSize(v);await wait(1500);turn.push(await titles(g))}ok('phone: turning it keeps your place',turn.every(x=>is(x,3)),JSON.stringify(turn))}
    ok(`no script errors, ${w}x${h}`,!g.errs.length,g.errs.join())}))},
calm:async()=>{const g=await open({reducedMotion:'reduce'});await to(g,.23,900);await ready(g);await all(g);await wait(700);const a=await pic(g),t1=await titles(g);await wait(700);const b2=await pic(g);ok('reduced motion: the picture holds still',diff(a,b2)===0&&a.mean>8,diff(a,b2).toFixed(3)+' '+a.mean.toFixed(0));await to(g,.62,700);const t=await titles(g);ok('reduced motion: scrolling still changes the service',is(t1,1)&&is(t,3),JSON.stringify([t1,t]))},
none:async()=>{// the same photos without depth
  const seen=async(g,name)=>{const res=[];for(const [f,i] of [[.05,0],[.62,3],[.95,5]]){await to(g,f,1300);const t=await titles(g),p=await g.evaluate(i=>{const m=document.querySelectorAll('#services li')[i].querySelector('.svp img');return m&&m.naturalWidth>0&&+getComputedStyle(m.closest('.svp')).opacity>.9&&m.getBoundingClientRect().width>300},i);res.push(is(t,i)&&p)}ok(name,res.every(Boolean),JSON.stringify(res))};
  await Promise.all([
    (async()=>{const g=await open({},{before:g=>g.addInitScript(()=>{const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:f.call(this,k,...a)}})});await to(g,0);ok('no WebGL 2: switches to plain photos',await ready(g,'flat'));await seen(g,'no WebGL 2: titles and photos follow the scroll')})(),
    (async()=>{const g=await open();await to(g,.05);await ready(g);await g.evaluate(()=>document.querySelector('#services canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());ok('graphics lost halfway: switches to plain photos',await ready(g,'flat'));await seen(g,'graphics lost halfway: titles and photos follow the scroll')})(),
    (async()=>{const hit={};const g=await open({},{before:g=>g.route(/\/a\/services\/.*webp/,r=>{const u=r.request().url();hit[u]=(hit[u]||0)+1;return hit[u]===1&&r.request().resourceType()==='fetch'?r.fulfill({status:503,body:''}):r.continue()})});await to(g,.05);ok('a photo that fails once is asked for again',await ready(g)&&Math.max(0,...Object.values(hit))>1)})(),
    (async()=>{const g=await open({},{before:g=>g.route(/\/a\/services\/hall-depth/,r=>r.fulfill({status:404,body:''}))});await to(g,.05);ok('a depth picture that never comes: switches to plain photos',await ready(g,'flat'));await seen(g,'a depth picture that never comes: titles and photos follow the scroll')})(),
    (async()=>{const g=await open({},{js:false});const r=await g.locator('#services li').evaluateAll(l=>l.map(e=>{const q=s=>[...e.querySelectorAll(s)].map(x=>{const r=x.getBoundingClientRect();return r.width>20&&r.height>20&&(!x.naturalHeight||x.complete)&&x.naturalWidth!==0&&+getComputedStyle(x.closest('.bd,.svp')||x).opacity===1?[r.top,r.bottom]:0});return [...q('.svp img'),...q('h3'),...q('.btn')]}));
      ok('no scripts: six photos, titles and all buttons, one after the other',r.length===6&&r.every(x=>x.length===4&&x.every(Boolean))&&r.every((x,i)=>!i||x[0][0]>=r[i-1][3][1]-2),JSON.stringify(r).slice(0,300))})()])},
links:async()=>{const land=async(h,s)=>{const c=await b.newContext({viewport:{width:1440,height:900}}),g=await c.newPage();await g.goto(U+'/'+h,{waitUntil:'load'});await wait(1800);return g.evaluate(s=>document.querySelector(s).getBoundingClientRect().top,s)};const [a,c]=await Promise.all([land('#services','#services'),land('#contact','#contact')]);ok('a link to #services lands on the section',Math.abs(a)<3,a);ok('a link to #contact lands on the form',Math.abs(c)<120,c);
  const g=await open();await to(g,.5,500);await g.evaluate(()=>document.querySelector('#contact').scrollIntoView({behavior:'instant'}));await wait(120);await g.setViewportSize({width:1180,height:900});await wait(900);ok('resizing elsewhere on the page does not pull you back',await g.evaluate(()=>document.querySelector('#services').getBoundingClientRect().bottom<innerHeight))}};
const pick=(process.env.ONLY||Object.keys(G).join()).split(',');
for(const set of [['desk','keys','links'],['phone'],['calm','none']])await Promise.all(set.filter(k=>pick.includes(k)).map(k=>G[k]().catch(e=>ok(k+': '+e.message.slice(0,240),0))));
console.log(`${WK?'webkit':'chrome'}: ${n-bad} of ${n} pass`);await b.close();process.exit(bad?1:0)})();
