// Lugares del episodio: avenida del pueblo, casa de la abuela y cuartos.
import {THREE,G,M,Gr,mat,basic,rng,nube,lienzo,letrero,mix} from '../base.js';
import {geoLadrillo,rotulo,LH} from '../bloque.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const P=(c,r=.5)=>mat(c,{r});
// junta todas las piezas quietas de un grupo en una malla por material
export function fundir(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map(),Q=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.userData.vivo){const k=o.material.uuid+o.castShadow+o.receiveShadow;if(!B.has(k))B.set(k,[o.material,[],o.castShadow,o.receiveShadow]);let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a in q.attributes)if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));B.get(k)[1].push(q);Q.push(o)}});for(const o of Q)o.removeFromParent();for(const[m,L,c,r]of B.values()){const o=M(mergeGeometries(L),m,0,0,0,g);o.castShadow=c;o.receiveShadow=r}return g}
const sinS=o=>(o.castShadow=false,o);
const PT={};
export const pat=(k,w,h,f,rx,ry,r=.7)=>PT[k]??=(()=>{const l=lienzo(w,h);f(l.g,w,h);l.t.wrapS=l.t.wrapT=THREE.RepeatWrapping;l.t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:l.t,roughness:r})})();
export const tabla=c=>pat('t'+c,64,128,g=>{g.fillStyle=c;g.fillRect(0,0,64,128);for(let y=0;y<128;y+=32){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y+28,64,4);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y,64,3)}},1,5);
const losa=(k,a,b,c,rx,ry)=>pat(k,256,256,g=>{g.fillStyle=a;g.fillRect(0,0,256,256);g.strokeStyle=b;g.lineWidth=7;g.strokeRect(0,0,256,256);g.strokeStyle=c;g.lineWidth=3;g.strokeRect(6,6,244,244)},rx,ry);
export function ventana(g,x,y,z,w=1.5,h=1.8,luz){M(G.b(w,h,.16),P('#ffffff'),x,y,z,g);const v=M(G.b(w-.3,h-.3,.06),luz??mat('#8fd8ff',{r:.12}),x,y,z+.08,g);M(G.b(.09,h-.3,.06),P('#ffffff'),x,y,z+.12,g);M(G.b(w-.3,.09,.06),P('#ffffff'),x,y,z+.12,g);return v}
export function casa(p,x,z,ry,w,h,c,t){const g=Gr(p,x,0,z);g.rotation.y=ry;M(G.b(w,h,6),tabla(c),0,h/2,0,g);const s=new THREE.Shape([[-w/2-.5,0],[w/2+.5,0],[0,w*.42]].map(p=>new THREE.Vector2(...p)));M(new THREE.ExtrudeGeometry(s,{depth:7,bevelEnabled:false}),P(t,.7),0,h,-3.5,g);M(G.b(.9,2.4,.9),P('#a8452f',.7),w*.28,h+w*.3,-.8,g);
 for(const[a,b]of[[-w*.27,h*.74],[w*.27,h*.74],[-w*.27,h*.3]]){ventana(g,a,b,3.04);M(G.b(1.7,.3,.45),P('#a3602c'),a,b-1.1,3.2,g);for(let i=0;i<5;i++)M(G.s(.15,10),P(['#ff4d6d','#ffd23f','#ffffff'][i%3]),a-.6+i*.3,b-.88,3.28,g)}
 M(G.b(1.7,2.9,.16),P('#ffffff'),w*.25,1.45,3.04,g);M(G.b(1.35,2.6,.1),P(t),w*.25,1.35,3.12,g);M(G.s(.1,10),P('#ffd34d',.2),w*.25+.45,1.3,3.22,g);M(G.b(2.2,.25,1),P('#cfd4de',.8),w*.25,.12,3.6,g)}
export function arbol(p,x,z,s,c1='#39a83a',c2='#4cc046'){const g=Gr(p,x,0,z);g.scale.setScalar(s);M(G.b(.7,2.2,.7),P('#8a5427'),0,1.1,0,g);[[3,1.1,2.4,c1],[3.6,1.1,3.5,c2],[2.6,1,4.5,c1],[1.5,.9,5.4,c2]].forEach(([w,h,y,c])=>{M(G.rb(w,h,w,.06),P(c),0,y,0,g);const n=Math.round(w/.6);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!i||!j||i===n-1||j===n-1||w<2)M(G.c(.17,.17,.12,10),P(c),(i-(n-1)/2)*.6,y+h/2+.05,(j-(n-1)/2)*.6,g)})}
function farol(p,x,z){M(G.c(.09,.12,5,10),P('#2b3144',.4),x,2.5,z,p);M(G.b(.7,.14,.7),P('#2b3144',.4),x,5,z,p);M(G.b(.5,.6,.5),mat('#fff3b8',{e:'#ffe48a',ei:.9}),x,5.35,z,p);M(G.b(.7,.14,.7),P('#2b3144',.4),x,5.7,z,p)}
const COL=[['#ffd76a','#d9483b'],['#8fd0ff','#2f62c9'],['#ffa9c4','#7d3fae'],['#b9f0b0','#e07a25'],['#fff1d6','#1f8f7d'],['#d9c2ff','#39485f'],['#ffbf94','#b0343c']];
export function avenida(E){const g=Gr(E),r=rng(12);
 M(G.b(9,.2,150),P('#4c5261',.9),0,-.12,-55,g);for(let i=0;i<30;i++)M(G.b(.26,.02,1.8),P('#ffd94a'),0,0,16-i*4.6,g);for(let i=0;i<8;i++)M(G.b(.62,.02,2.2),P('#ffffff'),-3.9+i*1.12,.005,9.5,g);
 for(const s of[-1,1]){M(G.b(5,.34,150),losa('b','#d9dde6','#aab1c0','rgba(255,255,255,.7)',1,1),s*7.1,-.04,-55,g,true);M(G.b(.4,.36,150),P('#f0f2f6'),s*4.6,-.03,-55,g)}
 // las losas repiten según la medida real
 g.children.filter(o=>o.material===PT.b).forEach(o=>{o.geometry=o.geometry.clone();const U=o.geometry.attributes.uv,Q=o.geometry.attributes.position;for(let i=0;i<U.count;i++)U.setXY(i,Q.getX(i)/2.5,Q.getZ(i)/2.5)});
 M(G.b(420,.3,420),P('#58c23f',.9),0,-.3,-90,g);
 for(let i=0;i<11;i++)for(const s of[-1,1]){const c=COL[(i*3+(s>0?2:0))%7];casa(g,s*15,8-i*11.5,-s*Math.PI/2,7.4+r()*1.2,6.8+r()*1.6,...c);arbol(g,s*11.2,2.2-i*11.5,.75+r()*.35);if(i%2===0)farol(g,s*5.4,4-i*11.5)}
 fundir(g);
 // pueblo de lejos: casitas repetidas
 const N=230,cu=new THREE.InstancedMesh(new THREE.BoxGeometry(8,7,7),P('#ffffff',.8),N),te=new THREE.InstancedMesh(new THREE.CylinderGeometry(.01,6.4,4,4,1).rotateY(Math.PI/4),P('#ffffff',.8),N),o=new THREE.Object3D(),c=new THREE.Color();let n=0;for(let i=0;i<22&&n<N;i++)for(let j=0;j<14&&n<N;j++){const x=(i<11?-28-i*13:28+(i-11)*13)+(r()-.5)*3,z=14-j*15+(r()-.5)*4;const q=COL[r()*7|0];o.position.set(x,3.5,z);o.updateMatrix();cu.setMatrixAt(n,o.matrix);cu.setColorAt(n,c.set(q[0]));o.position.y=9;o.updateMatrix();te.setMatrixAt(n,o.matrix);te.setColorAt(n,c.set(q[1]));n++}cu.count=te.count=n;g.add(cu,te);
 // cerros
 for(let i=0;i<11;i++){const m=M(G.s(1,20),P(i%2?'#3f9e3c':'#4fb447',.95),(i-5)*42+r()*10,-6,-205-r()*25,g,false);m.scale.set(34+r()*16,26+r()*20,22)}
 for(let i=0;i<12;i++)nube(g,(i-5.5)*26,44+r()*40,-120-r()*70,2.6+r()*2,i+3);
 // palacio al fondo
 const q=Gr(g,0,0,-118);M(G.b(26,12,8),P('#fff1d6',.7),0,6,0,q);M(G.b(7,20,8.4),P('#ffe0b0',.7),0,10,0,q);M(G.c(.1,5.4,5,4),P('#d9483b',.7),0,22.5,0,q).rotation.y=.785;for(let i=-4;i<5;i++)if(i)M(G.b(1.8,4,.3),P('#7a4a24'),i*2.7,4,4.05,q);M(G.c(2,2,.3,30),P('#ffffff'),0,15,4.2,q).rotation.x=1.57;return g}
// --- casa de la abuela, toda de ladrillos
export const FRASES=['Ya cené,|mijo','No tengo|frío','No me duele|nada','Estoy|bien','Me gusta el|pescuezo','No estoy|cansada','Sí alcanza|para todo','Ya se me|pasó','No era|mi cumple','Qué bonito|dibujo','Yo no quería|postre','Me queda|perfecto','No es|nada','Duerme tú,|yo no tengo sueño'];
export const HUECO=[2.24,1.98],VIEJO=[-2.24,.22];
export function abuela(E){const g=Gr(E),r=rng(31),W=10.08,D=7,F=18,LW=1.12;
 const mu=new THREE.InstancedMesh(geoLadrillo(LW-.02,LH-.01,.72,4,2,.05),mat('#ffffff',{r:.55}),1500),o=new THREE.Object3D(),c=new THREE.Color();let n=0;const T=['#d23a28','#c43022','#e04a34','#b92d20','#d8452f','#a92a1e'];
 const pon=(x,y,z,ry,s=1)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(s,1,1);o.updateMatrix();mu.setMatrixAt(n,o.matrix);mu.setColorAt(n,c.set(T[r()*6|0]));n++};
 const puerta=(x,y)=>Math.abs(x)<1.1&&y<3.5,vent=(x,y)=>(Math.abs(Math.abs(x)-3.2)<1.05&&y>3.2&&y<5.6);
 const rot=[];for(let f=0;f<F;f++){const y=LH*(f+.5);for(let i=0;i<10;i++){const x=-W/2+LW*(i+(f%2?0:.5));if(f%2===0&&i===9)continue;if(puerta(x,y)||vent(x,y))continue;if(Math.abs(x-HUECO[0])<.1&&Math.abs(y-HUECO[1])<.1)continue;pon(x,y,0,0,(f%2&&i===0)?.5:1);rot.push([x,y])}if(f%2)pon(W/2,y,0,0,.5);for(const s of[-1,1])for(let i=0;i<5;i++)pon(s*(W/2+.0),y,-1-i*LW-(f%2)*.56,Math.PI/2)}
 for(let f=0;f<9;f++){const w=W/2-.1-f*.56;for(let x=-w+.56;x<=w-.5;x+=LW)pon(x,LH*(F+f+.5),0,0)}
 mu.count=n;mu.castShadow=mu.receiveShadow=true;mu.frustumCulled=false;g.add(mu);g.mu=mu;
 const fijo=Gr(g);for(let f=0;f<10;f++)for(const s of[-1,1]){M(geoLadrillo(1.2,LH,D+1.4,2,12),P('#2f4a9e',.45),s*(W/2+.35-f*.56),LH*(F+f+.35),-D/2+.35,fijo)}
 M(G.b(1.3,3.4,1.3),P('#8f2a1e',.6),3,LH*F+4,-3.5,fijo);
 g.vl=mat('#ffe29a',{e:'#ffb52e',ei:1.4});for(const s of[-1,1])ventana(fijo,s*3.2,4.4,.3,2.2,2.4,g.vl);M(G.b(W-.6,LH*F-.1,.1),P('#a92a1e',.8),0,LH*F/2,.12,fijo);M(G.b(1.14,.45,.04),mat('#1c0b08',{r:1}),HUECO[0],HUECO[1],.165,fijo,false);
 M(G.b(2.3,3.6,.5),P('#fff1d6'),0,1.8,.1,fijo);M(G.b(1.9,3.3,.2),P('#1f8f7d'),0,1.65,.34,fijo);M(G.s(.11,12),P('#ffd34d',.2),.68,1.6,.5,fijo);M(G.b(2.8,.24,1.4),P('#cfd4de',.8),0,.1,1,fijo);
 // patio
 M(G.b(200,.3,200),P('#4fb53a',.95),0,-.16,-20,fijo);M(G.b(2.4,.06,16),losa('b2','#d9c7a8','#b09a78','rgba(255,255,255,.4)',1,6),0,.01,9,fijo);for(let i=0;i<40;i++){const x=(r()-.5)*26,z=2.5+r()*12;if(Math.abs(x)<2)continue;M(G.c(.2,.2,.14,10),P('#43a231',.9),x,.05,z,fijo)}
 arbol(fijo,-10.5,-2,1.2);arbol(fijo,10.8,-1,1.35);arbol(fijo,-15,-10,1.5);arbol(fijo,16,-9,1.3);for(const s of[-1,1])for(let i=0;i<12;i++){const x=s*(5.9+i*.7);M(G.b(.42,1.2,.1),P('#ffffff'),x,.6,1.4,fijo)}for(const s of[-1,1])M(G.b(8.2,.14,.08),P('#ffffff'),s*9.8,.75,1.33,fijo);
 for(const s of[-1,1])for(let i=s<0?2:0;i<4;i++){M(G.c(.28,.2,.42,12),P('#c9642f'),s*(1.7+i*.75),.21,1.0,fijo);M(G.s(.26,12),P(['#ff5d8f','#ffd23f','#ffffff','#b06bff'][i]),s*(1.7+i*.75),.62,1.0,fijo)}
 for(let i=0;i<6;i++)casa(fijo,(i-2.5)*15,-32-(i%2)*5,0,8,7.4,...COL[i]);
 fundir(fijo);const nu=g.nu=Gr(g);for(let i=0;i<6;i++)nube(nu,(i-2.5)*24,26+r()*16,-75,2.6+r()*1.4,i+21);
 // letras en los ladrillos del frente
 const pl=new THREE.PlaneGeometry(1.0,.385);let k=0;g.rot=Gr(g);g.op=v=>{g.rot.visible=v>0;for(const q of g.rot.children)q.material.opacity=v};for(const[x,y]of rot){if(Math.abs(x)>4.7)continue;const v=Math.abs(x-VIEJO[0])<.1&&Math.abs(y-VIEJO[1])<.1;const e=M(pl,rotulo(v?'Tu mamá|anda de viaje':FRASES[(k++*5+((y/LH)|0)*3)%14]),x,y,.372,g.rot,false);e.receiveShadow=true}return g}
// --- cuarto sencillo
export function cuarto(E,{pared='#ffd9a8',raya='#ffcb8a',piso='#b9713a',w=13,h=8,d=10}={}){const g=Gr(E),f=g.f=Gr(g);M(G.b(w,.2,d),pat('p'+piso,256,256,q=>{q.fillStyle=piso;q.fillRect(0,0,256,256);const r=rng(4);for(let i=0;i<4;i++){q.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.12})`;q.fillRect(0,i*64,256,64);q.fillStyle='rgba(0,0,0,.35)';q.fillRect(0,i*64,256,4);q.fillRect(r()*256,i*64,4,64)}},2.5,2.5,.55),0,-.1,0,f);
 const pa=pat('w'+pared,128,128,q=>{q.fillStyle=pared;q.fillRect(0,0,128,128);q.fillStyle=raya;q.fillRect(0,0,50,128)},8,1,.85);M(G.b(w,h,.2),pa,0,h/2,-d/2,f);for(const s of[-1,1])sinS(M(G.b(.2,h,d),pa,s*w/2,h/2,0,f));M(G.b(w,.5,.14),P('#ffffff'),0,.25,-d/2+.14,f);for(const s of[-1,1])M(G.b(.14,.5,d),P('#ffffff'),s*(w/2-.14),.25,0,f);return g}
export const cortinas=(f,x,y,z,w,h,c)=>{for(const s of[-1,1])for(let i=0;i<4;i++)M(G.c(.14,.17,h,10),P(c,.8),x+s*(w/2+.1+i*.2),y,z+.14,f);M(G.c(.06,.06,w+2.4,10),P('#8a5427'),x,y+h/2+.05,z+.18,f).rotation.z=1.5708};
