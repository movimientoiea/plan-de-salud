#!/bin/bash
# Construye en modo prueba, arranca la nube de mentira, recorre la app y la para
cd "$(dirname "$0")/.."
PRUEBA=http://127.0.0.1:9100 SALIDA=prueba node construir.mjs | tail -1
node pruebas/simulada.mjs > /tmp/simulada.log 2>&1 & P=$!
for i in $(seq 40); do curl -s -o /dev/null localhost:9102 && curl -s -o /dev/null localhost:9101 && curl -s -o /dev/null localhost:9103 && curl -s -o /dev/null localhost:9104 && curl -s -o /dev/null localhost:9105 && curl -s -o /dev/null localhost:9106 && curl -s -o /dev/null localhost:9107 && curl -s -o /dev/null localhost:9108 && break; sleep .5; done
timeout ${T:-200} python3 "$@" 2>&1 | tail -${L:-45}
pkill -P $P; kill $P
