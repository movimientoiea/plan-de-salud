#!/bin/bash
# Pasa de la versión publicada (el último commit del repositorio) a la de ahora con cosas sin subir, como le pasa a quien ya usa la app
cd "$(dirname "$0")/.."; R=${REPO:-$([ -d .git ] && pwd || echo /home/claude/web-plan)}; P=/tmp/publicada; S=/tmp/sitio
rm -rf $P $S /tmp/nueva; mkdir -p $P; git -C "$R" archive "${PUBLICADA:-HEAD}" | tar -x -C $P; ln -s "$PWD/node_modules" $P/node_modules
(cd $P && PRUEBA=http://127.0.0.1:9100 SALIDA=$S node construir.mjs | tail -1); PRUEBA=http://127.0.0.1:9100 SALIDA=/tmp/nueva node construir.mjs | tail -1
WEB=$S node pruebas/simulada.mjs > /tmp/simulada.log 2>&1 & Q=$!
for i in $(seq 40); do curl -s -o /dev/null localhost:9102 && curl -s -o /dev/null localhost:9101 && curl -s -o /dev/null localhost:9103 && curl -s -o /dev/null localhost:9104 && curl -s -o /dev/null localhost:9105 && curl -s -o /dev/null localhost:9106 && break; sleep .5; done
timeout ${T:-200} python3 pruebas/cambio.py "$@" 2>&1 | tail -${L:-45}
pkill -P $Q; kill $Q
