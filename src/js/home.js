// Home: splash, the lamp, the dome, the reel, the room.
(()=>{const {$,$$,calm,touch,small,cl,loop,near,prog,strike,load3}=LF,D=document,R=D.documentElement;
// ---------- splash
const sp=$('#splash');let lit=calm?1:0;const done=()=>{if(!sp||sp.hidden)return;sp.hidden=true;R.classList.remove('sp');lit=lit||.35};if(sp&&!sp.hidden){setTimeout(done,2250);setTimeout(()=>lit=lit||.05,1500);$('.skip2',sp).onclick=done;sp.onclick=done;addEventListener('keydown',done,{once:true});addEventListener('wheel',done,{once:true,passive:true});addEventListener('touchmove',done,{once:true,passive:true})}else lit=lit||.05;
// ---------- hero
const H=$('#hero'),cv=$('#forge'),bt=$('.bts'),tx=$('.hx1');const mob=small();let F;
const beam=(x,y)=>{for(const e of [bt]){const r=e.getBoundingClientRect();e.style.setProperty('--bx',(x-r.left).toFixed(0)+'px');e.style.setProperty('--by',(y-r.top).toFixed(0)+'px')}};
if(!calm){F=new Forge(cv,{src:LF.base+'/a/b/anvil-cover'+(mob?'-m':'')+'.webp',lens:[.4146,.343],zoom:mob?1:1.3,anchor:mob?[.34,.3]:[0,.3],dpr:mob?1.25:1.5});if(!F.dead){F.onready=()=>{cv.classList.add('on')};let ptr=0,mx=.3,my=.62;H.addEventListener('pointermove',e=>{ptr=1;const r=cv.getBoundingClientRect();mx=e.clientX/r.width;my=(e.clientY-r.top)/r.height;F.point(mx,my)});
 let g0;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;g0=g0??e.beta;ptr=1;mx=cl(.4+e.gamma/60);my=cl(.5+(e.beta-g0)/50);F.point(mx,my)});
 loop(H,t=>{if(lit){F.ignite+=(1-F.ignite)*.028}const p=prog(H);F.push=Math.pow(p,1.35);if(!ptr){mx=.25+Math.sin(t*.45)*.14;my=.6+Math.sin(t*.7)*.2;F.point(mx,my)}F.frame(t);tx.style.opacity=cl(1-p*2.6);tx.style.transform=`scale(${1+p*.7})`;tx.style.visibility=p>.4?'hidden':'';beam(F.mx*innerWidth,F.my*innerHeight)})}}
else{beam(innerWidth*.3,innerHeight*.6);bt.style.background='none';bt.style.color='#F2F1ED'}
// ---------- the dome
const Dm=$('[data-dome]'),lb=$('[data-list]',Dm);let gl=0;try{gl=!!D.createElement('canvas').getContext('webgl')}catch(e){}
if(gl){Dm.classList.add('can');const set=o=>{Dm.classList.toggle('is3d',o);lb.setAttribute('aria-pressed',!o);$('span',lb).textContent=o?'All projects':'Dome'};
 const go=()=>load3().then(()=>{if(!Dm._d)LF.Dome(Dm)});if(!calm){set(true);near(Dm,go,'1600px');go().catch(()=>{set(false);Dm.classList.remove('can')})}else set(false);lb.onclick=()=>{const o=!Dm.classList.contains('is3d');set(o);if(o)go();Dm.scrollIntoView()}}
// ---------- the reel opens
const rl=$('[data-reel]');if(!calm)loop(rl,()=>{if(small()){rl.style.cssText='';return}const p=cl((prog(rl)+.02)/.62),q=p*p*(3-2*p),s=1+q*5;const pt=[[0,-32],[28,-16],[28,16],[0,32],[-28,16],[-28,-16]].map(([x,y])=>`${(50+x*s).toFixed(1)}% ${(50+y*s).toFixed(1)}%`).join();rl.style.setProperty('--c',pt);rl.style.setProperty('--k',cl((p-.55)/.4))});
// ---------- six lights, one room
const rm=$('[data-room]'),li=$$('.svl li',rm),bk=$$('.bk img',rm),fl=$$('.fl img',rm),bx=$('.box',rm),sh=$('.shaft',rm);let cur=0,mx=0,my=0,cx=0,cy=0;const show=i=>{if(i===cur)return;cur=i;[li,bk,fl].forEach(l=>l.forEach((x,k)=>x.classList.toggle('on',k===i)));sh.style.opacity=0;setTimeout(()=>sh.style.opacity=1,160);strike(.35)};
const jump=i=>{if(small())return;const r=rm.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.5)/li.length,behavior:calm?'auto':'smooth'})};li.forEach((l,i)=>{l.addEventListener('click',e=>{if(!e.target.closest('a')&&i!==cur)jump(i)});l.addEventListener('focusin',()=>{if(i!==cur){show(i);jump(i)}})});
rm.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
loop(rm,()=>{if(small())return;const p=prog(rm)*li.length;show(Math.min(li.length-1,Math.floor(p)));if(calm)return;cx+=(mx-cx)*.06;cy+=(my-cy)*.06;const f=p-Math.floor(p);bx.style.transform=`translateZ(0) scale(${1.02+f*.05})`;bx.style.perspectiveOrigin=`${50+cx*22}% ${46+cy*16}%`;sh.style.transform=`skewX(${cx*-14}deg)`});
})();
