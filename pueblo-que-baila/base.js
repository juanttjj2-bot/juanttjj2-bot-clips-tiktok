// Base del mundo: texturas, materiales, constructor de piezas y efectos.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
export const onda={value:new THREE.Vector4(0,0,.22,0)}; // amplitud, fase, k, -
// Todo lo que está en el mundo brinca con la onda del piso (también las sombras)
const W=`float dO=length(wO.xz); wO.y+=uOnda.x*(1.+min(dO,70.)*.028)*(.5+.5*sin(dO*uOnda.z-uOnda.y));`;
THREE.ShaderChunk.common=THREE.ShaderChunk.common+'\n#ifdef ES_ONDA\nuniform vec4 uOnda;\n#endif\n';
THREE.ShaderChunk.project_vertex=`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;
#endif
#ifdef ES_ONDA
 vec4 wO=modelMatrix*mvPosition; ${W} mvPosition=viewMatrix*wO;
#else
 mvPosition=modelViewMatrix*mvPosition;
#endif
gl_Position=projectionMatrix*mvPosition;`;
THREE.ShaderChunk.worldpos_vertex=`#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0
 vec4 worldPosition=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 worldPosition=instanceMatrix*worldPosition;
 #endif
 worldPosition=modelMatrix*worldPosition;
 #ifdef ES_ONDA
 {vec4 wO=worldPosition; ${W} worldPosition=wO;}
 #endif
#endif`;
THREE.Material.prototype.onBeforeCompile=function(s){s.uniforms.uOnda=onda; s.vertexShader='#define ES_ONDA\n'+s.vertexShader;};

export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const R=rng(7);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,u)=>a+(b-a)*u, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const back=u=>{u=cl(u);const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function tex(c,rep=1,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
// --- tejido de punto
function knit(){const c=cv(128),g=c.getContext('2d');g.fillStyle='#b4b4b4';g.fillRect(0,0,128,128);g.lineCap='round';
 for(let y=-1;y<9;y++)for(let x=0;x<8;x++)for(const s of[-1,1]){const X=x*16+8,Y=y*16+4;const G=g.createLinearGradient(X,Y,X+s*8,Y);G.addColorStop(0,'#dedede');G.addColorStop(.5,'#ffffff');G.addColorStop(1,'#cfcfcf');g.strokeStyle=G;g.lineWidth=6.6;g.beginPath();g.moveTo(X+s*6,Y);g.lineTo(X+s*1.6,Y+12);g.stroke()}return c}
// --- ruido suave que se repite
function ruido(n,oct,a,b,seed=3){const r=rng(seed),c=cv(n),g=c.getContext('2d'),d=g.createImageData(n,n),L=[];
 for(let o=0;o<oct;o++){const k=4<<o;L.push([k,Array.from({length:k*k},r),1/(o*.6+1)])}
 let tot=L.reduce((s,l)=>s+l[2],0);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(const[k,m,w]of L){const fx=x/n*k,fy=y/n*k,ix=fx|0,iy=fy|0,ux=ss(0,1,fx-ix),uy=ss(0,1,fy-iy);const q=(i,j)=>m[((j+k)%k)*k+(i+k)%k];v+=w*mix(mix(q(ix,iy),q(ix+1,iy),ux),mix(q(ix,iy+1),q(ix+1,iy+1),ux),uy)}
  v=mix(a,b,cl((v/tot-.25)*2))*255;const i=(y*n+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 g.putImageData(d,0,0);return c}
// --- celdas: empedrado / agua / escamas
function celdas(n,N,fn,seed=5){const r=rng(seed),P=[];const k=Math.round(Math.sqrt(N));for(let i=0;i<k;i++)for(let j=0;j<k;j++)P.push([(i+.15+.7*r())/k*n,(j+.15+.7*r())/k*n,r()]);
 const c=cv(n),g=c.getContext('2d'),d=g.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9,id=0;for(const p of P){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const q=dx*dx+dy*dy;if(q<a){b=a;a=q;id=p[2]}else if(q<b)b=q}
  const e=(Math.sqrt(b)-Math.sqrt(a))/(n/k);const v=fn(e,id);const i=(y*n+x)*4;d.data[i]=v[0];d.data[i+1]=v[1];d.data[i+2]=v[2];d.data[i+3]=255}
 g.putImageData(d,0,0);return c}
const T={
 knit:tex(knit(),1),ruido:tex(ruido(256,5,.88,1),1),pasto:tex(ruido(256,6,.72,1.0,9),1),
 piedra:tex(celdas(512,64,(e,i)=>{const h=ss(.02,.3,e),b=mix(185,250,i)*mix(.5,1,h);return[b*1.0,b*.97,b*.9]}),1),
 piedraB:tex(celdas(512,64,(e)=>{const h=255*Math.sqrt(ss(0,.5,e));return[h,h,h]}),1,false),
 agua:tex(celdas(512,49,(e,i)=>{const l=1-ss(.02,.09,e);return[mix(22+i*18,190,l*.7),mix(125+i*25,235,l*.7),mix(225,255,l)]},11),1),
 escama:tex(celdas(256,25,(e,i)=>{const h=ss(.02,.22,e),b=mix(150,255,h)-i*30*h;return[b,b,b]},21),1)};
export const TEX=T;
const MC={};
export function mat(color,o={}){const k=color+JSON.stringify(o);if(MC[k])return MC[k];
 const m=new THREE.MeshStandardMaterial({color,roughness:o.r??.8,metalness:0});
 if(o.t){const rp=o.rep??1;const t=T[o.t].clone();t.repeat.set(rp,rp*(o.asp??1));t.needsUpdate=true;m.map=t;m.bumpMap=t;m.bumpScale=o.b??1.5}
 if(o.e){m.emissive=new THREE.Color(o.e);m.emissiveIntensity=o.ei??1}
 if(o.a!==undefined){m.transparent=true;m.opacity=o.a;m.depthWrite=false}
 if(o.ds)m.side=THREE.DoubleSide;if(o.vc)m.vertexColors=true;return MC[k]=m}
export const basic=(color,o={})=>{const k='B'+color+JSON.stringify(o);return MC[k]??=new THREE.MeshBasicMaterial({color,transparent:!!(o.a||o.add),opacity:o.a??1,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:!(o.a||o.add),side:THREE.DoubleSide,fog:false})};
const GC={};
export const G={
 rb:(w,h,d,r=.1)=>GC['r'+[w,h,d,r]]??=new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),
 b:(w,h,d)=>GC['b'+[w,h,d]]??=new THREE.BoxGeometry(w,h,d),
 s:(r,n=18)=>GC['s'+[r,n]]??=new THREE.SphereGeometry(r,n,Math.ceil(n*.7)),
 c:(a,b,h,n=18)=>GC['c'+[a,b,h,n]]??=new THREE.CylinderGeometry(a,b,h,n),
 t:(r,q,arc=6.2832)=>GC['t'+[r,q,arc]]??=new THREE.TorusGeometry(r,q,8,24,arc),
 ci:(r,n=24)=>GC['i'+[r,n]]??=new THREE.CircleGeometry(r,n)};
export function M(g,m,x=0,y=0,z=0,p=null,sh=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p&&p.add(o);return o}
export const Gr=(p=null,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
// Junta cientos de piezas en una sola malla con color por vértice
export class Obra{constructor(){this.g=[];this.m=new THREE.Matrix4();this.base=new THREE.Matrix4()}
 add(geo,color,x,y,z,rx=0,ry=0,rz=0,s=1,bajo=1){const g=(geo.index?geo.toNonIndexed():geo.clone());for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const S=Array.isArray(s)?s:[s,s,s];g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y;
  const c=new THREE.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){const k=mix(bajo,1,(g.attributes.position.getY(i)-y0)/(y1-y0||1));a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
  this.m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(...S));g.applyMatrix4(this.m);g.applyMatrix4(this.base);
  // uv de mundo para la textura de repello
  const P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<n;i++){const ax=Math.abs(Nn.getX(i)),ay=Math.abs(Nn.getY(i));U.setXY(i,(ax>.6?P.getZ(i):P.getX(i))*.22,(ay>.6?P.getZ(i):P.getY(i))*.22)}
  this.g.push(g);return this}
 fin(p,o={}){const m=M(mergeGeometries(this.g),mat('#ffffff',{vc:1,t:o.t??'ruido',b:o.b??1,ds:1,r:.85}),0,0,0,p);this.g=[];return m}}
// --- cielo
export function cielo(a='#0636d8',b='#2f86ff',c='#bfe6ff'){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)},c:{value:new THREE.Color(c)}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 a,b,c;void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.02,.22,h));k=mix(k,a,smoothstep(.15,.62,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});m.onBeforeCompile=()=>{};const s=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),m);s.frustumCulled=false;return s}
export function nube(p,x,y,z,s,seed=1){const r=rng(seed),o=new Obra();for(let i=0;i<9;i++)o.add(G.s(1,14),'#ffffff',(r()-.5)*5,(r()-.3)*1.3,(r()-.5)*1.6,0,0,0,.8+r()*1.1,.82);const g=o.fin(p,{b:.2});g.material=mat('#ffffff',{e:'#8fb8e8',ei:.28,r:1});g.position.set(x,y,z);g.scale.setScalar(s);g.castShadow=false;return g}
export function letrero(txt,w,h,bg='#fff3c4',fg='#c81e1e',borde='#7a3b12'){const c=cv(512,Math.round(512*h/w)),g=c.getContext('2d');g.fillStyle=borde;g.fillRect(0,0,c.width,c.height);g.fillStyle=bg;g.fillRect(14,14,c.width-28,c.height-28);const L=[].concat(txt);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const H=(c.height-40)/L.length;L.forEach((l,i)=>{let f=H*.82;g.font=`800 ${f}px "Open Sans"`;const q=g.measureText(l).width;if(q>c.width-60){f*=(c.width-60)/q;g.font=`800 ${f}px "Open Sans"`}g.fillText(l,c.width/2,20+H*(i+.54))});
 const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const o=M(G.b(w,h,.14),mat(borde));M(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8}),0,0,.08,o,false).receiveShadow=true;return o}
export function lienzo(w,h){const c=cv(w,h),t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return{c,g:c.getContext('2d'),t}}
// --- efectos reutilizables: se piden cada cuadro
export class FX{constructor(s){this.g=Gr(s);this.p=[];this.l=[];this.m={};this.n=0;this.k=0;this.e=[];this.en=0}
 ini(){this.n=this.k=this.en=0;for(const a of[this.p,this.l,this.e])for(const o of a)o.visible=false}
 bola(x,y,z,s,c='#fff8ec',o={}){let b=this.p[this.n];if(!b){b=M(G.s(1,14),null,0,0,0,this.g);this.p.push(b)}this.n++;b.visible=true;b.material=mat(c,{r:1,e:c,ei:.22,...o});b.position.set(x,y,z);const q=Array.isArray(s)?s:[s,s,s];b.scale.set(...q);b.rotation.set(0,0,0);b.castShadow=!o.ns}
 estela(x,y,z,h,w,c='#ffd23a'){let b=this.l[this.k];if(!b){b=new THREE.Mesh(new THREE.CylinderGeometry(1,.15,1,8,1,true).translate(0,-.5,0),null);this.g.add(b);this.l.push(b)}this.k++;b.visible=true;b.material=basic(c,{add:1,a:.75});b.position.set(x,y,z);b.scale.set(w,h,w)}
 nota(x,y,z,s,rz=0,c='#ffe14a'){let b=this.e[this.en];if(!b){b=Gr(this.g);const m=mat('#ffe14a',{e:'#ffb400',ei:.5});M(G.s(.22,12),m,-.3,0,0,b).scale.set(1.2,.9,.6);M(G.s(.22,12),m,.32,.1,0,b).scale.set(1.2,.9,.6);M(G.b(.08,1,.08),m,-.1,.5,0,b);M(G.b(.08,1,.08),m,.52,.6,0,b);M(G.b(.7,.18,.1),m,.21,1.05,0,b).rotation.z=.16;this.e.push(b)}this.en++;b.visible=true;b.position.set(x,y,z);b.scale.setScalar(s);b.rotation.z=rz}
 humo(x,z,ed,s=1,n=9,y=0,seed=1){if(ed<0||ed>1.3)return;const r=rng(seed*91+5);for(let i=0;i<n;i++){const a=i/n*6.283+r(),d=(1-Math.exp(-ed*4))*(1+r()*.9)*s,k=(.35+r()*.35)*s*Math.sin(Math.PI*Math.min(1,.25+ed/1.3*.75));if(k>.02)this.bola(x+Math.cos(a)*d,y+.2*s+ed*r()*1.3*s,z+Math.sin(a)*d,k)}}}
