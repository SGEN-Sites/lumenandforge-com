// Home: splash, the lamp, the dome, the reel, the room.
(()=>{const {$,$$,calm,touch,small,cl,loop,near,prog,strike,load3}=LF,D=document,R=D.documentElement;
// ---------- splash
const sp=$('#splash');let lit=calm?1:0;const done=()=>{if(!sp||sp.hidden)return;sp.hidden=true;R.classList.remove('sp');lit=lit||.35};if(sp&&!sp.hidden){setTimeout(done,2250);setTimeout(()=>lit=lit||.05,1500);$('.skip2',sp).onclick=done;sp.onclick=done;addEventListener('keydown',done,{once:true});addEventListener('wheel',done,{once:true,passive:true});addEventListener('touchmove',done,{once:true,passive:true})}else lit=lit||.05;
// ---------- hero
const H=$('#hero'),cv=$('#halo'),tx=$('.hx1'),fg=$('.fg',H),mob=small(),F=new Halo(cv,$('#rays'),tx,{dpr:mob?1.25:1.5});
if(!calm){let ptr=0,mx=.4,my=.4;H.addEventListener('pointermove',e=>{ptr=1;const r=cv.getBoundingClientRect();F.point(e.clientX/r.width,(e.clientY-r.top)/r.height)});
 let g0;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;g0=g0??e.beta;ptr=1;F.point(cl(.4+e.gamma/60),cl(.5+(e.beta-g0)/50))});
 loop(H,t=>{if(lit)F.ignite+=(1-F.ignite)*.028;const p=prog(H);F.push=p;if(!ptr){mx=.4+Math.sin(t*.3)*.2;my=.4+Math.sin(t*.5)*.25;F.point(mx,my)}F.frame(t);fg.style.opacity=cl((p-.45)/.5)**1.6;tx.style.opacity=cl(1-p*2.6);tx.style.transform=`scale(${1+p*.35})`;tx.style.visibility=p>.4?'hidden':''})}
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
const rl=$('[data-reel]'),sm=$('.seam',rl);if(!calm)loop(rl,()=>{if(small()){rl.style.cssText='';return}const y=Math.max(0,-rl.getBoundingClientRect().top/innerHeight),k=1-cl((y-.25)/.65);sm.style.transform=`translate3d(0,${(-y*innerHeight).toFixed(1)}px,0)`;sm.style.opacity=k*k*(3-2*k);rl.style.setProperty('--k',cl((y-.5)/.35))});
// ---------- six lights, one room
const rm=$('[data-room]'),li=$$('.svl li',rm),bk=$$('.bk img',rm),fl=$$('.fl img',rm),bx=$('.box',rm),sh=$('.shaft',rm);let cur=0,mx=0,my=0,cx=0,cy=0;const show=i=>{if(i===cur)return;cur=i;[li,bk,fl].forEach(l=>l.forEach((x,k)=>x.classList.toggle('on',k===i)));sh.style.opacity=0;setTimeout(()=>sh.style.opacity=1,160);strike(.35)};
const jump=i=>{if(small())return;const r=rm.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.5)/li.length,behavior:calm?'auto':'smooth'})};li.forEach((l,i)=>{l.addEventListener('click',e=>{if(!e.target.closest('a')&&i!==cur)jump(i)});l.addEventListener('focusin',()=>{if(i!==cur){show(i);jump(i)}})});
rm.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
loop(rm,()=>{if(small())return;const p=prog(rm)*li.length;show(Math.min(li.length-1,Math.floor(p)));if(calm)return;cx+=(mx-cx)*.06;cy+=(my-cy)*.06;const f=p-Math.floor(p);bx.style.transform=`translateZ(0) scale(${1.02+f*.05})`;bx.style.perspectiveOrigin=`${50+cx*22}% ${46+cy*16}%`;sh.style.transform=`skewX(${cx*-14}deg)`});
})();
