#!/bin/bash
# Pasa todas las pruebas, una detrás de otra
cd "$(dirname "$0")/.."; for p in "${@:-recorrido ahora invitacion limites cuerpo comida plato quecomo camara semana fiestas copia carrera frente deporte mejoras tablas medidas medir medir-ahora medir-frente medir-deporte medir-tablas medir-medidas}"; do for x in $p; do pkill -f "funciones/.*/index.ts"; pkill -f simulada.mjs; sleep 1; echo "=== $x"; T=${T:-400} L=40 ./pruebas/correr.sh pruebas/$x.py 2>&1 | grep -v "agent-proxy\|connect_rejected\|^Allowed\|^Use the Read\|^If a host"; done; done; echo FIN
