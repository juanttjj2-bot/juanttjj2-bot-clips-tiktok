#!/bin/bash
# Arma el paquete videos-que-pasaria-si desde caricaturas/ + paquete/skill.   bash paquete/arma.sh CARPETA_SALIDA [carpeta con los voz_*.json]
set -e; R=$(cd "$(dirname "$0")/.." && pwd); C=$R/caricaturas; O=$1/videos-que-pasaria-si; rm -rf "$O"; mkdir -p "$O"/{fuentes,regreso,ejemplos,datos,voces}
cp -r $R/paquete/skill/. "$O/"; cp -r $C/{motor3d,herramientas,plantilla,elenco.json} "$O/"; rm -rf "$O"/motor3d/{__pycache__,muestras,voz_prueba.py} "$O"/herramientas/__pycache__; cp $C/regreso/{elenco2,lugares2}.js "$O/regreso/"; cp $R/recursos/fuentes/Montserrat-Black.otf "$O/fuentes/"
sed -e "s/^# Voces fijas del mundo de Brote/# Voces fijas/" -e "s#caricaturas/voces/#voces/#" -e "s/^- BROTE: /- BROTE (provisional, mientras se crea el protagonista): /" $C/VOCES-FIJAS.md > "$O/referencias/voces.md"; rm "$O/motor3d/README.md"
for e in pensamientos oceanos brinco frenon edificio sinmentir coca sinhombres millonarios regreso tiempo; do mkdir "$O/ejemplos/$e"; cp $C/$e/*.{js,py,md,txt} "$O/ejemplos/$e/" 2>/dev/null || true; done; rm -f "$O"/ejemplos/regreso/{elenco2,lugares2}.js; cp -r $C/contacto "$O/ejemplos/"; rm -f "$O"/ejemplos/contacto/*.jpg
sed -i -E "s#'\.\./(motor3d|regreso/(elenco2|lugares2))#'../../\1#g; s#'\./(elenco2|lugares2)\.js'#'../../regreso/\1.js'#g" "$O"/ejemplos/*/*.js
[ -n "$2" ] && cp $2/voz_{p,o,g,h,e,k,m,r,t}.json $2/*.woff "$O/datos/" 2>/dev/null || true
find "$O" -name '*.sh' -exec chmod +x {} +; du -sh "$O"
