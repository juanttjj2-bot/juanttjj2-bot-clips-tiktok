// Muñecos de bloques con ropa tejida. Origen en los pies; miran hacia +z.
import {THREE,G,M,Gr,mat,R,rng,cl,mix,ss} from './base.js';
const K=(c,rep=1.6)=>mat(c,{t:'knit',rep,b:2.2,r:.95});
export class Persona{constructor(p,o){this.o=o;const g=this.g=Gr(p);this.b=Gr(g);const sk=mat(o.piel??'#f0b583',{r:.65});this.sk=sk;
 const H=this.cad=Gr(this.b,0,.95,0),falda=o.falda;
 this.pi=[-1,1].map(s=>{const l=Gr(this.b,s*.27,.98,0);M(G.rb(.5,.86,.52,.07),o.short?sk:K(o.pant??'#26407e'),0,-.42,0,l);if(o.short)M(G.rb(.54,.42,.56,.07),K(o.pant),0,-.18,0,l);M(G.rb(.54,.24,.74,.1),mat(o.zap??'#ffffff',{r:.5}),0,-.85,.08,l);M(G.b(.55,.07,.75),mat('#ffffff'),0,-.945,.08,l);return l});
 if(falda){const f=M(new THREE.CylinderGeometry(.56,.78,.8,4,1).rotateY(Math.PI/4),K(falda),0,-.3,0,H);f.scale.z=.74}
 const Tt=this.tor=Gr(H);M(G.rb(1.08,1.08,.6,.1),K(o.ropa),0,.5,0,Tt);
 if(o.rayas)for(let i=0;i<3;i++)M(G.rb(1.1,.15,.62,.05),K(o.rayas),0,.2+i*.32,0,Tt);
 if(o.panza)M(G.rb(.72,.78,.06,.03),K(o.panza),0,.46,.3,Tt);
 if(o.tortuga){const m=mat('#2f9e44');M(G.s(.2,14),mat('#1f7a33'),0,.5,.33,Tt).scale.z=.35;M(G.s(.09,10),m,0,.74,.34,Tt).scale.z=.4;for(const[a,b]of[[-.19,.62],[.19,.62],[-.19,.38],[.19,.38]])M(G.s(.065,8),m,a,b,.33,Tt).scale.z=.4}
 if(o.banda){const b=M(G.b(.2,1.35,.04),mat('#d6212e'),0,.5,.32,Tt);b.rotation.z=-.7;const q=M(G.b(.2,1.35,.04),mat('#d6212e'),0,.5,-.32,Tt);q.rotation.z=.7;M(G.c(.12,.12,.06),mat('#ffcf33',{r:.3}),.38,.14,.36,Tt).rotation.x=1.57}
 if(o.bata){for(const s of[-1,1])M(G.rb(.4,1.5,.7,.06),K('#f7f7f7'),s*.36,.28,0,Tt);M(G.rb(1.12,1.5,.16,.06),K('#f7f7f7'),0,.28,-.28,Tt)}
 if(o.mandil)M(G.rb(.82,1.35,.08,.03),mat('#fffaf0',{t:'knit',rep:1.4}),0,.2,.31,Tt);
 if(o.gorroC){M(G.t(.36,.16),K(o.ropa),0,1.02,-.08,Tt).rotation.x=1.45;for(const s of[-1,1])M(G.c(.03,.03,.36),mat('#ffffff'),s*.15,.86,.33,Tt)}
 if(o.chal){const c=M(G.t(.42,.2),K(o.chal),0,.9,0,Tt);c.rotation.x=1.57;c.scale.set(1.25,.85,1.3);M(G.s(.1,10),mat('#ffd34d',{r:.3}),0,.82,.52,Tt)}
 if(o.mochila)M(G.rb(.8,.8,.34,.12),K(o.mochila),0,.52,-.42,Tt);
 this.br=[-1,1].map(s=>{const a=Gr(Tt,s*.56,.92,0);const f=Gr(a,s*.22,0,0);M(G.rb(.42,.78,.48,.09),o.tirantes?sk:K(o.manga??o.ropa),0,-.28,0,f);if(!o.tirantes)M(G.rb(.45,.12,.51,.05),K(o.puno??o.ropa),0,-.62,0,f);M(G.rb(.38,.32,.44,.12),sk,0,-.78,0,f);a.mano=Gr(f,0,-.95,.05);return a});
 const h=this.hd=Gr(Tt,0,1.06,0);M(G.c(.2,.22,.14),sk,0,.02,0,h);const hh=this.h2=Gr(h,0,.5,0);M(G.rb(.92,.86,.84,.3),sk,0,0,0,hh);
 // cara
 const F=this.F=Gr(hh,0,0,.425);const neg=mat('#1b1420',{r:.25});
 this.oj=[-1,1].map(s=>{const e=Gr(F,s*.2,.05,0);const w=M(G.s(.125,16),mat('#ffffff',{r:.3}),0,0,-.02,e,false);w.scale.set(1,1.28,.32);const p=Gr(e,0,0,.02);const i=M(G.s(.083,14),mat(o.iris??'#4a2c14',{r:.2}),0,0,0,p,false);i.scale.set(1,1.2,.3);const n=M(G.s(.05,12),neg,0,0,.016,p,false);n.scale.z=.35;const b=M(G.s(.026,8),mat('#ffffff',{e:'#ffffff'}),.03,.045,.032,p,false);b.scale.z=.4;
  const l=M(new THREE.SphereGeometry(.138,16,10,0,6.2832,0,1.5708),sk,0,0,-.02,e,false);l.scale.set(1.02,1.3,.66);const c=M(G.rb(.25,.065,.07,.03),mat(o.pelo??'#2b1a12'),0,.25,.02,e,false);if(o.pest)for(let k=0;k<3;k++){const q=M(G.b(.02,.08,.02),neg,s*(.06+k*.035),.15-k*.02,.03,e,false);q.rotation.z=-s*(.4+k*.3)}return{e,p,l,c}});
 for(const s of[-1,1]){const c=M(G.ci(.075),mat('#ff7d7d',{a:.55}),s*.31,-.13,-.005,F,false);c.rotation.y=s*.35}
 const bo=this.bo=Gr(F,0,-.2,.0);this.B={};
 const so=this.B.sonrisa=Gr(bo);M(G.t(.11,.02,2.5),neg,0,.05,0,so,false).rotation.z=Math.PI+.32;
 const tr=this.B.triste=Gr(bo);M(G.t(.1,.02,2.5),neg,0,-.1,0,tr,false).rotation.z=.32;
 const fl=this.B.plana=Gr(bo);M(G.rb(.2,.035,.03,.01),neg,0,-.02,0,fl,false);
 const ab=this.B.abierta=Gr(bo);const x=M(G.s(.15,16),mat('#5b1020',{r:.5}),0,0,0,ab,false);x.scale.z=.18;const le=M(G.s(.085,12),mat('#ff6f86'),0,-.06,.018,ab,false);le.scale.set(1.1,.7,.2);M(G.rb(.17,.045,.03,.012),mat('#ffffff'),0,.085,.018,ab,false);
 if(o.bigote){for(const s of[-1,1]){const b=M(G.s(.14,12),mat(o.pelo??'#2b1a12',{t:'ruido',rep:2}),s*.11,-.09,.03,F);b.scale.set(1.15,.5,.45);b.rotation.z=-s*.3}}
 if(o.lentes){for(const s of[-1,1])M(G.t(.16,.022),mat('#d99a1c',{r:.3}),s*.2,.05,.07,F,false);M(G.b(.09,.025,.025),mat('#d99a1c'),0,.07,.08,F,false)}
 if(o.sol){for(const s of[-1,1])M(G.rb(.32,.22,.06,.05),mat('#111218',{r:.12}),s*.19,.06,.08,F,false);M(G.b(.9,.05,.04),mat('#111218'),0,.14,.05,F,false)}
 // pelo
 const pm=mat(o.pelo??'#2b1a12',{t:'ruido',rep:2,b:3,r:.75}),r=rng(o.seed??3),pe=this.pe=Gr(hh);
 const mech=(x,y,z,s,rx,rz,l=1.9)=>{const c=M(G.s(.17,8),pm,x,y,z,pe);c.scale.set(s,s*l,s*.75);c.rotation.set(rx,0,rz)};
 const som=o.gorra||o.paja||o.copa||o.chef;if(o.estilo!=='calvo'){M(G.rb(1.0,.42,.92,.2),pm,0,.34,-.05,pe);M(G.rb(1.0,.7,.34,.15),pm,0,.1,-.33,pe);
  if(som){for(let i=0;i<8;i++)mech(-.42+i*.12,.24,.38,.8,.2,(i-4)*.08,1.1)}
  if(o.estilo==='chongo'){if(!som)M(G.s(.3,14),pm,0,.72,-.12,pe);for(let i=0;i<7&&!som;i++)mech(-.4+i*.133,.34,.36,.75,.5,(i-3)*.3,1.1)}
  else if(o.estilo==='largo'){M(G.rb(1.04,1.25,.36,.16),pm,0,-.2,-.34,pe);for(let i=0;i<8&&!som;i++)mech(-.44+i*.125,.33,.37,.9,.3,(i-4)*.16,1.35)}
  else{for(let i=0;i<9&&!som;i++)mech(-.46+i*.115,.33+r()*.05,.38,.95+r()*.3,.35,(r()-.5)*1.1,1.6);for(let i=0;i<(som?0:16);i++){const a=r()*6.28,d=r()*.42;mech(Math.cos(a)*d,.52+r()*.06,Math.sin(a)*d-.03,1+r()*.4,Math.sin(a)*1.1,-Math.cos(a)*1.1,1.7)}for(const s of[-1,1])for(let i=0;i<3;i++)mech(s*.47,.12-i*.1,.05-i*.18,.85,0,s*.25,1.5)}}
 if(o.gorra){const c=mat(o.gorra,{t:'knit',rep:1.5});M(G.s(.52,16),c,0,.36,-.03,hh).scale.set(1.03,.62,1.0);M(G.rb(.7,.07,.42,.03),c,0,.33,.55,hh)}
 if(o.paja){const c=mat('#e8bd5a',{t:'knit',rep:3});M(G.c(.95,1.0,.07,26),c,0,.38,0,hh);M(G.c(.46,.54,.4,20),c,0,.58,0,hh);M(G.c(.55,.555,.1,20),mat(o.paja),0,.45,0,hh)}
 if(o.chef){const c=mat('#ffffff',{r:.9});M(G.c(.44,.42,.34),c,0,.56,0,hh);for(let i=0;i<6;i++)M(G.s(.27,12),c,Math.cos(i*1.05)*.27,.84,Math.sin(i*1.05)*.27,hh);M(G.s(.3,12),c,0,.95,0,hh)}
 if(o.copa){const c=mat('#20222e',{r:.4});M(G.c(.72,.72,.06,24),c,0,.42,0,hh);M(G.c(.45,.43,.62,24),c,0,.74,0,hh);M(G.c(.455,.455,.12,24),mat('#d6212e'),0,.52,0,hh)}
 this.casco=Gr(hh);const cm=mat(o.casco??'#ff8a1f',{r:.25});M(new THREE.SphereGeometry(.6,20,12,0,6.2832,0,1.6),cm,0,.14,-.02,this.casco);M(G.c(.63,.63,.06,24),cm,0,.14,.02,this.casco);M(G.rb(.12,.1,1.1,.04),mat('#ffffff'),0,.7,-.02,this.casco);this.casco.visible=false;
 this.tag=o.seed??R()*99;this.lag=[...g.children]}
 // --- estado base de cada cuadro
 pon(x,y,z,ry=0,s=1){const g=this.g;g.visible=true;g.position.set(x,y,z);g.rotation.set(0,ry,0);g.scale.setScalar(s);this.b.position.set(0,0,0);this.b.rotation.set(0,0,0);this.b.scale.set(1,1,1);this.cad.rotation.set(0,0,0);this.cad.position.set(0,.95,0);this.tor.rotation.set(0,0,0);this.hd.rotation.set(0,0,0);for(const l of this.pi)l.rotation.set(0,0,0);this.pi.forEach((l,i)=>l.position.set((i?1:-1)*.27,.98,0));this.br[0].rotation.set(0,0,-.06);this.br[1].rotation.set(0,0,.06);this.casco.visible=false;this.pe.visible=true;this.cara({});return this}
 cara({boca='sonrisa',ab=.5,ceja=0,alza=0,par=.12,mira=[0,0],ancho=1}={}){for(const k in this.B)this.B[k].visible=k===boca;if(boca==='abierta')this.B.abierta.scale.set((.75+.3*ab)*ancho,.2+ab*1.05,1);const t=this.t??0,q=(t+this.tag*1.37)%3.1,bl=q<.13?1:0;const P=bl?1:par;this.oj.forEach((o,i)=>{const s=i?1:-1;o.p.position.set(mira[0]*.045,mira[1]*.05,.02);o.l.rotation.x=mix(-1.45,1.35,cl(P));o.l.visible=P>.02;o.c.rotation.z=-s*ceja;o.c.position.y=.25+alza*.07-Math.max(0,P-.3)*.05});return this}
 brazos(ax,az,bx,bz){this.br[0].rotation.set(ax,0,-az);this.br[1].rotation.set(bx,0,bz);return this}
 quieto(t){const s=Math.sin(t*2.1+this.tag);this.tor.scale.y=1;this.b.scale.y=1+.008*s;this.br[0].rotation.x+=.05*s;this.br[1].rotation.x-=.05*s;this.hd.rotation.z=.03*Math.sin(t*1.1+this.tag);this.hd.rotation.y+=.06*Math.sin(t*.7+this.tag*2);return this}
 anda(f,k=1){const s=Math.sin(f);this.pi[0].rotation.x=s*.75*k;this.pi[1].rotation.x=-s*.75*k;this.br[0].rotation.x=-s*.7*k;this.br[1].rotation.x=s*.7*k;this.b.position.y=Math.abs(Math.cos(f))*.07*k;this.tor.rotation.z=.05*s;return this}
 // baile: b = tiempo en pulsos de la canción
 baila(b,e=0){const s=Math.sin(b*Math.PI),c=Math.cos(b*Math.PI*2),gol=Math.pow(Math.abs(Math.sin(b*Math.PI)),.7);this.b.position.y=-.02+.1*gol;this.b.scale.y=.95+.07*gol;
  this.cad.rotation.z=.22*s;this.cad.position.x=.1*s;this.tor.rotation.z=-.3*s;this.hd.rotation.z=.18*s;
  this.pi[0].rotation.z=-.1;this.pi[1].rotation.z=.1;this.pi[s>0?1:0].rotation.x=-.55*Math.abs(s);
  if(e===0)this.brazos(-2.75+.25*c,.25+.35*s,-2.75-.25*c,.25-.35*s);
  else if(e===1)this.brazos(-1.35+.9*s,.15,-1.35-.9*s,.15);
  else if(e===2){this.cad.rotation.y=.55*s;this.tor.rotation.y=-.75*s;this.brazos(-.9,1.15+.3*s,-.9,1.15-.3*s)}
  else if(e===3){const w=Math.sin(b*Math.PI*2);this.cad.rotation.z=.34*w;this.cad.rotation.x=.34;this.tor.rotation.z=-.4*w;this.tor.rotation.x=.12;this.brazos(-.5,.5,-.5,.5);this.hd.rotation.x=-.3}
  // 4: meneo de cadera chistoso, de espaldas y volteando a ver por encima del hombro
  else if(e===4){const w=Math.sin(b*Math.PI*4),d=Math.round(this.tag*7)%2?1:-1;this.b.position.y=-.03+.03*Math.abs(w);this.b.scale.y=.96+.05*Math.abs(w);this.g.rotation.y+=Math.PI-d*.85;
   this.pi[0].rotation.set(0,0,-.2);this.pi[1].rotation.set(0,0,.2);this.cad.rotation.set(.36,.26*w,.4*w);this.cad.position.x=.24*w;this.tor.rotation.set(.1,-.2*w,-.4*w);
   this.brazos(-.75,.38,-.75,.38);this.hd.rotation.set(-.16,-d*1.35,.08*w)}
  this.cara({boca:'abierta',ab:.45+.25*gol,alza:.5});return this}
 vuela(t,k=1){const a=t*2.2*k+this.tag;this.g.rotation.set(Math.sin(a*.7)*.9,a*.8,Math.sin(a)*.9);const w=Math.sin(t*17+this.tag);this.brazos(-2.2+w*.5,.7,-2.2-w*.5,.7);this.pi[0].rotation.x=.6*w;this.pi[1].rotation.x=-.6*w;this.cara({boca:'abierta',ab:1,alza:1.2,par:0});return this}
 enOnda(){return this}}
const C=['#ff7a59','#4cc9b0','#ffd23f','#5b8def','#c77dff','#ff5d8f','#7bd44a','#ff9f1c'],P=['#26407e','#7a2ea0','#b3261e','#2a7a4b','#3a3f55'],HH=['#2b1a12','#5a2d14','#c9651b','#e0a63a','#111114','#8a3b1e'],SK=['#f0b583','#c98250','#8f5430','#f6c9a0'];
export function vecino(p,i){const r=rng(i*77+3),q=a=>a[r()*a.length|0];const o={seed:i+3,piel:q(SK),ropa:C[i%8],rayas:i%3===0?'#ffffff':null,pant:q(P),pelo:q(HH),zap:q(['#ffffff','#d6212e','#222a44'])};const k=i%7;if(k===1)o.paja='#d6212e';if(k===3)o.gorra=q(C);if(k===4||k===6){o.estilo=k===4?'largo':'chongo';o.pest=1;if(k===6)o.falda=q(C)}if(k===5)o.bigote=1;return new Persona(p,o)}
export const REPARTO={beto:{seed:1,ropa:'#ffc21a',gorroC:1,tortuga:1,panza:'#fff1c2',pant:'#20407c',pelo:'#33190f',zap:'#e2332e',mochila:'#e2332e',casco:'#ff8a1f',iris:'#3a6b2a'},
 abuela:{seed:2,ropa:'#7d3fc4',chal:'#ff6fae',falda:'#d62f4b',pant:'#c98250',pelo:'#f2f2f7',estilo:'chongo',lentes:1,pest:1,zap:'#ff8fbf',piel:'#e8ac7b',casco:'#ff5d8f'},
 pan:{seed:4,ropa:'#58b8e8',mandil:1,chef:1,bigote:1,pant:'#4b3a30',pelo:'#3b2114',piel:'#e0a070'},
 salva:{seed:5,ropa:'#e2332e',tirantes:1,short:1,pant:'#e2332e',sol:1,pelo:'#e8b23c',piel:'#c98250',zap:'#ffd23f',panza:null},
 alcalde:{seed:6,ropa:'#2d3350',banda:1,copa:1,bigote:1,pant:'#2d3350',pelo:'#8d8d95',zap:'#15151c'},
 ci1:{seed:7,ropa:'#5b8def',bata:1,manga:'#f7f7f7',lentes:1,pelo:'#c9651b',pant:'#3a3f55'},ci2:{seed:8,ropa:'#7bd44a',bata:1,manga:'#f7f7f7',estilo:'largo',pest:1,lentes:1,pelo:'#111114',piel:'#8f5430',pant:'#7a2ea0'},ci3:{seed:9,ropa:'#ff9f1c',bata:1,manga:'#f7f7f7',estilo:'calvo',bigote:1,lentes:1,pelo:'#e8e8ee',pant:'#26407e'},
 guardia:{seed:11,ropa:'#2f7d4f',gorra:'#2f7d4f',bigote:1,pant:'#2b4636',pelo:'#22150f'}};
