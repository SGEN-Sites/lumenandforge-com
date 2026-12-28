// Home: splash, the lamp, the dome, the reel, the walk through the services.
(()=>{const {$,$$,calm,touch,small,cl,loop,near,prog,strike,load3}=LF,D=document,R=D.documentElement;
// ---------- splash
const sp=$('#splash');let lit=calm?1:0;const done=()=>{if(!sp||sp.hidden)return;sp.hidden=true;R.classList.remove('sp');lit=lit||.35};if(sp&&!sp.hidden){setTimeout(done,2250);setTimeout(()=>lit=lit||.05,1500);$('.skip2',sp).onclick=done;sp.onclick=done;addEventListener('keydown',done,{once:true});addEventListener('wheel',done,{once:true,passive:true});addEventListener('touchmove',done,{once:true,passive:true})}else lit=lit||.05;
// ---------- hero
const H=$('#hero'),cv=$('#halo'),tx=$('.hx1'),fg=$('.fg',H),mob=small(),F=new Halo(cv,$('#rays'),tx,{dpr:mob?1.25:1.5});
if(!calm){let ptr=0,mx=.4,my=.4;H.addEventListener('pointermove',e=>{ptr=1;const r=cv.getBoundingClientRect();F.point(e.clientX/r.width,(e.clientY-r.top)/r.height)});
 let g0;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;g0=g0??e.beta;ptr=1;F.point(cl(.4+e.gamma/60),cl(.5+(e.beta-g0)/50))});
 loop(H,t=>{if(lit)F.ignite+=(1-F.ignite)*.028;const p=prog(H);F.push=p;if(!ptr){mx=.4+Math.sin(t*.3)*.2;my=.4+Math.sin(t*.5)*.25;F.point(mx,my)}F.frame(t);fg.style.opacity=cl((p-.4)/.55)**1.4;tx.style.opacity=cl(1-p*2.6);tx.style.transform=`scale(${1+p*.35})`;tx.style.visibility=p>.4?'hidden':''})}
else{F.ignite=1;const d=()=>F.frame(4,1);d();addEventListener('resize',d);D.fonts&&D.fonts.ready.then(d)}
// ---------- the dome
const Dm=$('[data-dome]'),lb=$('[data-list]',Dm);let gl=0;try{gl=!!D.createElement('canvas').getContext('webgl')}catch(e){}
if(gl){Dm.classList.add('can');const set=o=>{Dm.classList.toggle('is3d',o);lb.setAttribute('aria-pressed',!o);$('span',lb).textContent=o?'All projects':'Dome'};
 const go=()=>load3().then(()=>{if(!Dm._d)LF.Dome(Dm)});if(!calm){set(true);near(Dm,go,'1600px');go().catch(()=>{set(false);Dm.classList.remove('can')})}else set(false);lb.onclick=()=>{const o=!Dm.classList.contains('is3d');set(o);if(o)go();Dm.scrollIntoView()}}
// ---------- client logos glide past on a curved screen and light up in the lamp
const ln=$('[data-lanes]');if(ln&&!calm){const L=$$('.lane',ln).map((u,k)=>({li:$$('li',u),off:0,dir:k?1:-1})),hb=$('.hold',ln);let sp=0,held=0,over=0,drag=0,vx=0,x0=0,mv=0,lamp=innerWidth/2,to=null,last=0,foc=0,push=0;ln.classList.add('run');near(ln,()=>$$('img',ln).forEach(i=>i.loading='eager'),'900px');
 const gap=l=>{const w=small()?150:206;return Math.max(w,(innerWidth+w*2)/l.li.length)},mod=(a,n)=>((a%n)+n)%n;
 ln.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=1});ln.addEventListener('pointerleave',()=>{over=0;to=null});
 ln.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.lc'))return;push=0;drag=1;mv=0;vx=0;x0=e.clientX});ln.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')to=e.clientX});
 addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-x0;x0=e.clientX;mv+=Math.abs(d);vx=cl(d/14,-1,1)*14;L.forEach(l=>l.off+=d)});for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>drag=0);
 ln.addEventListener('dragstart',e=>e.preventDefault());ln.addEventListener('click',e=>{if(mv>8&&!e.target.closest('.lc')){e.preventDefault();e.stopPropagation()}mv=0},true);
 const step=k=>{push+=k*gap(L[0])*2};$('.lp',ln).onclick=()=>step(1);$('.ln',ln).onclick=()=>step(-1);ln.addEventListener('keydown',e=>{const k={ArrowLeft:1,ArrowRight:-1}[e.key];if(k){e.preventDefault();foc=0;step(k)}});
 ln.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();L.forEach(l=>l.off-=e.deltaX)}},{passive:false});
 hb.onclick=()=>{held=!held;hb.setAttribute('aria-pressed',held);hb.setAttribute('aria-label',held?'Play':'Pause')};
 ln.addEventListener('focusin',e=>{const li=e.target.closest('.lane li');if(!li||!li.contains(document.activeElement)||!e.target.matches(':focus-visible'))return;foc=1;L.forEach(l=>{const i=l.li.indexOf(li);if(i>=0){const g=gap(l);l.off=innerWidth/2-g/2-i*g+g}})});ln.addEventListener('focusout',()=>foc=0);
 loop(ln,t=>{const dt=Math.min(.05,t-last||0);last=t;const want=held||foc||drag?0:over?.4:1;sp+=(want-sp)*.05;const mvp=push*.1;push-=mvp;if(Math.abs(mvp)>.01)L.forEach(l=>l.off+=mvp);if(!drag){vx*=.9;if(Math.abs(vx)>.05)L.forEach(l=>l.off+=vx)}
  const W=innerWidth,c=W/2,aim=to??c+Math.sin(t*.5)*W*.16;lamp+=(aim-lamp)*.07;ln.style.setProperty('--lx',lamp.toFixed(0)+'px');
  for(const l of L){const g=gap(l),n=l.li.length*g;l.off+=l.dir*sp*dt*(small()?42:62);const iw=small()?124:164;l.li.forEach((e,i)=>{const x=mod(i*g+l.off,n)-g,m=x+g/2,d=(m-c)/c;if(m<-g||m>W+g){if(!e._h){e._h=1;e.style.opacity=0;e.style.transform=`translate3d(${W+400}px,0,0)`}return}e._h=0;
   const k=Math.exp(-(((m-lamp)/(W*.17+70))**2));e.style.transform=`translate3d(${(x+(g-iw)/2).toFixed(1)}px,0,${(-d*d*170+k*46).toFixed(1)}px) rotateY(${(d*34).toFixed(1)}deg)`;e.style.opacity=(.5+.5*k).toFixed(3)})}})}
// ---------- the film fades up out of the dark
const rl=$('[data-reel]'),sm=$('.seam',rl);if(!calm)loop(rl,()=>{if(small()){rl.style.cssText='';return}const y=Math.max(0,-rl.getBoundingClientRect().top/innerHeight),k=1-cl((y-.25)/.65);sm.style.transform=`translate3d(0,${(-y*innerHeight).toFixed(1)}px,0)`;sm.style.opacity=k*k*(3-2*k);rl.style.setProperty('--k',cl((y-.5)/.35));rl.style.setProperty('--z',cl(2.4-2.4*rl.getBoundingClientRect().bottom/innerHeight).toFixed(3))});
// ---------- six services, one walk: scrolling carries you through real photos, and the far part of each one opens first, into the next
{const rm=$('[data-room]'),pin=$('.pin',rm),cv=$('canvas',rm),li=$$('.svl li',rm),ib=$$('.idx button',rm),tall=matchMedia('(max-width:820px) and (orientation:portrait)'),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// s: its service. len: how long it lasts. look: the point you walk towards. fit: 1 fills the screen. rim: how softly its edge ends. melt: the depths that open into the next photo.
// in, dive: how close you get while it does. half: how far that has gone when the next photo fills half of the picture, which is when the title changes
const P=[{p:'dome',s:0,len:1.15,look:[.5,.43],fit:1.42,rim:.16,melt:[.3,.8],in:.34,dive:.4,half:.54},{p:'louvre',s:1,len:1,look:[.57,.4],fit:1,rim:.03,melt:[0,.8],in:.3,dive:.74,half:.29},
 {p:'sketch',s:2,len:.66,look:[.52,.42],fit:1,rim:.03,melt:[0,.75],in:.26,dive:.86,half:.52},{p:'world',s:2,len:.84,look:[.62,.38],fit:1,rim:.03,melt:[0,.7],in:.3,dive:.72,half:.33},
 {p:'hall',s:3,len:1,look:[.51,.42],fit:1.24,rim:.1,melt:[0,.4],in:.42,dive:.56,half:.39},{p:'desk',s:4,len:1,look:[.62,.36],fit:1.02,rim:.06,melt:[.05,.75],in:.3,dive:.66,half:.44},{p:'car',s:5,len:1,look:[.5,.44],fit:1.24,rim:.1,melt:[0,.8],in:.3,dive:.7,half:1}];
let total=0;for(const p of P){p.a=total;p.b=total+=p.len}const own=li.map((_,i)=>P.filter(p=>p.s===i));
let deep=0,off=0,cur=0,u=0,last=0,mx=0,my=0,px=0,py=0,hand=touch,drawn='';rm.classList.add('walk');
const show=i=>{if(i===cur)return;cur=i;li.forEach((e,k)=>e.classList.toggle('on',k===i));ib.forEach((e,k)=>k===i?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'));strike(.35)};
// how far along the walk the page is scrolled, and the way to a service
const aim=()=>{const r=rm.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-pin.clientHeight))*total};
const go=i=>{const r=rm.getBoundingClientRect(),[a,b]=own[i];scrollTo({top:scrollY+r.top+(r.height-pin.clientHeight)*(a.a+(b?.2:a.len*.3))/total,behavior:calm?'auto':'smooth'})};
ib.forEach((b,i)=>b.onclick=()=>go(i));li.forEach((l,i)=>l.addEventListener('focusin',e=>{if(i!==cur&&e.target.matches(':focus-visible'))go(i)}));
rm.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){hand=0;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
// turning a phone or resizing the window changes how tall the walk is: stay at the same place in it
let inside=0,keep=0,wide=innerWidth;const stay=()=>{const r=rm.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-pin.clientHeight)*u/total,behavior:'instant'})};
addEventListener('scroll',()=>{const r=rm.getBoundingClientRect();inside=r.top<0&&r.bottom>innerHeight},{passive:true});
addEventListener('resize',()=>{if(innerWidth===wide)return;wide=innerWidth;const t=performance.now();if(inside||t<keep){keep=t+400;stay()}});
// one photo on the screen: fill it, keep the point you walk towards in a good spot, and never pull an edge into view unless fit says so.
// up = an upright phone or tablet: the photo stands above the title, at least as wide as the screen. Otherwise a photo that is narrower than the screen stands on the right, beside the title
const place=(p,W,h,up)=>{const A=(deep.scene[p.p]||{aspect:1}).aspect,R=W/h,zoom=Math.min(Math.min(A/R,1)*.9*p.fit,up?A/R:9),pw=A/zoom/R,ph=1/zoom,[fx,fy]=p.look;
 return{focus:p.look,centre:[pw<1.04?up?.5+(fx-.5)*pw:1.05-(1-fx)*pw:cl(up?.5:.6,1.03-(1-fx)*pw,fx*pw-.03),ph<1.04?.5:cl(.44,1.03-(1-fy)*ph,fy*ph-.03)],zoom,rim:p.rim,melt:p.melt}};
const gone=(i,x)=>i<0?1:i>=P.length-1?0:ss(P[i].b-.44,P[i].b+.16,x);
const walk=(x,t,W,H,fade,dim)=>{const up=tall.matches,h=up?Math.max(H*.66,H-(W>768?200:287)):H;let i=0;while(gone(i,x)>=1)i++;
 for(const k of gone(i,x)>0?[i+1,i]:[i]){const p=P[k],q=place(p,W,h,up),enter=gone(k-1,x),leave=gone(k,x),life=cl((x-p.a)/p.len),push=leave**1.15;
  q.zoom*=mix(1.05,1,enter)*mix(1,.93,life)*mix(1,p.dive,push);q.centre=[mix(q.centre[0],.5,push),mix(q.centre[1],.47,push)];
  q.cam=[px*.072+Math.sin(t*.4)*.01,py*.05+Math.cos(t*.31)*.007,mix(-.05,0,enter)+life*.1+push*p.in];q.gone=leave;q.soft=push*.9;q.fade=up?[0,0,fade[2],.34]:fade;q.dim=dim*mix(.72,1,enter);deep.draw(p.p,0,0,W,h,q)}
 return gone(i,x)>P[i].half?i+1:i};
// without WebGL 2, or when the graphics give up: the same photos, one fading into the next
const flat=()=>{off=1;deep=0;rm.classList.remove('deep');rm.classList.add('flat')};
// as many pixels as crisp photos need, fewer where the computer can't keep up. If fewer don't help (a battery saver holds the speed down) sharpness comes back, and where it stays slow plain photos take over.
// Measured once all photos are there: loading them is slow for a moment on any phone
let slow=0,held=0,was=0,share=1,settled=0;const sharp=(W,H)=>Math.min(2,Math.sqrt((tall.matches?1.3e6:3.2e6)*share/(W*H)));
const tune=dt=>{if(settled||deep.count<P.length)return;slow+=(dt-slow)*.04;held+=dt;if(held<1.5)return;held=0;if(slow<.023)was=0;else if(was&&slow>was*.92||share<.35){settled=1;if(slow>.045)flat();else if(share>=.35)share=1}else{was=slow;share*=.7}};
loop(rm,t=>{if(performance.now()<keep)stay();const r=rm.getBoundingClientRect(),W=pin.clientWidth,H=pin.clientHeight,gap=t-last,dt=Math.min(gap,.05),to=aim();last=t;u=calm||gap>.3||Math.abs(to-u)<.0004?to:mix(u,to,1-Math.exp(-dt*6.5));
 let i=P.findIndex(p=>u<p.b);if(i<0)i=P.length-1;ib.forEach((b,k)=>{const o=own[k],q=cl((u-o[0].a)/(o[o.length-1].b-o[0].a)).toFixed(3);if(b._q!==q)b.style.setProperty('--q',b._q=q)});
 if(deep){const enter=cl(r.top/H),leave=cl((H-r.bottom)/H),fade=[0,0,.5*ss(0,.5,enter),.5*ss(0,.5,leave)],dim=1-.5*ss(0,1,enter);
  if(calm){const o=own[P[i].s],k=[i,W,H,deep.count,...fade.map(f=>f.toFixed(2))].join();if(k!==drawn){drawn=k;deep.begin(sharp(W,H),1);walk(o[o.length-1].a+.3,0,W,H,fade,dim)}}
  else{const k=1-Math.exp(-dt*3.6);px=mix(px,hand?Math.sin(t/2.6)*.22:mx,k);py=mix(py,hand?Math.cos(t/3.3)*.2:my,k);deep.begin(sharp(W,H));i=walk(u,t,W,H,fade,dim);if(gap<.3)tune(gap)}}
 show(P[i].s)});
// the photos come when the section is near, the closest one first
near(rm,async()=>{try{const d=new Deep(cv,touch&&small()?18:28),left=[...P],url=LF.base+'/a/services/',far=p=>Math.abs((p.a+p.b)/2-aim());cv.addEventListener('webglcontextlost',flat);
 while(left.length&&!off){left.sort((a,b)=>far(a)-far(b));const n=left.shift().p;await d.load(n,`${url}${n}.webp`,`${url}${n}-depth.webp`);if(!deep&&!off){deep=d;rm.classList.add('deep')}}}catch(e){flat()}},'1600px')}
})();
