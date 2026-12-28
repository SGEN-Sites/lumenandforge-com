// The dome in the hero. A geodesic dome drawn in light, a lamp on its shell that throws a moving ray, dust and embers.
// new Halo(domeCanvas,fxCanvas,textBlock,{dpr}) then set .ignite and .push (0 to 1), call .point(x,y) and .frame(seconds)
class Halo{
 constructor(cv,fc,tx,o){
  Object.assign(this,{cv,fc,tx,o,ignite:0,push:0,mx:.4,my:.4,tx_:.4,ty_:.4});this.g=cv.getContext('2d');
  const F=(1+Math.sqrt(5))/2,v=[[-1,F,0],[1,F,0],[-1,-F,0],[1,-F,0],[0,-1,F],[0,1,F],[0,-1,-F],[0,1,-F],[F,0,-1],[F,0,1],[-F,0,-1],[-F,0,1]],nn=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(q=>q.map(i=>nn(v[i])));
for(let k=0;k<3;k++)f=f.flatMap(([a,b,c])=>{const m=(p,q)=>nn(p.map((x,i)=>x+q[i])),x=m(a,b),y=m(b,c),z=m(c,a);return[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]});
const E=new Map();f.forEach(q=>[[0,1],[1,2],[2,0]].forEach(([i,j])=>E.set([q[i],q[j]].map(p=>p.map(x=>x.toFixed(4)).join()).sort().join('|'),[q[i],q[j]])));const ed=[...E.values()].filter(([a,b])=>a[1]>-.1||b[1]>-.1);
  this.ed=ed;const G=this.G=fc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!G)return;
  const FS=`precision highp float;uniform vec2 R,P,C;uniform float t,ig,ai,rd,mb,pu;const vec3 O=vec3(1.,.353,.122),W=vec3(1.,.77,.47);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){float ra=R.x/R.y;vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;vec2 x=vec2(s.x*ra,s.y);vec2 b=x-P;vec3 c=vec3(0.);
 float inside=smoothstep(rd+.002,rd-.012,length(x-C));float out_=1.-inside;
 float r=max(-b.x,.0001),on=step(b.x,0.),a=atan(b.y,r)+ai,w=mix(.13,.17,mb);
 float cone=smoothstep(w,w*.3,abs(a))*on,edge=exp(-pow((abs(a)-w*.84)*80.,2.))*on;
 float rays=.4+.8*fb(vec2(a*40.+3.,t*.16))+.35*fb(vec2(a*95.,t*.3-r*.8)),hz=.6+.7*fb(vec2(r*3.-t*.12,b.y*5.+t*.05));
 float reach=smoothstep(ig*3.2,ig*3.2-.6,r),fall=exp(-r*mix(.85,2.,mb));
 c+=(O*(cone*rays*hz*.44+edge*.27)+W*exp(-pow(a*42.,2.))*on*exp(-r*1.6)*.42)*fall*reach*out_;
 // the same light spills back into the dome
 float l=length(b);float ia=abs(atan(b.x*(C.y-P.y)-b.y*(C.x-P.x),dot(b,C-P)));c+=O*inside*smoothstep(.8,.0,ia)*exp(-l*3.2)*(.25+.5*fb(vec2(ia*9.,t*.12)))*.55*step(x.y,C.y);
 for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(log(r+.05)*(5.+f*2.)-t*(.16+f*.07),a*(16.+f*9.));vec2 id=floor(q);vec2 e=fract(q)-.5;float u=h(id+f*17.);vec2 j=(vec2(h(id+3.),h(id+9.))-.5)*.6;float tw=.5+.5*sin(t*(1.+u*3.)+u*40.);c+=vec3(1.,.7,.4)*smoothstep(.09+.05*u,.0,length((e-j)*vec2(1.,.8)))*step(.72,u)*cone*tw*fall*.8*out_;}
 float fl=(.94+.06*sin(t*7.));c+=(vec3(1.,.9,.75)*exp(-l*70.)+W*exp(-l*26.)*.6+O*exp(-l*8.)*.3)*fl;
 c*=max(0.,1.-pu*1.7);
 for(int i=0;i<3;i++){float f=float(i),sc=7.+f*5.;vec2 q=((s-.5)*vec2(ra,1.)/(1.+pu*(.6+f*.5))+vec2(ra,1.)*.5)*sc;q.y+=t*(.32+f*.13);q.x+=sin(q.y*.7+f*2.)*.35;vec2 id=floor(q);vec2 e=fract(q)-.5;float u=h(id+f*31.);vec2 j=(vec2(h(id+5.),h(id+2.))-.5)*.7;float l=length(e-j);float m=step(.86,u)*smoothstep(.05,1.,s.y)*(.4+.6*sin(t*2.*u+u*50.));c+=(W*smoothstep(.045,.0,l)+O*exp(-l*l*160.)*.5)*max(m,0.);}

 c*=ig;c+=(h(s*R+t)-.5)*.012;c=clamp(c,0.,1.);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}// alpha never below the color: Safari can wrap brighter pixels round to green`;
  const sh=(y,s)=>{const q=G.createShader(y);G.shaderSource(q,s);G.compileShader(q);if(!G.getShaderParameter(q,G.COMPILE_STATUS))console.error(G.getShaderInfoLog(q));return q},p=G.createProgram();
  G.attachShader(p,sh(G.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));G.attachShader(p,sh(G.FRAGMENT_SHADER,FS));G.linkProgram(p);G.useProgram(p);
  G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);const l=G.getAttribLocation(p,'a');G.enableVertexAttribArray(l);G.vertexAttribPointer(l,2,G.FLOAT,false,0,0);
  this.u={};for(const k of['R','P','C','t','ig','ai','rd','mb','pu'])this.u[k]=G.getUniformLocation(p,k);
 }
 point(x,y){this.tx_=x;this.ty_=y}
 // where everything sits. The lamp is a point on the shell; the ray passes above the words, so the dome is placed from the top of the text
 place(w,h,d,t){const m=innerWidth<=820&&innerHeight>480,top=this.tx.offsetTop*d,q=this.push,e=q*q*(3-2*q);let R,cx,cy;
  if(m){cy=top-16*d;R=Math.max(24*d,Math.min(w*.5,(cy-68*d)*.92));cx=w*.64}else{R=Math.min(w*.335,h*.66);cx=w*.8;cy=Math.min(h*.86,top-34*d+R*.913)}
  R+=(Math.max(w*.72,h*1.15)-R)*e;cx+=(w*.5-cx)*e;cy+=(h*1.06-cy)*e;
  const th=(114+Math.sin(t*.23)*3-(this.mx-.5)*9)*Math.PI/180;return{m,e,R,cx,cy,sx:cx+Math.cos(th)*R,sy:cy-Math.sin(th)*R,ux:Math.cos(th),uy:Math.sin(th)}}
 dome(t,w,h,d,L){const g=this.g,cv=this.cv,ig=this.ignite,{R,cx,cy,sx,sy,ux,uy,e,m}=L;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  g.fillStyle='#090A0D';g.fillRect(0,0,w,h);let q=g.createRadialGradient(cx,cy,R*.1,cx,cy,R*1.2);q.addColorStop(0,`rgba(255,90,31,${.26*ig})`);q.addColorStop(.75,`rgba(90,33,11,${.26*ig})`);q.addColorStop(1,'rgba(9,10,13,0)');
  g.save();g.beginPath();g.rect(0,0,w,cy);g.clip();g.fillStyle=q;g.fillRect(0,0,w,h);g.lineCap='round';
  const a=t*.05+(this.mx-.5)*.5+e*.5,ca=Math.cos(a),sa=Math.sin(a),lx=(this.mx-.5)*1.6+.1*(1-e),ly=.55-(this.my-.5)*.9,front=Math.max(0,1-e*1.6),back=.22+.7*e;
  for(const[A,B]of this.ed){const z1=A[0]*sa+A[2]*ca,z2=B[0]*sa+B[2]*ca,z=(z1+z2)/2,k=z>0?front:back;if(k<.01)continue;const x1=A[0]*ca-A[2]*sa,x2=B[0]*ca-B[2]*sa,x=(x1+x2)/2,y=(A[1]+B[1])/2,rim=1-Math.abs(z);
   const li=Math.min(1,Math.exp(-((x-ux)**2+(y-uy)**2)*3.4)*1.1+Math.exp(-((x-lx)**2+(y-ly)**2)*4)*(.55+e*.3)),al=k*(.09+.3*rim*rim+.85*li)*ig;
   g.strokeStyle=li>.55?`rgba(255,196,119,${al})`:`rgba(255,${90+60*li|0},${31+50*li|0},${al})`;g.lineWidth=d*(z>0?.8+li*1.1:.6+e*(.4+li));g.beginPath();g.moveTo(cx+x1*R,cy-A[1]*R);g.lineTo(cx+x2*R,cy-B[1]*R);g.stroke()}
  for(const[lw,k]of[[16,.06],[7,.12],[1.6,1]]){q=g.createRadialGradient(sx,sy,0,sx,sy,R*1.7);q.addColorStop(0,`rgba(255,196,119,${ig*k})`);q.addColorStop(.25,`rgba(255,128,81,${.95*ig*k})`);q.addColorStop(1,`rgba(255,90,31,${.45*ig*k})`);g.strokeStyle=q;g.lineWidth=d*lw;g.beginPath();g.arc(cx,cy,R,Math.PI,0);g.stroke()}
  g.restore();
  if(!m){q=g.createRadialGradient(cx,cy,0,cx,cy,R);q.addColorStop(0,`rgba(255,90,31,${.2*ig})`);q.addColorStop(1,'rgba(255,90,31,0)');g.fillStyle=q;g.fillRect(cx-R,cy,R*2,h-cy)}
  q=g.createLinearGradient(cx-R*1.4,0,cx+R*1.4,0);q.addColorStop(0,'rgba(255,196,119,0)');q.addColorStop(.5,`rgba(255,196,119,${.8*ig})`);q.addColorStop(1,'rgba(255,196,119,0)');g.fillStyle=q;g.fillRect(cx-R*1.4,cy-d*.7,R*2.8,d*1.4)}
 frame(t,still){const c=this.cv,d=Math.min(devicePixelRatio||1,this.o.dpr),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return;
  if(!still){this.mx+=(this.tx_-this.mx)*.06;this.my+=(this.ty_-this.my)*.06}const L=this.place(w,h,d,t);this.dome(t,w,h,d,L);const G=this.G,u=this.u,f=this.fc;if(!G)return;
  if(f.width!==w||f.height!==h){f.width=w;f.height=h}G.viewport(0,0,w,h);G.uniform2f(u.R,w,h);G.uniform2f(u.P,L.sx/h,L.sy/h);G.uniform2f(u.C,L.cx/h,L.cy/h);G.uniform1f(u.rd,L.R/h);G.uniform1f(u.t,t);G.uniform1f(u.ig,this.ignite);G.uniform1f(u.mb,L.m?1:0);G.uniform1f(u.pu,L.e);
  // the ray only swings upward from level, so it never drops onto the headline
  G.uniform1f(u.ai,.16+(.5-this.my)*.06+Math.sin(t*.35)*.025);G.drawArrays(G.TRIANGLES,0,3)}
}
