import {THREE,onda} from '../base.js';import {crear} from './escenas.js';
window.inicia=async(D,W,H)=>{await document.fonts.load('800 40px "Open Sans"');await document.fonts.ready;
 const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.06;
 const E=crear(r,D);const c=document.createElement('canvas');c.width=1080;c.height=1920;document.body.append(c);const g=c.getContext('2d');const s=document.createElement('canvas');s.width=135;s.height=240;const sg=s.getContext('2d');
 // subtítulos: grupos de 1-2 palabras
 const lim=x=>x.replace(/[.,:;«»]/g,'').toUpperCase();const Q=[];for(const w of D.palabras){const p=Q.at(-1),tx=lim(w[2]);if(p&&p.who===w[3]&&!/[.,:!?]$/.test(p.raw)&&p.n<2&&(p.tx+tx).length<=11&&w[0]-p.b<.08&&(p.tx.length<=3||tx.length<=2)){p.tx+=' '+tx;p.b=w[1];p.raw=w[2];p.n++}else Q.push({a:w[0],b:w[1],tx,who:w[3],raw:w[2],n:1})}
 Q.forEach((q,i)=>{const n=Q[i+1];if(n&&n.a-q.b<.3)q.b=n.a;else q.b+=.12});
 const txt=(t,x,y,f,col,rz=0)=>{g.save();g.translate(x,y);g.rotate(rz);g.font=`800 ${f}px "Open Sans"`;let w=g.measureText(t).width;if(w>960){f*=960/w;g.font=`800 ${f}px "Open Sans"`}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=14;g.shadowOffsetY=7;g.strokeStyle='#000';g.lineWidth=f*.34;g.strokeText(t,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
 window.X=E.X.map(x=>x[0]);
 window.cuadro=(t,q=.93)=>{const i=E.cuadro(t);g.globalCompositeOperation='source-over';g.filter='none';g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,1080,1920);
  // brillo suave y viñeta
  sg.globalCompositeOperation='source-over';sg.drawImage(r.domElement,0,0,135,240);g.globalCompositeOperation='soft-light';g.globalAlpha=.32;g.drawImage(s,0,0,1080,1920);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const v=g.createRadialGradient(540,900,700,540,960,1250);v.addColorStop(0,'rgba(0,0,30,0)');v.addColorStop(1,'rgba(0,0,30,.28)');g.fillStyle=v;g.fillRect(0,0,1080,1920);
  if(E.tono){const f=E.tono==='f',q=g.createRadialGradient(540,900,420,540,960,1150);q.addColorStop(0,f?'rgba(200,215,255,.05)':'rgba(255,225,160,.10)');q.addColorStop(1,f?'rgba(225,235,255,.4)':'rgba(255,238,205,.5)');g.fillStyle=q;g.fillRect(0,0,1080,1920)}
  const s0=Q.find(q=>t>=q.a&&t<q.b);if(s0){const u=Math.min(1,(t-s0.a)/.09);txt(s0.tx,540,1330,104*(.82+.18*u+.06*Math.sin(u*Math.PI)),s0.who==='n'?'#ffffff':'#ffe03a')}
  window.ultimo=i;return c.toDataURL('image/jpeg',q)}};
