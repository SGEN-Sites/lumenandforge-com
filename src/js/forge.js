// The live beam. Draws one still picture of the anvil and adds what a picture cannot do: the lamp ignites, the beam
// follows the pointer, dust drifts through it, embers rise, and the camera can fly into the lens. The picture itself is not changed.
// new Forge(canvas,{src,lens:[x,y],zoom,anchor:[x,y]}) then set .ignite .push .aimX .aimY (all 0 to 1, aim -1 to 1) and call .frame(seconds)
class Forge{
 constructor(cv,o){
  this.cv=cv;this.o=Object.assign({zoom:1,anchor:[.5,.5],embers:1},o);this.ignite=0;this.push=0;this.mx=.3;this.my=.5;this.tx=.3;this.ty=.5;this.lamp=0;this.orange=[1,90/255,31/255];
  const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g){this.dead=1;return}
  const V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const F=`precision highp float;
uniform sampler2D T;uniform vec2 R,M,L,Z,A;uniform float t,ig,pu,la,em,ia;uniform vec3 O;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
 vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R; float ra=R.x/R.y;
 // cover, with a zoom and an anchor
 vec2 k=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.); k/=Z.x; vec2 o=(1.-k)*A; 
 vec2 p=o+s*k; vec2 ls=(L-o)/k; // lens on screen
 float zo=exp(pu*pu*4.2); p=L+(p-L)/zo;
 // a little depth: the anvil and the near floor move against the wall
 float d=smoothstep(.5,.6,p.x)*smoothstep(.95,.86,p.x)*smoothstep(.2,.3,p.y)*.8+smoothstep(.52,1.,p.y)*1.1;
 p+=(M-.5)*vec2(-.014,-.008)*d*(1.-pu);
 vec3 c=texture2D(T,clamp(p,.001,.999)).rgb;
 // before the lamp ignites only the steel is visible
 float g0=dot(c,vec3(.25,.5,.25)); vec3 cold=vec3(g0)*vec3(.5,.56,.66)*.5; {vec2 b0=(p-L)*vec2(ia,1.);cold*=1.-.93*smoothstep(.02,-.04,b0.x)*smoothstep(.5,.3,abs(atan(b0.y,max(-b0.x,.0001))))*smoothstep(.62,.5,p.y);} 
 float dl=length((p-L)*vec2(ia,1.));
 c=mix(cold,c,smoothstep(0.,1.,ig*1.7-dl*.7));
 // beam space: a = angle off the axis, r = distance from the lens
 vec2 b=(p-L)*vec2(ia,1.); float r=max(-b.x,.0001); float ai=(M.y-L.y)*.32; float a=atan(b.y,r)-ai; float on=step(b.x,0.);
 float w=.285; float cone=smoothstep(w,w*.35,abs(a))*on; 
 float rays=.45+.8*fb(vec2(a*26.+3.,t*.16))+.4*fb(vec2(a*70.,t*.3-r*.8)); 
 float edge=exp(-pow((abs(a)-w*.86)*60.,2.))*.5;
 float reach=smoothstep(ig*2.4,ig*2.4-.5,r); float fall=exp(-r*1.15);
 float hz=.55+.75*fb(vec2(r*3.-t*.12,b.y*5.+t*.05));
 vec3 ad=O*(cone*rays*hz*.42+edge*on*.4)*fall*reach*ig;
 ad+=vec3(1.,.6,.32)*exp(-pow(a*13.,2.))*on*exp(-r*2.6)*.26*reach*ig; c=1.-(1.-min(c,1.))*(1.-min(ad,1.));
 // dust inside the beam
 for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(log(r+.05)*(5.+f*2.)-t*(.16+f*.07),a*(16.+f*9.));vec2 id=floor(q);vec2 e=fract(q)-.5;float u=h(id+f*17.);vec2 j=(vec2(h(id+3.),h(id+9.))-.5)*.6;float tw=.5+.5*sin(t*(1.+u*3.)+u*40.);c+=vec3(1.,.7,.4)*smoothstep(.09+.05*u,.0,length((e-j)*vec2(1.,.8)))*step(.72,u)*cone*tw*fall*1.4*ig;}
 // embers in front of everything
 for(int i=0;i<3;i++){float f=float(i),sc=7.+f*5.;vec2 q=vec2(s.x*ra,s.y)*sc;q.y+=t*(.32+f*.13);q.x+=sin(q.y*.7+f*2.)*.35;vec2 id=floor(q);vec2 e=fract(q)-.5;float u=h(id+f*31.);vec2 j=(vec2(h(id+5.),h(id+2.))-.5)*.7;float l=length(e-j);float m=step(.86,u)*smoothstep(.05,1.,s.y)*(.4+.6*sin(t*2.*u+u*50.));c+=(vec3(1.,.77,.47)*smoothstep(.045,.0,l)+O*exp(-l*l*160.)*.5)*max(m,0.)*em*ig*(1.-pu);}
 // the pointer is a lamp too: it lights the steel and the floor near it
 vec2 v=(s-M)*vec2(ra,1.); float lm=exp(-dot(v,v)*9.)*la; c+=c*O*lm*3.2+O*lm*.035;
 // lens flare and the flood of light on the way in
 vec2 q=(s-ls)*vec2(ra,1.); float fl=exp(-length(q)*(9.-7.*pu)); vec3 f2=O*fl*(.2+pu*2.6)*ig; f2+=vec3(1.,.77,.47)*exp(-length(q)*(26.-20.*pu))*(.16+pu*1.6)*ig*(.92+.08*sin(t*9.)); c=1.-(1.-min(c,1.))*(1.-min(f2,1.));
 c=mix(c,O,smoothstep(.62,.95,pu+max(0.,.25-length(q)*.3)*pu));
 c+=(h(s*R+t)-.5)*.018*(1.-smoothstep(.6,.9,pu));
 gl_FragColor=vec4(c,1.);}`;
  const sh=(ty,s)=>{const x=g.createShader(ty);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(x));return x};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,V));g.attachShader(p,sh(g.FRAGMENT_SHADER,F));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');const la=g.getAttribLocation(p,'a');g.enableVertexAttribArray(la);g.vertexAttribPointer(la,2,g.FLOAT,false,0,0);
  this.u={};for(const k of ['R','M','L','Z','A','t','ig','pu','la','em','ia','O'])this.u[k]=g.getUniformLocation(p,k);
  const im=new Image();im.onload=()=>{g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);this.ia=im.width/im.height;this.ready=1;this.onready&&this.onready()};im.src=o.src;
 }
 point(x,y){this.tx=x;this.ty=y;this.lampT=1}
 // where the lens is on the screen, 0 to 1
 lens(){const r=this.cv.clientWidth/this.cv.clientHeight,i=this.ia||16/9,z=this.o.zoom,k=r>i?[1/z,i/r/z]:[r/i/z,1/z],A=this.o.anchor;return [0,1].map(j=>(this.o.lens[j]-(1-k[j])*A[j])/k[j])}
 frame(t){
  if(!this.ready)return;const g=this.g,c=this.cv,d=Math.min(devicePixelRatio||1,this.o.dpr||1.5),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  this.mx+=(this.tx-this.mx)*.07;this.my+=(this.ty-this.my)*.07;this.lamp+=((this.lampT||0)-this.lamp)*.05;
  const u=this.u,o=this.o;g.viewport(0,0,w,h);g.uniform2f(u.R,w,h);g.uniform2f(u.M,this.mx,this.my);g.uniform2f(u.L,...o.lens);g.uniform2f(u.Z,o.zoom,o.zoom);g.uniform2f(u.A,...o.anchor);g.uniform1f(u.t,t);g.uniform1f(u.ig,this.ignite);g.uniform1f(u.pu,this.push);g.uniform1f(u.la,this.lamp);g.uniform1f(u.em,o.embers);g.uniform1f(u.ia,this.ia);g.uniform3f(u.O,...this.orange);g.drawArrays(g.TRIANGLES,0,3)}
}
