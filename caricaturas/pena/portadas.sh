#!/bin/bash
# Las 3 variaciones:  bash pena/portadas.sh  ->  salida/pena-miniatura-{1,2,3}.jpg     (antes, una vez: bash pena/capas.sh triste rico rojo mama sofi elote orador novia novio)
. ./entorno.sh; sed "s#LETRA#$LETRA#" pena/portadas.html > pena/_portadas.html
node -e "
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});await Promise.all([1,2,3].map(async v=>{const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});await p.goto('file://$PWD/pena/_portadas.html#'+v);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'salida/pena-miniatura-'+v+'.jpg',type:'jpeg',quality:93})}));await b.close()})()"
rm pena/_portadas.html
