// Muñeco clásico de bloques: cuerpo rígido, cara plana dibujada, ropa impresa y pelo en 3D.
import {THREE,G,M,Gr,mat,rng,lienzo,cl} from './base.js';
const pl=(c,r=.42)=>mat(c,{r});
const osc=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString(THREE.SRGBColorSpace);
// --- caras dibujadas
const px=(g,f,w=9)=>{g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#17131c';f(g)};
function ojo(g,x,y,o,s){const{iris='#4a2c14',par=0,mira=[0,0]}=o;
 if(par>=.95){px(g,g=>{g.beginPath();g.arc(x,y-14,30,.35,Math.PI-.35);g.stroke()},10);return}
 const w=40,h=57*(o.grande??1);g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle='#fff';g.fill();g.clip();
 const X=x+mira[0]*13,Y=y+5+mira[1]*14,e=o.susto?.5:1;g.fillStyle=iris;g.beginPath();g.ellipse(X,Y,30*e,43*e,0,0,7);g.fill();g.fillStyle='#120c14';g.beginPath();g.ellipse(X,Y,18*e,28*e,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(X+9*e,Y-15*e,8*e,11*e,0,0,7);g.fill();g.beginPath();g.arc(X-9*e,Y+15*e,4.5*e,0,7);g.fill();
 if(par>0){g.fillStyle=o.piel;g.fillRect(x-60,y-h-4,120,(2*h+4)*par)}g.restore();
 px(g,g=>{if(par>0){const Y=y-h-4+(2*h+4)*par;g.beginPath();g.moveTo(x-w,Y);g.lineTo(x+w,Y);g.stroke()}else{g.beginPath();g.ellipse(x,y,w,h,0,Math.PI*1.08,Math.PI*1.92);g.stroke()}},9);
 if(o.pest)px(g,g=>{for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+s*(26+i*4),y-h*.55+i*13);g.lineTo(x+s*(46+i*4),y-h*.8+i*15);g.stroke()}},7)}
function dibuja(g,o){g.clearRect(0,0,512,512);const{boca='sonrisa',ab=.6,ceja=0,alza=0}=o;
 if(o.rubor!==0)for(const s of[-1,1]){const q=g.createRadialGradient(256+s*128,312,4,256+s*128,312,40);q.addColorStop(0,'rgba(255,90,100,.5)');q.addColorStop(1,'rgba(255,90,100,0)');g.fillStyle=q;g.fillRect(256+s*128-44,268,88,88)}
 for(const s of[-1,1])ojo(g,256+s*78,246,o,s);
 for(const s of[-1,1]){g.save();g.translate(256+s*80,246-82-alza*18);g.rotate(s*ceja);g.fillStyle=o.pelo??'#2b1a12';g.beginPath();g.roundRect(-36,-8,72,16,8);g.fill();g.restore()}
 g.save();g.translate(256,362);
 if(boca==='sonrisa')px(g,g=>{g.beginPath();g.arc(0,-34,50,.5,Math.PI-.5);g.stroke()},10);
 else if(boca==='lado')px(g,g=>{g.beginPath();g.moveTo(-34,6);g.quadraticCurveTo(14,16,40,-12);g.stroke()},10);
 else if(boca==='triste')px(g,g=>{g.beginPath();g.arc(0,44,46,Math.PI+.55,-.55);g.stroke()},10);
 else if(boca==='plana')px(g,g=>{g.beginPath();g.moveTo(-32,0);g.lineTo(32,0);g.stroke()},10);
 else{const h=22+ab*46,w=40+ab*14;const B=new Path2D();B.moveTo(-w,-14);B.quadraticCurveTo(0,-26,w,-14);B.bezierCurveTo(w+2,h*1.25,-w-2,h*1.25,-w,-14);B.closePath();g.fillStyle='#4a0d1a';g.fill(B);g.save();g.clip(B);g.fillStyle='#fff';g.fillRect(-w,-30,2*w,24);g.fillStyle='#ff6b7e';g.beginPath();g.ellipse(0,h*.9,w*.62,h*.42,0,0,7);g.fill();g.restore();px(g,()=>g.stroke(B),8)}
 g.restore();
 if(o.bigote){g.save();g.translate(256,8);g.fillStyle=o.bigote;for(const s of[-1,1]){g.beginPath();g.moveTo(0,300);g.bezierCurveTo(s*30,286,s*80,300,s*98,332);g.bezierCurveTo(s*60,334,s*20,336,0,318);g.fill()}g.restore()}
 if(o.arrugas)px(g,g=>{g.globalAlpha=.35;for(const s of[-1,1]){g.beginPath();g.arc(256+s*150,250,16,s>0?2.4:-.7,s>0?3.9:.7);g.stroke()}g.globalAlpha=1},5)}
// --- ropa impresa: cada pieza recibe (g, w, h, lado) y pinta su tela
function tela(w,h,base,fn,lado){const l=lienzo(w,h),g=l.g;g.fillStyle=base;g.fillRect(0,0,w,h);fn&&fn(g,w,h,lado);
 const s=g.createLinearGradient(0,0,w,0);s.addColorStop(0,'rgba(0,0,0,.16)');s.addColorStop(.14,'rgba(0,0,0,0)');s.addColorStop(.86,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=s;g.fillRect(0,0,w,h);
 const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(255,255,255,.10)');v.addColorStop(.5,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=v;g.fillRect(0,0,w,h);return new THREE.MeshStandardMaterial({map:l.t,roughness:.62})}
const caja=(w,h,d,base,fn,p,x,y,z,r=.07)=>{const m=[['px',d,h],['nx',d,h],['py',w,d],['ny',w,d],['pz',w,h],['nz',w,h]].map(([l,a,b])=>tela(Math.round(a*300),Math.round(b*300),base,l==='py'||l==='ny'?null:fn,l));return M(G.rb(w,h,d,r),m,x,y,z,p)};
const pliegues=(g,w,h,n=5,k=.13,seed=2)=>{const r=rng(seed);g.lineCap='round';for(let i=0;i<n;i++){const y=h*(.15+.75*r()),a=r()<.5?0:w*.55;g.strokeStyle=`rgba(0,0,0,${k})`;g.lineWidth=5+r()*5;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a+w*.22,y+18*r(),a+w*.42,y-12+24*r());g.stroke();g.strokeStyle=`rgba(255,255,255,${k*.8})`;g.lineWidth=3;g.beginPath();g.moveTo(a,y+8);g.quadraticCurveTo(a+w*.22,y+8+18*r(),a+w*.42,y-4+24*r());g.stroke()}};
const costura=(g,pts,c='rgba(0,0,0,.35)',w=4,dash=[])=>{g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])};
export const ROPA={
 sudadera:(c,dib)=>({base:c,t(g,w,h,l){pliegues(g,w,h,6);g.fillStyle=osc(c,.8);g.fillRect(0,h-34,w,34);for(let x=6;x<w;x+=12)costura(g,[[x,h-32],[x,h]],'rgba(0,0,0,.14)',3);
   if(l==='pz'){g.fillStyle=osc(c,.72);g.beginPath();g.ellipse(w/2,0,82,38,0,0,7);g.fill();for(const s of[-1,1]){costura(g,[[w/2+s*26,26],[w/2+s*30,120]],'#fff',8);g.fillStyle='#ddd';g.fillRect(w/2+s*30-6,116,12,18)}g.fillStyle=osc(c,.9);g.beginPath();g.moveTo(w*.24,h*.9);g.lineTo(w*.3,h*.62);g.lineTo(w*.7,h*.62);g.lineTo(w*.76,h*.9);g.closePath();g.fill();costura(g,[[w*.24,h*.9],[w*.3,h*.62],[w*.7,h*.62],[w*.76,h*.9]],'rgba(0,0,0,.28)',4);dib&&dib(g,w,h)}},
  m(g,w,h){pliegues(g,w,h,5,.14,5)},puno:osc(c,.8)}),
 rayas:(c,d)=>({base:c,t(g,w,h){for(let y=20;y<h;y+=68){g.fillStyle=d;g.fillRect(0,y,w,32)}pliegues(g,w,h,5)},m(g,w,h){for(let y=20;y<h;y+=68){g.fillStyle=d;g.fillRect(0,y,w,32)}},puno:osc(c,.85)}),
 tejido:(c,d)=>({base:c,t(g,w,h,l){g.globalAlpha=.16;for(let y=0;y<h;y+=18)for(let x=0;x<w;x+=18){g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+9,y+10);g.lineTo(x+18,y);g.stroke()}g.globalAlpha=1;if(l==='pz'){g.fillStyle='#fff6ea';g.beginPath();g.moveTo(w*.34,0);g.lineTo(w*.5,h*.42);g.lineTo(w*.66,0);g.fill();costura(g,[[w/2,h*.42],[w/2,h]],'rgba(0,0,0,.35)',5);for(let i=0;i<4;i++){g.fillStyle='#ffd34d';g.beginPath();g.arc(w/2+14,h*(.5+i*.13),9,0,7);g.fill()}for(const s of[-1,1])for(let k=0;k<5;k++){g.fillStyle=d;g.beginPath();g.arc(w/2+s*w*.3+Math.cos(k*1.257)*15,h*.62+Math.sin(k*1.257)*15,11,0,7);g.fill()}for(const s of[-1,1]){g.fillStyle='#ffe27a';g.beginPath();g.arc(w/2+s*w*.3,h*.62,9,0,7);g.fill()}}},m(g,w,h){g.globalAlpha=.16;for(let y=0;y<h;y+=18)for(let x=0;x<w;x+=18){g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+9,y+10);g.lineTo(x+18,y);g.stroke()}g.globalAlpha=1},puno:osc(c,.8)}),
 traje:(c,corb,banda)=>({base:c,t(g,w,h,l){pliegues(g,w,h,4,.2);if(l==='pz'){g.fillStyle='#f6f6f6';g.beginPath();g.moveTo(w*.33,0);g.lineTo(w*.5,h*.6);g.lineTo(w*.67,0);g.fill();g.fillStyle=corb;g.beginPath();g.moveTo(w*.46,0);g.lineTo(w*.54,0);g.lineTo(w*.535,h*.36);g.lineTo(w*.5,h*.46);g.lineTo(w*.465,h*.36);g.fill();g.fillStyle=osc(c,1.7);for(const s of[-1,1]){g.beginPath();g.moveTo(w/2+s*w*.17,0);g.lineTo(w/2+s*w*.3,h*.2);g.lineTo(w/2+s*w*.2,h*.26);g.lineTo(w/2,h*.62);g.closePath();g.fill()}costura(g,[[w/2,h*.6],[w/2,h]],'rgba(0,0,0,.6)',5);for(const y of[.72,.86]){g.fillStyle='#ffd34d';g.beginPath();g.arc(w/2+20,h*y,10,0,7);g.fill()}}
   if(banda&&l==='pz'){g.save();g.translate(w/2,h/2);g.rotate(.72);['#1f8f4d','#ffffff','#d6212e'].forEach((q,i)=>{g.fillStyle=q;g.fillRect(-w,-36+i*24,2*w,24)});g.restore()}},m(g,w,h){pliegues(g,w,h,4,.2)},puno:'#f6f6f6'})};
const PANT={mezclilla:c=>({base:c,f(g,w,h,l){const r=rng(4);for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${.03+.05*r()})`;g.fillRect(r()*w,r()*h,2,7)}pliegues(g,w,h,4,.16);const q=g.createRadialGradient(w/2,h*.5,5,w/2,h*.5,w*.5);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);if(l==='pz'){costura(g,[[8,34],[w*.55,56],[w-6,20]],'#e8b25a',4,[10,7])}costura(g,[[w-12,0],[w-12,h]],'#e8b25a',3,[10,7])}}),liso:c=>({base:c,f(g,w,h){pliegues(g,w,h,5,.16)}})};
// --- cabeza redondeada de juguete
const perfil=(R,H,r)=>{const P=[[0,-H/2]];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;P.push([R-r+Math.cos(a)*r,-H/2+r+Math.sin(a)*r])}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;P.push([R-r+Math.cos(a)*r,H/2-r+Math.sin(a)*r])}P.push([0,H/2]);return new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),48)};
const CAB=perfil(.5,.94,.2),CARA=new THREE.CylinderGeometry(.506,.506,.84,32,1,true,-.86,1.72);
// mechones: cuchillas curvas que salen de la coronilla
const mecha=(()=>{const g=new THREE.ConeGeometry(.2,1,10,8);g.translate(0,.5,0);const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setX(i,P.getX(i)*(1+.9*Math.sin(Math.PI*Math.min(1,y*1.1))));P.setZ(i,P.getZ(i)*.55+.34*y*y)}g.computeVertexNormals();return g})();
function pelo(p,o){const m=mat(o.pelo,{r:.5}),m2=mat(osc(o.pelo,1.35),{r:.5}),r=rng(o.seed??1);const e=o.peinado??'alborotado';if(e==='calvo')return;
 const cap=M(new THREE.SphereGeometry(.56,28,16,0,6.2832,0,1.45),m,0,.12,-.03,p);cap.scale.set(1,.86,1.02);M(G.rb(.98,.6,.4,.18),m,0,.02,-.32,p);
 const pon=(a,y,l,w,rx,q=m,R=.44)=>{const g=Gr(p,Math.sin(a)*R,y,Math.cos(a)*R-.02);g.rotation.y=a;const c=M(mecha,q,0,0,0,g);c.rotation.x=rx;c.scale.set(w,l,w)};
 if(e==='alborotado'){for(let i=0;i<9;i++){const a=(i-4)*.3;pon(a,.52,.31+.09*r(),.82,2.45-.15*r(),i%3?m:m2)}for(let i=0;i<14;i++){const a=i/14*6.28;pon(a,.5,.5+.16*r(),1,1.25+.35*r(),i%4?m:m2,.3)}for(let i=0;i<9;i++){const a=r()*6.28;pon(a,.56,.42+.2*r(),.95,.55+.4*r(),i%3?m:m2,.12)}for(let i=0;i<9;i++)pon(Math.PI+(i-4)*.33,.28,.6,1,2.55,m,.46)}
 if(e==='largo'){for(let i=0;i<7;i++)pon((i-3)*.36,.52,.4,.95,2.55,i%3?m:m2);M(G.rb(1.1,1.5,.34,.15),m,0,-.45,-.4,p);for(const s of[-1,1]){const t=M(G.rb(.2,1.25,.34,.09),m,s*.53,-.3,.08,p);t.rotation.z=s*.05;for(let i=0;i<3;i++)pon(Math.PI+s*(.3+i*.35),-.9,.4,1,2.9,i%2?m:m2,.44)}}
 if(e==='chongo'){for(let i=0;i<9;i++){const a=(i-4)*.33;const b=M(G.s(.16,14),i%2?m:m2,Math.sin(a)*.47,.4,Math.cos(a)*.45,p);b.scale.y=.85}M(G.s(.3,20),m,0,.78,-.1,p);M(G.t(.2,.05),pl(o.liga??'#ff5d8f'),0,.58,-.08,p).rotation.x=1.57}
 if(e==='corto'){for(let i=0;i<8;i++)pon((i-3.5)*.33,.5,.3,.9,2.35,i%3?m:m2)}}
export class Bloque{constructor(p,o){this.o=o;const g=this.g=Gr(p),sk=pl(o.piel,.5),R=o.ropa,Q=(PANT[o.tela??'mezclilla'])(o.pant??'#2d4f8f');
 const b=this.b=Gr(g);const t=this.tor=Gr(b,0,1.2,0);
 caja(1.2,1.2,.6,R.base,R.t,t,0,.6,0);
 this.br=[-1,1].map(s=>{const a=Gr(t,s*.905,1.08,0);caja(.58,.92,.58,R.base,R.m,a,0,-.36,0);M(G.rb(.6,.13,.6,.04),pl(R.puno,.6),0,-.8,0,a);M(G.rb(.5,.3,.5,.13),sk,0,-.97,0,a);a.mano=Gr(a,0,-1.1,0);return a});
 this.pi=[-1,1].map(s=>{const l=Gr(b,s*.302,1.2,0);if(o.falda&&0);caja(.575,.98,.575,Q.base,Q.f,l,0,-.49,0);const z=pl(o.zap??'#ffffff',.4);M(G.rb(.59,.22,.72,.08),z,0,-1.05,.06,l);M(G.rb(.61,.08,.75,.03),pl('#f4f4f4'),0,-1.16,.06,l);return l});
 if(o.falda){for(let i=0;i<4;i++){const k=i/3;const q=caja(1.26+k*.26,.2,.68+k*.26,i===3?osc(o.falda,1.3):o.falda,(g,w,h)=>{for(let x=10;x<w;x+=46){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,0,9,h);g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x+12,0,7,h)}},t,0,-.03-i*.17,0,.05)}}
 const h=this.hd=Gr(t,0,1.2,0);const H=this.h2=Gr(h,0,.47,0);M(CAB,sk,0,0,0,H);
 this.lz=lienzo(512,512);const c=M(CARA,new THREE.MeshStandardMaterial({map:this.lz.t,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}),0,-.01,0,H,false);c.receiveShadow=true;
 const top=Gr(H);if(o.peinado!=='calvo')pelo(top,o);this.top=top;
 if(o.lentes){const k=pl(o.lentes,.25);for(const s of[-1,1]){const q=M(G.t(.15,.026),k,s*.18,.05,.5,H);q.rotation.y=s*.3}M(G.rb(.1,.04,.04,.01),k,0,.07,.53,H)}
 if(o.copa){const k=pl('#17171d',.35);M(G.c(.78,.78,.06,36),k,0,.42,0,H);M(G.c(.53,.48,.72,36),k,0,.78,0,H);M(G.c(.505,.495,.14,36),pl('#d6212e'),0,.53,0,H)}
 if(o.gorra){const k=pl(o.gorra,.5);const q=M(new THREE.SphereGeometry(.565,28,14,0,6.2832,0,1.5),k,0,.16,0,H);q.scale.y=.85;const v=M(G.c(.44,.44,.05,28),k,0,.2,.4,H);v.scale.set(1,1,.95)}
 if(o.mochila){const k=pl(o.mochila,.55);M(G.rb(.92,1,.36,.12),k,0,.62,-.47,t);M(G.rb(.66,.4,.16,.07),k,0,.42,-.68,t);for(const s of[-1,1])M(G.rb(.14,1,.04,.015),k,s*.4,.66,.31,t)}
 if(o.chal){const k=pl(o.chal,.7);const q=M(G.t(.47,.16),k,0,1.14,0,t);q.rotation.x=1.57;q.scale.set(1.25,.8,1)}
 this.cara({})}
 cara(f){const k=JSON.stringify(f);if(k===this.k)return this;this.k=k;dibuja(this.lz.g,{piel:this.o.piel,pelo:this.o.ceja??this.o.pelo,iris:this.o.iris,pest:this.o.pest,bigote:this.o.bigote,arrugas:this.o.arrugas,...f});this.lz.t.needsUpdate=true;return this}
 pon(x,y,z,ry=0){this.g.position.set(x,y,z);this.g.rotation.set(0,ry,0);return this}
 brazos(ax,az,bx,bz){this.br[0].rotation.set(ax,0,-az);this.br[1].rotation.set(bx,0,bz);return this}
 piernas(a,b){this.pi[0].rotation.x=a;this.pi[1].rotation.x=b;return this}}
export const tortuguita=(g,w,h)=>{const x=w/2,y=h*.42;g.fillStyle='#57b947';for(const[a,b]of[[-34,-24],[34,-24],[-34,26],[34,26],[0,-46]]){g.beginPath();g.arc(x+a,y+b,a?14:19,0,7);g.fill()}g.fillStyle='#2c8a34';g.beginPath();g.arc(x,y,40,0,7);g.fill();g.strokeStyle='#1e6a27';g.lineWidth=5;g.beginPath();for(let i=0;i<=6;i++){const a=i*1.047;g[i?'lineTo':'moveTo'](x+Math.cos(a)*20,y+Math.sin(a)*20)}g.stroke()};
export class Perro{constructor(p,c='#c98a4b',c2='#fff1dc'){const g=this.g=Gr(p),k=pl(c,.5),q=pl(c2,.5);M(G.rb(.6,.55,1.05,.08),k,0,.68,0,g);for(const s of[-1,1])for(const z of[-.36,.36]){M(G.rb(.2,.42,.2,.05),k,s*.18,.25,z,g);M(G.rb(.22,.12,.24,.04),q,s*.18,.06,z+.02,g)}const h=this.hd=Gr(g,0,1.15,.6);M(G.rb(.7,.62,.6,.1),k,0,0,0,h);M(G.rb(.36,.28,.26,.07),q,0,-.12,.38,h);M(G.rb(.16,.11,.08,.03),pl('#17131c',.2),0,-.02,.52,h);M(G.rb(.16,.2,.04,.02),pl('#ff6b7e'),0,-.3,.44,h);for(const s of[-1,1]){const o=M(G.rb(.2,.46,.16,.06),pl(osc(c,.7)),s*.4,.02,0,h);o.rotation.z=s*.14;const e=M(G.s(.075,14),pl('#17131c',.15),s*.18,.1,.29,h);e.scale.z=.4;M(G.s(.024,8),mat('#ffffff',{e:'#ffffff'}),s*.18+.025,.13,.325,h,false)}const t=this.cola=Gr(g,0,.85,-.5);const u=M(G.rb(.16,.5,.16,.05),k,0,.2,-.06,t);u.rotation.x=-.5}}
