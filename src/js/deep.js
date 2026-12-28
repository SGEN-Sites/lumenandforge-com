// Real photos with real depth, drawn on one canvas (Services on Home).
// Every photo comes with a small depth picture, bright = near: red says how much a part moves, green in which order the parts give way to the next photo (tools/depth.py makes them).
// Nothing in a photo is redrawn. Near parts slide and grow more than far ones, the way they would if you walked through the place.
// new Deep(canvas,steps) throws without WebGL 2. await .load(name,photo,depth), then each frame .begin(sharpness,still) and .draw(name,x,y,w,h,{focus,centre,melt,cam,fade,zoom,gone,dim,soft,rim})
{const VS=`#version 300 es
layout(location=0) in vec2 p;out vec2 v;
void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// size: the rectangle in pixels. focus: the point of the photo you look at, centre: where that point sits. melt: the depths that give way. cam: right, down, forward. fade: left, right, top, bottom, as parts of the rectangle.
// 1. Walk along the line of sight, from near to far, until it meets the photo. Things at depth PIVOT hold still while you look around.
// 2. What passes close by goes out of focus. 3. Past the edge of a photo only its own glow is left.
// 4. The far parts leave first, so whatever stands in front stays until last, dark against the next photo.
const FS=steps=>`#version 300 es
precision highp float;
in vec2 v;out vec4 o;
uniform sampler2D photo,depth;
uniform vec2 size,focus,centre,melt;
uniform vec3 cam;
uniform vec4 fade;
uniform float aspect,zoom,gone,dim,soft,lod,seed,rim;
const vec3 VOID=vec3(9.,10.,13.)/255.;
const int STEPS=${steps};
const float PIVOT=.32;
float rnd(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec2 r=(v-centre)*vec2(size.x/size.y,1.)*zoom,inv=vec2(1./aspect,1.);
  vec2 slide=cam.xy-r*cam.z,base=r-cam.xy*PIVOT;
  float st=1./float(STEPS),w=1.+st*rnd(gl_FragCoord.xy+seed),pw=w,s=0.,ps=0.;
  for(int i=0;i<=STEPS+1;i++){
    s=textureLod(depth,focus+(base+slide*w)*inv,0.).r;
    if(s>=w)break;
    pw=w;ps=s;w-=st;
  }
  w=clamp(mix(pw,w,(pw-ps)/max((pw-ps)+(s-w),1e-4)),0.,1.);
  vec2 uv=focus+(base+slide*w)*inv;
  float b=soft*smoothstep(.45,1.,w);vec3 c;
  if(b<.02)c=textureLod(photo,uv,lod).rgb;
  else{
    float l=lod+b*4.4;vec2 e=exp2(l)/vec2(textureSize(photo,0))*.8,k=vec2(e.x,-e.y);
    c=(textureLod(photo,uv,l)*2.+textureLod(photo,uv+e,l)+textureLod(photo,uv-e,l)+textureLod(photo,uv+k,l)+textureLod(photo,uv-k,l)).rgb/6.;
  }
  vec2 m=smoothstep(vec2(0.),vec2(rim/aspect,rim),min(uv,1.-uv));
  vec3 glow=textureLod(photo,clamp(uv,.06,.94),8.).rgb*.26*exp(-3.2*length(max(abs(uv-.5)-.5,0.)*vec2(aspect,1.)));
  c=mix(VOID+glow,c,m.x*m.y);
  float n=clamp((textureLod(depth,uv,0.).g-melt.x)/(melt.y-melt.x),0.,1.),q=gone*1.56-.28;
  float a=smoothstep(q-.28,q+.28,n);
  c*=dim*(1.-.62*smoothstep(.1,.8,gone));
  c+=(rnd(gl_FragCoord.yx+seed*7.)-.5)*.014;
  vec4 f=smoothstep(vec4(-1e-4),fade,vec4(v.x,1.-v.x,v.y,1.-v.y));
  c=mix(VOID,c,f.x*f.y*f.z*f.w);
  o=vec4(c,a);
}`;
// a file that fails is asked for twice more
const get=(u,n=2)=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status+' '+u);return r.blob()}).then(b=>createImageBitmap(b)).catch(e=>{if(!n)throw e;return new Promise(r=>setTimeout(r,900)).then(()=>get(u,n-1))});
window.Deep=class{
 constructor(canvas,steps){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL 2');
  const pr=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS(steps)]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr)||'graphics lost');gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u={};for(const n of ['photo','depth','size','focus','centre','melt','cam','fade','aspect','zoom','gone','dim','soft','lod','seed','rim'])u[n]=gl.getUniformLocation(pr,n);
  gl.uniform1i(u.photo,0);gl.uniform1i(u.depth,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(9/255,10/255,13/255,1);
  Object.assign(this,{gl,u,canvas,scene:{},count:0,scale:1,seed:7});
 }
 async load(name,photo,depth){
  const [a,b]=await Promise.all([get(photo),get(depth)]),{gl}=this;gl.activeTexture(gl.TEXTURE0);
  const tex=(img,mips)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const k of ['S','T'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_WRAP_'+k],gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mips)gl.generateMipmap(gl.TEXTURE_2D);return t};
  this.scene[name]={h:a.height,aspect:a.width/a.height,photo:tex(a,1),depth:tex(b),born:performance.now()};this.count++;a.close();b.close();
 }
 begin(sharp,still){
  const {gl,canvas:c}=this,k=this.scale=Math.min(devicePixelRatio||1,sharp),w=Math.round(c.clientWidth*k),h=Math.round(c.clientHeight*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);this.still=still;this.seed=still?7:Math.random()*50;
 }
 draw(name,x,y,w,h,q){
  const s=this.scene[name];if(!s||w<1||h<1)return;const {gl,u,scale:k,canvas:c}=this,up=this.still?1:Math.min(1,(performance.now()-s.born)/700);// a photo that arrives late comes up out of the dark
  gl.viewport(Math.round(x*k),Math.round(c.height-(y+h)*k),Math.round(w*k),Math.round(h*k));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.photo);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.depth);
  gl.uniform2f(u.size,w*k,h*k);for(const n of ['focus','centre','melt'])gl.uniform2fv(u[n],q[n]);gl.uniform3fv(u.cam,q.cam);gl.uniform4fv(u.fade,q.fade);
  gl.uniform1f(u.aspect,s.aspect);gl.uniform1f(u.lod,Math.max(0,Math.log2(s.h*q.zoom/(h*k))));gl.uniform1f(u.seed,this.seed);gl.uniform1f(u.dim,q.dim*up);for(const n of ['zoom','gone','soft','rim'])gl.uniform1f(u[n],q[n]);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
}}
