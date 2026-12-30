import * as T from 'three';
const W=1080,H=1920,cv=document.getElementById('c'),g=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const back=x=>{x=cl(x);const c=2.2;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene(),cam=new T.PerspectiveCamera(55,W/H,.05,400);

/* ---------- cielo y agua ---------- */
const F3=new T.Group();S.add(F3);const NF=9;
const U={t:{value:0},mode:{value:new T.Vector3(0,1,0)},sun:{value:new T.Vector3()},
 fl:{value:Array.from({length:NF},()=>new T.Vector3(99,99,.6))},
 fw:{value:Array.from({length:4},()=>new T.Vector3(0,30,-60))},fc:{value:Array.from({length:4},()=>new T.Vector3())},
 rip:{value:new T.Vector3(0,0,-1)}};
const SKY=`uniform float t;uniform vec3 mode,sun;uniform vec3 fw[4];uniform vec3 fc[4];
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){float y=max(d.y,0.);
 vec3 dy=mix(vec3(.72,.92,1.),vec3(.10,.50,.92),pow(y,.55));
 vec3 st=mix(vec3(1.,.62,.30),vec3(.93,.33,.45),smoothstep(0.,.28,y));st=mix(st,vec3(.28,.20,.52),smoothstep(.2,.75,y));
 vec3 nt=mix(vec3(.16,.13,.36),vec3(.02,.03,.12),smoothstep(0.,.5,y));
 vec3 c=dy*mode.y+st*mode.z+nt*mode.x;
 float s=max(dot(d,sun),0.);c+=(1.-mode.x)*(vec3(1.,.85,.55)*pow(s,14.)*.35+vec3(1.,.95,.8)*smoothstep(.9985,.9992,s)*1.5);
 vec2 q=d.xz/(y+.18);float cd=smoothstep(.52,.85,fbm(q*1.3+t*.02));
 c=mix(c,mix(vec3(1.),vec3(1.,.72,.62),mode.z),cd*.8*(1.-mode.x)*smoothstep(.02,.2,y));
 vec2 sp=floor(d.xy*260.);c+=mode.x*step(.9975,h2(sp))*vec3(.8)*smoothstep(.05,.3,y);
 return c;}
vec3 fire(vec3 o,vec3 d,float w){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 k=normalize(fw[i]-o);c+=fc[i]*exp(-(1.-dot(k,d))*w);}return c;}`;
const dome=new T.Mesh(new T.SphereGeometry(300,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:SKY+`varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(sky(n)+fire(vec3(0),n,60.)*.35,1.);}`}));S.add(dome);
const PX=5,PZ=9;
const water=new T.Mesh(new T.PlaneGeometry(PX*2,PZ*2).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,
 vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:SKY+`varying vec3 w;uniform vec3 fl[${NF}];uniform vec3 rip;
 float hh(vec2 p){float a=0.,k=1.;mat2 m=mat2(.8,.6,-.6,.8);float s=.055;for(int i=0;i<5;i++){a+=s*sin(p.x*k*1.3+t*(1.1+.25*float(i))+1.7*sin(p.y*k*.7+t*.6));p=m*p+1.3;k*=1.75;s*=.52;}
  for(int i=0;i<${NF};i++){float r=length(w.xz*0.+p*0.);}
  return a;}
 float hg(vec2 p){float a=hh(p);for(int i=0;i<${NF};i++){float r=length(p-fl[i].xy);a+=.012*sin(r*13.-t*6.)*exp(-max(r-fl[i].z,0.)*2.2);}
  if(rip.z>=0.){float r=length(p-rip.xy);a+=.16*sin(r*7.-rip.z*13.)*exp(-abs(r-rip.z*2.4)*1.1)*exp(-rip.z*.9);}return a;}
 float ca(vec2 p){p*=1.15;float c=0.;vec2 i=p;for(int n=0;n<4;n++){float q=t*.7*(1.-(1.9/float(n+1)));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.012),p.y/(cos(i.y+q)/.012)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
 void main(){vec2 p=w.xz;float e=.02;float a=hg(p);vec3 n=normalize(vec3(a-hg(p+vec2(e,0)),e*1.25,a-hg(p+vec2(0,e))));
 vec3 v=normalize(w-cameraPosition);vec3 r=refract(v,n,.75);float D=1.7;
 float tf=D/max(-r.y,.05);float tx=(r.x>0.?${PX}.-p.x:-${PX}.-p.x)/(abs(r.x)<1e-4?1e-4:r.x);float tz=(r.z>0.?${PZ}.-p.y:-${PZ}.-p.y)/(abs(r.z)<1e-4?1e-4:r.z);
 float q=min(tf,min(tx,tz));vec3 h=w+r*q;vec2 uv=q==tf?h.xz:(q==tx?h.zy:h.xy);
 vec2 g=abs(fract(uv*2.2)-.5);float ln=smoothstep(.455,.49,max(g.x,g.y));float id=h2(floor(uv*2.2));
 vec3 tile=mix(vec3(.52,.90,.95),vec3(.32,.80,.92),id*.7);if(q!=tf&&h.y>-.35)tile=mix(vec3(.05,.35,.7),vec3(.1,.55,.8),id);tile=mix(tile,vec3(.92,1.,1.),ln*.55);
 float cc=clamp(ca(h.xz+h.y*.4),0.,2.5);float sh=1.;vec2 so=h.xz+sun.xz/max(sun.y,.3)*.9;
 for(int i=0;i<${NF};i++){float d=abs(length(so-fl[i].xy)-fl[i].z*.75);sh*=1.-.45*(1.-smoothstep(.12,.45,d));}
 vec3 lit=tile*(.72+.75*cc*sh)*mix(.65,1.,sh);
 vec3 ab=exp(-vec3(.42,.075,.045)*(q*.9));vec3 cd=lit*ab;
 vec3 day=cd,stt=cd*vec3(1.,.78,.72)+vec3(.05,.0,.03);
 float lamp=0.;for(int i=0;i<3;i++){float z=-6.+6.*float(i);lamp+=exp(-length(h-vec3(-5.,-.8,z))*.75)+exp(-length(h-vec3(5.,-.8,z))*.75);}
 vec3 nt=tile*vec3(.05,.42,.62)*(.25+1.7*lamp)*(.8+.6*cc);
 vec3 c=day*mode.y+stt*mode.z+nt*mode.x;
 vec3 rf=reflect(v,n);rf.y=abs(rf.y);float F=.03+.97*pow(1.-max(dot(-v,n),0.),5.);F=min(F,.75);
 c=mix(c,sky(rf),F);float sp=pow(max(dot(rf,sun),0.),420.);c+=(1.-mode.x)*sp*mix(vec3(1.,1.,.95),vec3(1.,.75,.4),mode.z)*1.8;
 c+=fire(w,rf,34.)*.85;
 gl_FragColor=vec4(c,1.);}`.replace(/for\(int i=0;i<\d+;i\+\+\)\{float r=length\(w.xz\*0\.\+p\*0\.\);\}\n/,'')}));S.add(water);

/* ---------- materiales ---------- */
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.55,...o});
const vin=c=>M(c,{roughness:.25,clearcoat:.8,clearcoatRoughness:.15});
const ctex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const add=(m,p=S,cs=true)=>{m.castShadow=cs;m.receiveShadow=true;p.add(m);return m};
const ms=(geo,mat,x=0,y=0,z=0,p=S)=>{const m=add(new T.Mesh(geo,mat),p);m.position.set(x,y,z);return m};
/* ---------- terraza ---------- */
{const sh=new T.Shape();sh.moveTo(-13,-17);sh.lineTo(13,-17);sh.lineTo(13,17);sh.lineTo(-13,17);
 const ho=new T.Path();ho.moveTo(-PX,-PZ);ho.lineTo(-PX,PZ);ho.lineTo(PX,PZ);ho.lineTo(PX,-PZ);sh.holes.push(ho);
 const tx=ctex(512,512,(c,w)=>{c.fillStyle='#e9dcc6';c.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=`hsl(36,${30+rnd(i*7+j)*12}%,${81+rnd(i*3+j*11)*8}%)`;c.fillRect(i*128+3,j*128+3,122,122)}for(let i=0;i<2500;i++){c.fillStyle=`rgba(130,100,60,${rnd(i)*.10})`;c.fillRect(rnd(i+.3)*w,rnd(i+.7)*w,3,2)}});tx.repeat.set(.25,.25);
 const d=ms(new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}).rotateX(Math.PI/2),M('#fff',{map:tx,roughness:.8}),0,.2,0);
 const cop=M('#ffffff',{roughness:.5});for(const s of[-1,1]){ms(new T.BoxGeometry(.4,.12,PZ*2+.8),cop,s*(PX+.2),.24,0);ms(new T.BoxGeometry(PX*2,.12,.4),cop,0,.24,s*(PZ+.2))}
 const gr=ms(new T.CircleGeometry(150,40).rotateX(-Math.PI/2),M('#4f9a3a',{roughness:1}),0,-.12,0);gr.castShadow=false;
 // el césped no debe tapar la piscina: el agua está en y=0
 for(let i=0;i<14;i++){const a=mix(-1.25,1.25,i/13);ms(new T.SphereGeometry(16+rnd(i)*14,20,12).scale(1.5,.42,1),M(['#3f8a4a','#4c9a55','#357a4c'][i%3],{roughness:1}),Math.sin(a)*110,-1,-Math.cos(a)*110)}
 for(let i=0;i<60;i++){const s=i%3;const b=ms(new T.IcosahedronGeometry(.75+rnd(i)*.5,2),M(['#2f8f45','#46a84d','#267a40'][i%3],{roughness:.95}),s==0?mix(-13,13,rnd(i+.2)):(s==1?-13.4:13.4),.5,s==0?-17.4:mix(-17,12,rnd(i+.5)));if(i%2)for(let k=0;k<7;k++){const f=ms(new T.SphereGeometry(.11,8,6),M(['#ff4f8b','#ffb21f','#ffffff'][i%3]),0,0,0,b);f.position.setFromSphericalCoords(.95,rnd(k+i)*1.3,rnd(k*3+i)*6.3)}}}
/* ---------- palmeras ---------- */
const palmas=[];
{const V=[],I=[];const n=15;for(let f=0;f<n;f++){const a=f/n*6.283+rnd(f)*.3,L=2.6+rnd(f+9)*.7,up=.35+rnd(f+4)*.75;const P=s=>{const r=L*s;return[Math.cos(a)*r,up*r-1.05*r*r/L*1.15,Math.sin(a)*r]};
  for(let k=1;k<26;k++){const s=k/26,p=P(s),p2=P(s+.045);const w=.75*Math.sin(Math.PI*Math.pow(s,.6))+.08;for(const q of[-1,1]){const b=V.length/3;const ex=-Math.sin(a)*q*w,ez=Math.cos(a)*q*w;V.push(...p,...p2,p[0]+ex+Math.cos(a)*.35*w,p[1]-w*.45,p[2]+ez+Math.sin(a)*.35*w);I.push(b,b+1,b+2)}}}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(V,3));fg.setIndex(I);fg.computeVertexNormals();
 const lm=M('#3fae46',{side:T.DoubleSide,roughness:.5}),tm=M('#a98258',{roughness:.95});
 [[-9.5,-13],[9.2,-13.5],[-11,-7],[11.2,-6],[-6,-15.5],[5.5,-15.8],[-11.5,0],[11.5,2],[0.5,-16.4],[-11,8],[11,9.5]].forEach(([x,z],i)=>{const G=new T.Group();G.position.set(x,.1,z);S.add(G);const h=5+rnd(i)*2.6,le=(rnd(i+3)-.5)*2;
  const cu=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(le*.2,h*.4,0),new T.Vector3(le,h,0)]);
  for(let k=0;k<16;k++){const p=cu.getPoint(k/16);ms(new T.CylinderGeometry(.21-.006*k,.15-.004*k,h/15,9),tm,p.x,p.y+h/32,p.z,G)}
  const c=ms(fg,lm,le,h,0,G);c.rotation.y=i*1.7;for(let k=0;k<4;k++)ms(new T.SphereGeometry(.17,10,8),M('#7a4d25'),le+Math.cos(k*1.6)*.22,h-.18,Math.sin(k*1.6)*.22,G);palmas.push(c)})}
/* ---------- sombrillas, tumbonas, luces ---------- */
const stripe=(a,b,n)=>ctex(512,64,(c,w,h)=>{for(let i=0;i<n;i++){c.fillStyle=i%2?a:b;c.fillRect(i*w/n,0,w/n+1,h)}});
[[-8,-9,'#ff4f6d'],[8,-8.5,'#ffb400'],[-8,-2.5,'#12b5c9'],[8,-1.5,'#ff4f6d'],[-8,4,'#ffb400'],[8,5,'#12b5c9']].forEach(([x,z,c],i)=>{
 ms(new T.CylinderGeometry(.05,.05,3,8),M('#fff'),x,1.6,z);ms(new T.ConeGeometry(1.75,.75,16,1,true),M('#fff',{map:stripe(c,'#fff',16),side:T.DoubleSide}),x,3.2,z);
 for(const s of[-1,1]){const L=new T.Group();L.position.set(x,.2,z+s*1.15);L.rotation.y=x<0?0:Math.PI;S.add(L);const cu=M(c),wd=M('#c08a52');ms(new T.BoxGeometry(1.5,.12,.8),wd,.35,.32,0,L);ms(new T.BoxGeometry(1.45,.12,.72),cu,.35,.43,0,L);const b=ms(new T.BoxGeometry(.95,.12,.72),cu,-.75,.75,0,L);b.rotation.z=-.75;for(const q of[-.2,.95])for(const r of[-.3,.3])ms(new T.BoxGeometry(.08,.3,.08),wd,q,.15,r,L)}});
const bulbs=[];{const bm=new T.MeshBasicMaterial({color:'#ffd98a'});for(const s of[-1,1])for(let k=0;k<3;k++)for(let i=0;i<=10;i++){const u=i/10;const m=new T.Mesh(new T.SphereGeometry(.075,8,6),bm);m.position.set(s*6.3,3.9-1.1*4*u*(1-u)*.7,-10+(k+u)*6);S.add(m);bulbs.push(m)}
 for(const s of[-1,1])for(let k=0;k<4;k++)ms(new T.CylinderGeometry(.05,.05,3.9,8),M('#8b6a48'),s*6.3,1.95,-10+k*6)}
/* ---------- flotadores y gente (muñecos) ---------- */
const floats=[],balls=[];
const tor=new T.TorusGeometry(.62,.25,20,48).rotateX(Math.PI/2);
function persona(G,piel,pelo,ropa,kind,i){const P=new T.Group();G.add(P);const sk=M(piel,{roughness:.6}),hr=M(pelo,{roughness:.7}),rp=M(ropa,{roughness:.7});
 ms(new T.CapsuleGeometry(.23,.34,8,18),rp,0,.3,0,P);ms(new T.CylinderGeometry(.09,.1,.14,12),sk,0,.68,0,P);const H=new T.Group();H.position.y=.93;P.add(H);
 ms(new T.SphereGeometry(.26,28,20),sk,0,0,0,H);for(const s of[-1,1])ms(new T.SphereGeometry(.055,10,8),sk,s*.26,0,0,H);
 const cap=ms(new T.SphereGeometry(.285,28,16,0,6.3,0,1.35),hr,0,.03,-.025,H);cap.rotation.x=-.42;
 if(kind=='f'){ms(new T.SphereGeometry(.13,16,12),hr,0,.3,-.12,H);const b=ms(new T.CapsuleGeometry(.17,.26,6,14),hr,0,-.12,-.17,H);b.scale.set(1.25,1,.6)}
 if(kind=='s'){ms(new T.CylinderGeometry(.46,.5,.03,28),M('#f0cf87',{roughness:.9}),0,.17,0,H).rotation.x=-.12;ms(new T.CylinderGeometry(.22,.27,.2,24),M('#f0cf87',{roughness:.9}),0,.27,-.01,H);ms(new T.CylinderGeometry(.272,.275,.06,24),M('#ff4f6d'),0,.21,0,H)}
 let ex=null;if(kind=='n'){ex={pu:[],lid:[],br:[]};for(const s of[-1,1]){const E=new T.Group();E.position.set(s*.098,.035,.2);H.add(E);ms(new T.SphereGeometry(.078,20,16),M('#ffffff',{roughness:.2}),0,0,0,E);const p=ms(new T.SphereGeometry(.036,14,12),M('#1a1210',{roughness:.1}),0,0,.056,E);ex.pu.push(p);
   const l=ms(new T.SphereGeometry(.084,20,12,0,6.3,0,1.57),M('#c98a62'),0,0,0,E);ex.lid.push(l);const bg=ms(new T.TorusGeometry(.07,.012,8,16,2.2),M('#8d5c63'),0,-.012,.035,E);bg.rotation.z=Math.PI+.47;(ex.bag??=[]).push(bg);
   const b=ms(new T.CapsuleGeometry(.014,.09,4,8),hr,s*.098,.15,.225,H);ex.br.push(b)}
  ex.tri=ms(new T.TorusGeometry(.055,.014,8,18,Math.PI),M('#ffffff'),0,-.145,.232,H);ex.tri.rotation.x=.42;ex.fel=ms(new T.TorusGeometry(.085,.02,8,18,Math.PI),M('#ffffff'),0,-.075,.228,H);ex.fel.rotation.set(-.3,0,Math.PI)}else{
 const gl=M('#15151c',{roughness:.08,clearcoat:1});for(const s of[-1,1]){const e=ms(new T.SphereGeometry(.088,16,12),gl,s*.1,.03,.225,H);e.scale.set(1.05,.85,.45)}ms(new T.BoxGeometry(.07,.02,.03),gl,0,.045,.255,H);
 const sm=ms(new T.TorusGeometry(.085,.017,8,18,Math.PI),M('#ffffff'),0,-.075,.232,H);sm.rotation.set(-.3,0,Math.PI);}
 const arms=[-1,1].map(s=>{const A=new T.Group();A.position.set(s*.23,.52,0);P.add(A);ms(new T.CapsuleGeometry(.062,.46,6,12),sk,0,.27,0,A);ms(new T.SphereGeometry(.085,12,10),sk,0,.57,0,A);return A});
 return{P,H,arms,i,ex}}
const gente=[['#e0a578','#2b1a12','#ff5d73','f'],['#8d5a3a','#17110e','#ffc22e','m'],['#f2c29b','#6b3b1c','#18b8c4','s'],['#c98a5e','#201512','#7b5cff','m'],['#a86b45','#120d0b','#ff8a1f','f'],['#f0bd94','#c98a35','#2ec27e','f']];
const cols=[['#ff4f8b','#ffffff'],['#ffd21f','#ffffff'],['#19c3d6','#ffffff'],['#ff7a1a','#ffe9c9'],['#8a5bff','#ffffff'],['#38cf74','#ffffff'],['#ff4f6d','#ffd21f'],['#ff9ecb','#ff4f8b']];
for(let i=0;i<8;i++){const G=new T.Group();F3.add(G);const st=stripe(...cols[i],12);const m=ms(tor,vin('#fff'),0,.12,0,G);m.material.map=st;
 if(i==6){for(let k=0;k<70;k++){}}
 if(i==7){const pk=vin('#ff7fb8');const cu=new T.CatmullRomCurve3([[0,.1,.6],[0,.6,.85],[0,1.05,.7],[0,1.3,.78],[0,1.25,1.0]].map(a=>new T.Vector3(...a)));ms(new T.TubeGeometry(cu,24,.11,12),pk,0,0,0,G);ms(new T.SphereGeometry(.17,16,12),pk,0,1.28,.95,G);ms(new T.ConeGeometry(.08,.26,12).rotateX(2.2),M('#222'),0,1.17,1.16,G);for(const s of[-1,1])ms(new T.SphereGeometry(.03,8,8),M('#111'),s*.14,1.33,1.02,G)}
 floats.push({G,p:i<6?persona(G,...gente[i],i):null})}
for(let i=0;i<3;i++){const tx=ctex(384,64,(c)=>['#ff4f6d','#fff','#ffd21f','#fff','#19a8e0','#fff'].forEach((k,j)=>{c.fillStyle=k;c.fillRect(j*64,0,65,64)}));const b=ms(new T.SphereGeometry(.38,32,24),vin('#fff'),0,0,0,F3);b.material.map=tx;balls.push(b)}
/* ---------- moneda ---------- */
const coin=new T.Group();S.add(coin);{const gold=new T.MeshPhysicalMaterial({color:'#ffbe2e',metalness:.15,roughness:.28,clearcoat:1,emissive:'#d07a00',emissiveIntensity:.42});
 ms(new T.CylinderGeometry(1.5,1.5,.26,72).rotateX(Math.PI/2),gold,0,0,0,coin);for(const s of[-1,1]){ms(new T.TorusGeometry(1.38,.11,14,72),gold,0,0,s*.13,coin);
 const tx=ctex(1024,1024,(c,w)=>{c.clearRect(0,0,w,w);c.textAlign='center';c.textBaseline='middle';c.font='760px Lilita';c.lineJoin='round';c.lineWidth=44;c.strokeStyle='#a85a00';c.strokeText('$1',w/2,w/2+30);c.fillStyle='#fff6cf';c.fillText('$1',w/2,w/2+30)});coin.userData['t'+s]=tx;
 const m=new T.Mesh(new T.CircleGeometry(1.25,48),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false}));m.position.z=s*.145;if(s<0)m.rotation.y=Math.PI;coin.add(m)}}
/* ---------- gotas 3D ---------- */
const ND=260,drops=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshPhysicalMaterial({color:'#d8f7ff',roughness:.05,clearcoat:1,transparent:true,opacity:.85,emissive:'#4fc7e8',emissiveIntensity:.8}),ND);drops.frustumCulled=false;S.add(drops);const O=new T.Object3D();
function splash(t0,t,x,z,v=1){const d=t-t0;for(let i=0;i<ND;i++){const a=rnd(i)*6.283,sp=(1+rnd(i+.4)*2.6)*v,vy=(3.5+rnd(i+.8)*6)*v,y=vy*d-4.9*d*d;const r=.5+sp*d;O.position.set(x+Math.cos(a)*r,y,z+Math.sin(a)*r);O.scale.setScalar(d>0&&y>-.05?(.025+rnd(i+.1)*.075):0);O.updateMatrix();drops.setMatrixAt(i,O.matrix)}drops.instanceMatrix.needsUpdate=true}
/* ---------- luces ---------- */
const hemi=new T.HemisphereLight('#cfeeff','#e0c59a',1.4),sunL=new T.DirectionalLight('#fff3da',3.4),pool=new T.PointLight('#38c8ff',0,30,1.2),fwL=new T.PointLight('#fff',0,0,0);
sunL.castShadow=true;sunL.shadow.mapSize.set(3072,3072);Object.assign(sunL.shadow.camera,{left:-17,right:17,top:20,bottom:-20,far:90});sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;
pool.position.set(0,1,0);fwL.position.set(0,25,-10);S.add(hemi,sunL,sunL.target,pool,fwL);
/* ---------- fuegos artificiales ---------- */
const FW=[[.05,-13,27,-60,'#ffcf4a'],[.75,12,33,-62,'#ff4f8b'],[1.4,-4,38,-66,'#59e0ff'],[2.0,15,25,-60,'#ffd98a'],[2.4,-15,34,-62,'#a97bff'],[3.0,2,30,-58,'#ff6a3d'],[3.6,-9,38,-64,'#5dffb0'],[4.0,11,36,-62,'#ffcf4a'],[4.5,-12,28,-60,'#ff4f8b'],[4.9,3,40,-64,'#ffffff'],[5.3,-3,29,-58,'#59e0ff'],[5.4,14,33,-60,'#ffcf4a']];
const NP=230,fg=new T.BufferGeometry(),fp=new Float32Array(FW.length*NP*4*3),fcA=new Float32Array(fp.length);fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fcA,3));
const fpts=new T.Points(fg,new T.PointsMaterial({size:.62,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,map:ctex(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.3,'rgba(255,255,255,.7)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64)})}));fpts.frustumCulled=false;S.add(fpts);
function fuegos(t){let n=0,li=0;const act=[];FW.forEach(([t0,x,y,z,c],j)=>{const d=t-t0,C=new T.Color(c);const on=d>0&&d<2.1;if(on)act.push([d,x,y,z,C]);for(let i=0;i<NP;i++){const u=rnd(i+j*31)*2-1,a=rnd(i*1.7+j)*6.283,s=Math.sqrt(1-u*u),v=11*(.75+.3*rnd(i+.5));for(let k=0;k<4;k++){const dd=Math.max(0,d-k*.045);const e=(1-Math.exp(-2.6*dd))/1.5;const f=on?Math.pow(1-d/2.1,1.4)*(1-k*.24)*(.6+.6*rnd(i+Math.floor(t*24))):0;fp[n]=x+s*Math.cos(a)*v*e;fp[n+1]=y+u*v*e-1.7*dd*dd;fp[n+2]=z+s*Math.sin(a)*v*e;fcA[n]=C.r*f*1.3+f*.12;fcA[n+1]=C.g*f*1.3+f*.12;fcA[n+2]=C.b*f*1.3+f*.12;n+=3}}});
 fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true;act.sort((a,b)=>a[0]-b[0]);const L=new T.Color(0,0,0);for(let i=0;i<4;i++){const a=act[i];if(a){const f=Math.exp(-a[0]*1.7);U.fw.value[i].set(a[1],a[2],a[3]);U.fc.value[i].set(a[4].r*f,a[4].g*f,a[4].b*f);L.r+=a[4].r*f;L.g+=a[4].g*f;L.b+=a[4].b*f;li+=f}else U.fc.value[i].set(0,0,0)}
 fwL.color.copy(L);fwL.intensity=li?1.6:0}

/* ---------- guion de cámara ---------- */
const SH=[ // t0,t1,modo, cam a->b, mira a->b, fov
 [0,2,'n',[0,.9,8.5],[0,.75,6.4],[0,5.4,-12],[0,5.8,-12],62],
 [2,4,'n',[-3.6,1.2,5],[-1.2,1.5,4],[1,5.6,-12],[0,5.6,-12],62],
 [4,6,'n',[0,3.2,8],[0,1.2,3.4],[0,3.4,-10],[0,4.6,-12],66],
 [6,8,'d',[0,12,12.5],[2.4,6.6,10.5],[0,0,-1],[0,.9,-2],56],
 [8,10,'d',[4,3.2,9.5],[-1.5,2.4,8.4],[0,1.3,-3],[0,1.4,-3],56],
 [10,12,'d',[-2.6,1.15,5.3],[-1.0,1.3,4.7],[-.2,1.1,0],[.1,1.05,0],50],
 [12,14,'d',[3.6,2.4,4.4],[2.0,1.5,4.9],[0,.9,0],[0,1.0,0],50],
 [14,16,'d',[-3.2,3.6,5.6],[-.6,2.8,6.2],[0,.55,0],[0,.55,0],50],
 [16,18,'d',[.01,9.4,.9],[.01,7.2,.6],[0,0,0],[0,0,0],52],
 [18,23,'d',[0,1.5,7.6],[0,1.9,6.2],[0,2.25,0],[0,2.35,0],56],
 [23,26,'s',[-2.6,1.5,8.6],[1.6,1.9,7.6],[0,2.0,-6],[0,2.3,-6],58],
 [26,30.1,'d',[.01,11.6,.5],[.01,9.8,.4],[0,0,0],[0,0,0],56]];
const v3=(a,b,k)=>new T.Vector3(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));
function mundo(t){let s=SH.find(s=>t>=s[0]&&t<s[1])||SH.at(-1);const k0=(t-s[0])/(s[1]-s[0]),k=mix(1-Math.pow(1-k0,2.4),k0,.35);
 const m=s[2],n=m=='n',st=m=='s',d=m=='d';U.t.value=t+3;U.mode.value.set(+n,+d,+st);
 const sd=st?new T.Vector3(.12,.17,-1):new T.Vector3(-.5,.85,-.42);sd.normalize();U.sun.value.copy(sd);
 const ld=st?new T.Vector3(.5,.55,-.9).normalize():n?new T.Vector3(.4,.8,.5).normalize():new T.Vector3(-.45,.85,.42).normalize();sunL.position.copy(ld).multiplyScalar(40);
 sunL.intensity=n?.35:st?2.6:3.3;sunL.color.set(n?'#7f95ff':st?'#ffae6b':'#fff2d8');hemi.intensity=n?.42:st?1.5:1.65;hemi.color.set(n?'#6a74d8':st?'#ffb7a0':'#d4f0ff');hemi.groundColor.set(n?'#1d2a55':st?'#b56a6a':'#e6cfa4');pool.intensity=n?22:0;R.toneMappingExposure=n?1.15:1.02;
 bulbs.forEach(b=>b.visible=n||st);
 cam.position.copy(v3(s[3],s[4],k));cam.fov=s[7];cam.up.set(0,1,0);const la=v3(s[5],s[6],k);
 if(t>=16&&t<18)cam.up.set(Math.sin((t-16)*.35),0,-Math.cos((t-16)*.35));if(t>=26)cam.up.set(Math.sin((t-26)*.06),0,-Math.cos((t-26)*.06));
 const bt=((t%.5)/.5),pu=t>=6&&t<26?Math.exp(-bt*7):0;cam.fov-=pu*.9;
 if(t>=18.5&&t<19.1){const q=(1-(t-18.5)/.6)*.09;cam.position.x+=Math.sin(t*90)*q;cam.position.y+=Math.cos(t*77)*q}
 cam.lookAt(la);cam.updateProjectionMatrix();
 dome.position.copy(cam.position);
 const night=n,end=t>=26,moneda=t>=18&&t<23;
 floats.forEach((f,i)=>{let x,z,ry;const a=i/6*6.283+t*.16;
  if(i<6){let r=1.95;if(t>=16&&t<18)r=mix(2.7,1.75,ss(16,17.4,t));if(end){r=1;x=[-2.5,2.5,-2.7,2.6,-1.1,1.2][i];z=[-4.7,-4.4,4.4,4.8,5.6,-5.7][i];ry=i}
   else if(moneda){x=[-2.3,2.3,-3.1,3.1,-1.5,1.6][i];z=[-.6,-.8,-3,-3.2,-4.3,-4.6][i];ry=Math.atan2(-x*.5,7)}
   else if(st){x=[-2.2,2.3,-.7,.9,-3,3.2][i];z=[1.4,.6,-1.4,-3.2,-3.4,-5][i];ry=[.5,-.4,.1,-.2,.5,-.5][i]}
   else{x=Math.cos(a)*r;z=Math.sin(a)*r;ry=t>=14&&t<18?Math.atan2(-x,-z)+(t<16?.0:0):Math.atan2(cam.position.x-x,cam.position.z-z)*.75}}
  else{x=(i==6?-3.4:3.5)+Math.sin(t*.4+i)*.3;z=(i==6?-3.6:-4.4)+Math.cos(t*.3+i)*.3;ry=t*.2+i;if(st){x=i==6?3.6:-.2;z=i==6?3.8:4.1;ry=i==7?1:0}if(end){x=i==6?3.9:-3.8;z=i==6?-1.2:1}}
  f.G.visible=!night;const y=.03*Math.sin(t*2.3+i*1.9);f.G.position.set(x,y,z);f.G.rotation.set(Math.sin(t*1.9+i)*.05,ry,Math.cos(t*1.7+i*2)*.05);
  U.fl.value[i].set(night?99:x,night?99:z,.72);
  if(f.p){const b=t*Math.PI*2+i;f.p.P.position.y=Math.abs(Math.sin(b*.5))*.07;f.p.H.rotation.set(0,Math.sin(b*.5)*.18,Math.sin(b*.5)*.16);f.p.P.rotation.z=Math.sin(b*.5)*.07;
   const up=[1,1,.0,1,.5,1][i];f.p.arms.forEach((A,j)=>{const q=j?-1:1;A.rotation.z=q*(.38+.3*Math.sin(b*(i%2?1:.5)+j*.6));A.rotation.x=.1;if(up<.3&&j){A.rotation.z=-2.35;A.rotation.x=.3}})}});
 balls.forEach((b,i)=>{const per=2,q=((t+i*.7)%per)/per;b.visible=!night;let x=[0,-2.8,3.3][i],z=[0,2.8,1.8][i];let y=.28+(i==0?0:.02*Math.sin(t*2+i));if(i==0){const qq=(t%1);y=.35+4*qq*(1-qq)*1.5;if(st||moneda||end){x=moneda?0:3.2;z=moneda?-7:-2;y=.28}}if(end&&i){x=i==1?-3.6:3.5;z=i==1?-2:2}if(moneda){x=[0,-3.8,3.8][i];z=[-7,-6,-6][i]}b.position.set(x,y,z);b.rotation.set(t*(i?.4:3),i,t*.8);U.fl.value[8].set(night||balls[0].position.y>.6?99:balls[0].position.x,balls[0].position.z,.3)});
 palmas.forEach((p,i)=>{p.rotation.z=Math.sin(t*1.2+i)*.05;p.rotation.x=Math.cos(t*.9+i)*.04});
 coin.visible=moneda&&t>18.5;if(coin.visible){const d=t-18.5;const y=2.2-Math.exp(-d*3.6)*Math.cos(d*8)*3.6;coin.position.set(0,y+Math.sin(t*2)*.06,0);coin.rotation.set(0,d<1.6?(1-Math.pow(1-d/1.6,3))*Math.PI*6:Math.sin((t-20.1)*1.7)*.42,0)}
 U.rip.value.set(0,0,-1);drops.visible=false;if(moneda&&t>18.5){U.rip.value.set(0,0,t-18.5);drops.visible=true;splash(18.5,t,0,0,1)}if(t>=6&&t<8.2){drops.visible=true;splash(6,t,0,4,1.1);U.rip.value.set(0,3,t-6)}
 fuegos(n?t:-9);fpts.visible=n;R.render(S,cam)}

/* ---------- video real con 3D encima ---------- */
const REAL=[[8,10,'a'],[12,13,'b'],[13,14,'c'],[16,18,'d']];
const POS={a:[[0,.6,1.0,-.2],[2,-1.0,-.95,.35],[3,1.45,-1.35,-.3],['b1',.15,-.35,0]],d:[[5,1.05,.5,-.3],[1,-.72,-1.1,.3],[4,1.55,-1.3,-.2],['b1',.3,-.5,0]]};
const occ=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.MeshBasicMaterial({colorWrite:false}));occ.renderOrder=-5;occ.visible=false;S.add(occ);
const shm=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#003a66',opacity:.34}));shm.receiveShadow=true;shm.position.y=.004;shm.visible=false;S.add(shm);
const hr=document.createElement('canvas');hr.width=W;hr.height=H;const hx=hr.getContext('2d');
let mov=null;const im={};async function carga(n){return im[n]??=await new Promise((k,e)=>{const i=new Image();i.onload=()=>k(i);i.onerror=e;i.src=`salida/real/${n}.jpg`})}
async function real(t,c){mov??=await(await fetch('salida/real/mov.json')).json();const n=c[2],i=Math.min(mov[n].length-1,Math.round((t-c[0])*30)),k=`${n}_${String(i).padStart(3,'0')}`;const img=await carga(k);
 const u=(t-c[0])/(c[1]-c[0]),z=1.02+.07*u;const A=()=>{g.translate(W/2,H*.5);g.scale(z,z);g.translate(-W/2,-H*.5)};
 g.save();A();g.drawImage(img,0,0,W,H);delete im[k];
 if(POS[n]){const vis=S.children.map(o=>o.visible);S.children.forEach(o=>{if(!o.isLight&&o!==F3)o.visible=false});F3.visible=true;occ.visible=shm.visible=true;pool.intensity=0;
  sunL.intensity=2.7;hemi.intensity=1.8;hemi.color.set('#e6f4ff');hemi.groundColor.set('#7fd8ee');sunL.position.set(-14,38,-9);R.toneMappingExposure=1;
  floats.forEach(f=>f.G.visible=false);balls.forEach(b=>b.visible=false);
  POS[n].forEach(([q,x,zz,ry],j)=>{const o=q=='b1'?balls[1]:floats[q].G;o.visible=true;const dx=Math.sin(t*.9+j*2)*.05;o.position.set(x+dx,(q=='b1'?.24:.0)+.03*Math.sin(t*2.4+j*1.7),zz);if(q!='b1')o.rotation.y=ry+Math.sin(t*.8+j)*.12});
  cam.fov=50;cam.up.set(0,1,0);cam.position.set(0,4.5,5.2);cam.lookAt(0,.1,-.35);cam.updateProjectionMatrix();
  const m=mov[n][i],ms_=Math.hypot(m[0],m[3]);cam.setViewOffset(W,H,-m[2]/ms_,-m[5]/ms_,W/ms_,H/ms_);R.setClearColor(0,0);F3.scale.y=-1;occ.visible=shm.visible=false;R.render(S,cam);hx.clearRect(0,0,W,H);hx.drawImage(R.domElement,0,0);
  
  g.globalAlpha=.30;g.filter='blur(3px)';g.drawImage(hr,0,0);g.filter='none';g.globalAlpha=1;
  F3.scale.y=1;occ.visible=shm.visible=true;R.render(S,cam);g.drawImage(R.domElement,0,0);cam.clearViewOffset();
  S.children.forEach((o,j)=>o.visible=vis[j]);occ.visible=shm.visible=false}
 g.restore();
 // sol y destellos
 g.save();g.globalCompositeOperation='screen';const lx=W*(.98-.18*u),q=g.createRadialGradient(lx,-60,0,lx,-60,1150);q.addColorStop(0,'rgba(255,225,150,.75)');q.addColorStop(.35,'rgba(255,190,90,.24)');q.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
 for(let j=0;j<5;j++){const d=.3+j*.22;g.fillStyle=`rgba(${j%2?'120,230,255':'255,215,140'},.10)`;g.beginPath();g.arc(mix(lx,W*.2,d),mix(-60,1500,d),40+rnd(j)*80,0,7);g.fill()}
 if(POS[n])for(let j=0;j<16;j++){const ph=(t*1.3+rnd(j)*3)%1.5;if(ph>.5)continue;const a=Math.sin(ph/.5*Math.PI),x=mix(150,1020,rnd(j+.3)),y=mix(640,1300,rnd(j+.6)),r=(14+30*rnd(j+.9))*a;g.fillStyle=`rgba(255,255,255,${.85*a})`;g.beginPath();for(let e=0;e<8;e++){const R0=e%2?r*.14:r,an=e*Math.PI/4;g.lineTo(x+Math.cos(an)*R0,y+Math.sin(an)*R0)}g.fill()}
 g.restore()}

/* ---------- cuarto: noche de ruido y amanecer ---------- */
const RM=new T.Group();RM.visible=false;S.add(RM);const wallM=M('#7fa6c9',{roughness:.95});let des,horaTx,lampM,cort=[];
{const sh=new T.Shape();sh.moveTo(-3.4,0);sh.lineTo(3.4,0);sh.lineTo(3.4,5.4);sh.lineTo(-3.4,5.4);const ho=new T.Path();ho.moveTo(-.95,1.95);ho.lineTo(-.95,3.75);ho.lineTo(.95,3.75);ho.lineTo(.95,1.95);sh.holes.push(ho);
 ms(new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false}),wallM,0,0,-2.4,RM);for(const s of[-1,1])ms(new T.BoxGeometry(.2,5.4,7),wallM,s*3.4,2.7,1,RM);ms(new T.BoxGeometry(7,.2,8),M('#9a6a45'),0,-.1,1,RM);
 const wf=M('#ffffff');for(const s of[-1,1])ms(new T.BoxGeometry(.1,1.95,.12),wf,s*.97,2.85,-2.17,RM);for(const y of[1.93,3.77])ms(new T.BoxGeometry(2.05,.1,.16),wf,0,y,-2.16,RM);ms(new T.BoxGeometry(.05,1.8,.06),wf,0,2.85,-2.22,RM);ms(new T.BoxGeometry(1.9,.05,.06),wf,0,2.85,-2.22,RM);
 for(const s of[-1,1])for(let k=0;k<5;k++)cort.push(ms(new T.CapsuleGeometry(.085,2.1,4,10),M('#ffcf6b'),s*(1.02+k*.13),2.85,-2.06,RM));ms(new T.CylinderGeometry(.035,.035,3.6,10).rotateZ(Math.PI/2),M('#5b3a22'),0,4.02,-2.04,RM);
 for(let i=0;i<9;i++){const h=1.2+rnd(i)*1.7,b=ms(new T.BoxGeometry(1.5,h,1),M('#2a3358'),-6+i*1.55,h/2+.9,-9,RM);for(let k=0;k<3;k++){const w=new T.Mesh(new T.PlaneGeometry(.2,.26),new T.MeshBasicMaterial({color:rnd(i*3+k)>.3?'#ffd37a':'#39436e'}));w.position.set(-.45+k*.45,h/2-.4,.51);b.add(w)}}
 ms(new T.BoxGeometry(2.7,1.7,.16),M('#8a5630'),0,.85,-1.95,RM);ms(new T.BoxGeometry(2.6,.45,3.6),M('#8a5630'),0,.25,-.1,RM);ms(new T.BoxGeometry(2.5,.35,3.5),M('#f4f4f8'),0,.6,-.1,RM);
 for(const s of[-1,1]){const p=ms(new T.SphereGeometry(.5,24,16),M('#ffffff'),s*.62,1.12,-1.62,RM);p.scale.set(1.12,.75,.38);p.rotation.x=-.2}
 const qt=ctex(256,256,(c)=>{c.fillStyle='#2f86c9';c.fillRect(0,0,256,256);c.fillStyle='#4aa7e6';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(i*64,j*64,64,64);c.fillStyle='#ffe14a';for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(i*64+32,j*64+32,7,0,7);c.fill()}});
 const geo=new T.PlaneGeometry(2.8,2.7,40,40).rotateX(-Math.PI/2);{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=.02*Math.sin(x*9+z*4)+.015*Math.sin(z*13);y+=.30*Math.exp(-Math.pow((Math.abs(x)-.2)/.26,2))*ss(-1.35,-.9,z)*(1-ss(.5,1.2,z));if(Math.abs(x)>1.25)y-=(Math.abs(x)-1.25)*3;p.setY(i,y)}geo.computeVertexNormals()}
 ms(geo,M('#fff',{map:qt,side:T.DoubleSide,roughness:.9}),0,.84,.32,RM);
 des=persona(RM,'#e0a578','#2b1a12','#ff8a5c','n',0);des.P.position.set(0,.98,-1.12);des.P.scale.setScalar(1.12);
 ms(new T.BoxGeometry(.8,.95,.7),M('#a06a3e'),1.95,.47,-1.7,RM);const ck=ms(new T.BoxGeometry(.66,.34,.24),M('#22252f'),1.86,1.13,-1.5,RM);ck.position.set(.92,1.87,-1.93);ck.rotation.y=-.12;
 horaTx=ctex(512,256,()=>{});const f=new T.Mesh(new T.PlaneGeometry(.58,.27),new T.MeshBasicMaterial({map:horaTx,toneMapped:false}));f.position.z=.125;ck.add(f);
 ms(new T.CylinderGeometry(.03,.1,.5,10),M('#fff'),-1.95,1.2,-1.75,RM);ms(new T.BoxGeometry(.8,.95,.7),M('#a06a3e'),-1.95,.47,-1.7,RM);ms(new T.CylinderGeometry(.18,.3,.36,20,1,true),M('#fff1c9',{side:T.DoubleSide}),-1.95,1.58,-1.75,RM)}
const winL=new T.PointLight('#fff',0,14,1.1);winL.position.set(0,3.1,-1.7);S.add(winL);let horaAnt='';
const PUM=[[.1,-1,'#ff5fa8'],[.5,1,'#59c8ff'],[1,-.6,'#ffc24a'],[1.5,.8,'#a97bff'],[2.05,-1,'#59c8ff'],[2.5,.9,'#ff5fa8'],[3,-1.05,'#ffc24a'],[3.5,.7,'#59e0a0']];
function cuarto(t){S.children.forEach(o=>{if(!o.isLight)o.visible=false});RM.visible=dome.visible=true;const am=ss(4,4.7,t),no=1-am;
 U.mode.value.set(no,am,0);U.t.value=t;let f=0;const col=new T.Color(0,0,0);PUM.forEach(([a,x,c],i)=>{const d=t-a;if(d>0&&d<.8){const e=Math.exp(-d*6);f+=e;col.add(new T.Color(c).multiplyScalar(e))}});for(let i=0;i<4;i++)U.fc.value[i].set(0,0,0);const act=PUM.findLast(p=>t>=p[0]);if(act){U.fw.value[0].set(act[1]*9,12,-40);const e=no*Math.exp(-(t-act[0])*5)*1.6,c=new T.Color(act[2]);U.fc.value[0].set(c.r*e,c.g*e,c.b*e)}
 winL.color.copy(col);winL.intensity=9*no;fwL.intensity=0;pool.intensity=0;
 hemi.intensity=mix(.7,1.7,am);hemi.color.set('#7f8cf0').lerp(new T.Color('#fff3df'),am);hemi.groundColor.set('#2a2f66').lerp(new T.Color('#d9b48a'),am);sunL.intensity=mix(1.9,2.6,am);sunL.color.set('#b9c0ff').lerp(new T.Color('#ffe2ae'),am);sunL.position.set(-9,mix(9,15,am),24);R.toneMappingExposure=mix(1.15,1,am);
 const h=t<4?(t<2?'2:15':'3:47'):'8:00';if(h!=horaAnt){horaAnt=h;const c=horaTx.image.getContext('2d');c.fillStyle='#0b0d12';c.fillRect(0,0,512,256);c.font='190px Lilita';c.textAlign='center';c.textBaseline='middle';c.fillStyle=t<4?'#ff4a4a':'#54f08a';c.fillText(h,256,136);horaTx.needsUpdate=true}
 const sh=no*Math.min(1,f),e=des.ex,jx=Math.sin(t*70)*.025*sh;des.P.position.set(jx,.98+sh*.05+am*.06*Math.abs(Math.sin(t*Math.PI*2)),-1.12);des.P.rotation.z=0;des.H.rotation.set(mix(.06,-.04,am),mix(Math.sin(t*2.6)*.22,Math.sin(t*3)*.12,am),mix(Math.sin(t*3.1)*.05,Math.sin(t*Math.PI*2)*.09,am));
 const st=back((t-4.35)/.5);des.arms.forEach((A,j)=>{const q=j?-1:1;A.rotation.z=q*mix(.13+.04*sh,.62+.12*Math.sin(t*Math.PI*4),t<4.35?0:st);A.rotation.x=mix(-.02,.1,am)});
 const px=Math.sin(t*2.6)>0?1:-1;e.pu.forEach(p=>p.position.set(mix(px*.022,0,am),mix(-.004,.004,am),.056));const bl=(t%1.7)>1.6||(t>4&&t<4.18);e.lid.forEach(l=>l.rotation.x=bl?1.5:mix(.12+.35*Math.max(0,Math.sin(t*1.9))*(1-sh),-.35,am));e.bag.forEach(b=>b.visible=t<4.18);
 e.br.forEach((b,j)=>{b.rotation.z=(j?-1:1)*mix(1.12,1.4,am)*-1;b.position.y=mix(.15,.185,am)});e.tri.visible=t<4.18;e.fel.visible=!e.tri.visible;
 const K=t<2?[[.1,2.75,5.1],[0,2.5,4.0],[0,2.35,-1.5],[0,2.3,-1.5],58]:t<4?[[.55,2.05,1.9],[.3,2.0,1.35],[.28,2.12,-1.4],[.2,2.12,-1.4],56]:[[0,2.15,2.2],[0,2.6,3.9],[0,2.2,-1.4],[0,2.5,-1.5],56],k=t<2?t/2:t<4?(t-2)/2:1-Math.pow(1-(t-4)/2,2);
 cam.position.copy(v3(K[0],K[1],k));cam.position.x+=jx*1.4;cam.position.y+=Math.cos(t*83)*.02*sh;cam.fov=K[4];cam.up.set(0,1,0);cam.lookAt(v3(K[2],K[3],k));cam.updateProjectionMatrix();dome.position.copy(cam.position);R.render(S,cam)}
function ruido(t){PUM.forEach(([a,x,c],i)=>{const d=t-a;if(d<0||d>.5||t>4)return;const X=540+x*330,Yy=[830,900,1390,1440,1420,1380,1450,1400][i],k=back(d/.14),al=1-ss(.3,.5,d);g.save();g.translate(X,Yy);g.rotate(x*.16);g.scale(k,k);g.globalAlpha=al;
  g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();for(let j=0;j<22;j++){const R0=(j%2?105:165+rnd(j+i)*35),an=j/22*6.283;g.lineTo(Math.cos(an)*R0*1.25,Math.sin(an)*R0*.8)}g.closePath();g.fill();g.stroke();g.font='96px Lilita';g.textAlign='center';g.textBaseline='middle';g.lineWidth=16;g.lineJoin='round';g.strokeStyle='#1a1147';const w=['¡PUM!','¡BUM!','¡PUM!','¡TRAS!'][i%4];g.strokeText(w,0,4);g.fillStyle='#fff';g.fillText(w,0,4);g.restore()})}

/* ---------- textos ---------- */
function word(txt,x,y,size,t,o={}){const{font='Lilita',c='#fff',c2=null,st='#0b3a6b',sw=.13,out=1e9,rot=0,dir=0,max=960}=o;if(t<0)return;const k=back(t/.32),q=ss(out,out+.2,t),a=cl(t/.1)*(1-q);if(a<=0)return;
 g.save();g.translate(x+(dir?dir*(1-k)*700:0),y-q*60);g.rotate(rot+(1-k)*.12*(dir||1));const s=dir?1:mix(.3,1,k);g.scale(s,s);g.globalAlpha=a;g.font=`${font=='Poppins'?'800 ':''}${size}px ${font}`;const w=g.measureText(txt).width;if(w>max)g.scale(max/w,max/w);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.shadowColor='rgba(0,20,50,.5)';g.shadowBlur=size*.18;g.shadowOffsetY=size*.07;g.lineWidth=size*sw;g.strokeStyle=st;g.strokeText(txt,0,0);g.shadowColor='transparent';
 if(c2){const gr=g.createLinearGradient(0,-size*.45,0,size*.45);gr.addColorStop(0,c);gr.addColorStop(1,c2);g.fillStyle=gr}else g.fillStyle=c;g.fillText(txt,0,0);
 const sh=(t-.35)/.7;if(o.shine&&sh>0&&sh<1){g.globalCompositeOperation='source-atop'}g.restore()}
function pill(txt,x,y,size,t,bg,fgc,out=1e9){if(t<0)return;const k=back(t/.35),a=1-ss(out,out+.2,t);if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=a;g.font=`800 ${size}px Poppins`;const w=g.measureText(txt).width+size*1.5,h=size*1.75;g.shadowColor='rgba(0,20,50,.4)';g.shadowBlur=26;g.shadowOffsetY=8;g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';g.fillStyle=fgc;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,size*.06);g.restore()}
const Y='#ffe14a',Y2='#ff9d1f',C='#c9fbff',C2='#37cdf0';
function textos(t){
 word('¿El 31 habrá',540,325,128,t-.15,{font:'Pacifico',st:'#1a1147',out:1.72});word('BULULÚ?',540,500,250,t-.6,{c:Y,c2:Y2,st:'#1a1147',out:1.27});
 word('¿NO TE VAN A',540,330,160,t-2.05,{st:'#1a1147',dir:-1,out:1.85});word('DEJAR DORMIR?',540,500,190,t-2.45,{c:Y,c2:Y2,st:'#1a1147',dir:1,out:1.45});
 word('Este 1 de enero…',540,350,122,t-4.75,{font:'Pacifico',st:'#0a4f86',out:2.65});word('¡TE REFRESCAS!',540,520,180,t-6.35,{c:C,c2:C2,st:'#0a4f86',out:1.05});
 word('¡Vámonos pa’ la',540,350,120,t-7.62,{font:'Pacifico',st:'#0a4f86',out:2.08});word('PISCINA!',540,530,262,t-8.2,{c:Y,c2:Y2,st:'#0a4f86',out:1.5});
 word('BUEN',540,330,190,t-10.05,{st:'#c2185b',dir:-1,out:1.75});word('AMBIENTE',540,510,225,t-10.5,{c:Y,c2:Y2,st:'#c2185b',dir:1,out:1.3});
 word('Un día sabroso para',540,1330,112,t-12.05,{font:'Pacifico',st:'#7a1f4b',out:1.75});word('COMPARTIR',540,1500,205,t-12.85,{c:Y,c2:Y2,st:'#7a1f4b',out:.95});
 word('BUENA',540,275,165,t-14.05,{st:'#0a4f86',dir:1,out:3.7});word('COMPAÑÍA',540,435,205,t-14.5,{c:C,c2:C2,st:'#0a4f86',dir:-1,out:3.25});
 word('¿Y cuánto cuesta?',540,360,112,t-18.02,{font:'Pacifico',st:'#0a4f86',out:.6});
 word('¡SOLO',540,330,170,t-19.0,{st:'#0a4f86',out:3.75});word('1 DÓLAR!',540,510,240,t-19.5,{c:Y,c2:Y2,st:'#0a4f86',out:3.25});pill('POR PERSONA',540,1520,72,t-21.85,'#ff3d6e','#fff',.95);
 word('Relájate y',540,360,126,t-22.98,{font:'Pacifico',st:'#6b1b4e',out:2.65});word('PÁSALA BIEN',540,530,180,t-23.75,{c:'#fff3b0',c2:'#ffb03a',st:'#6b1b4e',out:2});
 if(t>=26){const e=t-26;const a=ss(0,.4,e);const q=g.createRadialGradient(540,930,100,540,930,900);q.addColorStop(0,`rgba(0,60,110,${.5*a})`);q.addColorStop(1,'rgba(0,60,110,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  word('Te esperamos este',540,560,98,e-.15,{font:'Pacifico',st:'#0a4f86'});const p=1+.035*Math.exp(-((t%.5)/.5)*6);g.save();g.translate(540,760);g.scale(p,p);word('1 DE ENERO',0,0,225,e-.5,{c:Y,c2:Y2,st:'#0a4f86'});g.restore();
  word('EN LA PISCINA',540,945,140,e-.95,{st:'#0a4f86'});pill('ENTRADA: $1 POR PERSONA',540,1120,58,e-1.4,'#ff3d6e','#fff');pill('¡TRAE A TU GENTE!',540,1255,46,e-2.5,'#ffffff','#0a4f86')}}
/* ---------- transición de ola ---------- */
function ola(t,tc,d=.42){const k=(t-tc)/d;if(k<-1||k>1)return;const y=k<0?mix(H+260,-260,ss(-1,0,k)):-260,yb=k<0?H+300:mix(H+300,-300,ss(0,1,k));
 for(let l=0;l<3;l++){const of=l*70*(k<0?1:-1);g.beginPath();g.moveTo(0,yb+(k>0?of:0));for(let x=0;x<=W;x+=20)g.lineTo(x,(y+(k<0?of:0))+55*Math.sin(x*.009+t*9+l)+22*Math.sin(x*.027-t*13));for(let x=W;x>=0;x-=20)g.lineTo(x,yb+(k>0?of:0)+55*Math.sin(x*.01+t*8+l)+20*Math.sin(x*.03+t*11));g.closePath();const q=g.createLinearGradient(0,0,0,H);[['#ffffff','#e6fbff'],['#8fe9fb','#4dd0ee'],['#25b7e3','#0a7fc4']][l].forEach((c,i)=>q.addColorStop(i,c));g.fillStyle=q;g.fill()}
 for(let i=0;i<70;i++){const yy=(k<0?y:yb)-60-rnd(i)*330*(1-Math.abs(k))+rnd(i+3)*60;g.fillStyle=i%3?'rgba(255,255,255,.95)':'rgba(120,225,250,.95)';g.beginPath();g.ellipse(rnd(i+.5)*W,yy,5+rnd(i+7)*17,(5+rnd(i+7)*17)*1.25,0,0,7);g.fill()}}
const b1=document.createElement('canvas');b1.width=135;b1.height=240;const bx=b1.getContext('2d');
const FIJ=S.children.filter(o=>!o.isLight&&![RM,occ,shm,fpts,drops,coin].includes(o));
window.dibuja=async t=>{const rc=REAL.find(c=>t>=c[0]&&t<c[1]);R.setClearColor(0,1);RM.visible=false;winL.intensity=0;[water,dome,...FIJ].forEach(o=>o.visible=true);if(t<6)cuarto(t);else mundo(t);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter=t<6?'none':'saturate(1.12) contrast(1.04)';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 if(rc)await real(t,rc);
 bx.globalCompositeOperation='source-over';if(!rc){bx.filter=`brightness(.72) contrast(2) blur(4px)`;bx.drawImage(R.domElement,0,0,135,240);g.globalCompositeOperation='screen';g.globalAlpha=.26;g.imageSmoothingQuality='high';g.drawImage(b1,0,0,W,H)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const v=g.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(0,10,40,0)');v.addColorStop(1,'rgba(0,10,40,.38)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(t<2){} for(const c of[2,8,12,13,16])if(t>=c&&t<c+.2){g.fillStyle=`rgba(255,255,255,${.45*(1-(t-c)/.2)})`;g.fillRect(0,0,W,H)}
 if(t<4)ruido(t);textos(t);for(const c of[6,10,14,18,23,26])ola(t,c,c==6?.5:.38);
 if(t<.25){g.fillStyle=`rgba(0,0,0,${1-t/.25})`;g.fillRect(0,0,W,H)}if(t>29.8){g.fillStyle=`rgba(0,0,0,${cl((t-29.8)/.2)})`;g.fillRect(0,0,W,H)}
 return cv.toDataURL('image/jpeg',.94)};
await Promise.all(['100px Lilita','100px Pacifico','800 100px Poppins'].map(f=>document.fonts.load(f,'¡Ñ$1a')));
// la moneda se dibuja antes de cargar la fuente: se repinta aquí
for(const s of[-1,1]){const tx=coin.userData['t'+s],c=tx.image.getContext('2d');c.clearRect(0,0,1024,1024);c.lineWidth=44;c.strokeStyle='#a85a00';c.strokeText('$1',512,542);c.fillText('$1',512,542);tx.needsUpdate=true}
window.listo=true;
