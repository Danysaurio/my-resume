#!/usr/bin/env bash
# Dev server con auto-restart.
#   ./dev.sh            → start en background (default)
#   ./dev.sh run        → foreground (Ctrl-C detiene)
#   ./dev.sh stop       → detener
#   ./dev.sh status     → estado
#   ./dev.sh logs       → tail -f del log
cd "$(dirname "$0")" || exit 1

PIDFILE=".dev.pid"
LOGFILE=".dev.log"

run_loop() {
  trap 'echo "[dev loop stopped]"; exit 0' INT TERM
  local delay=1 start code
  while true; do
    start=$SECONDS
    npm run dev
    code=$?
    [ $code -eq 0 ] && break
    if (( SECONDS - start > 60 )); then delay=1; else delay=$(( delay < 30 ? delay * 2 : 30 )); fi
    echo "[dev crashed (exit $code) — restarting in ${delay}s]"
    sleep "$delay"
  done
}

is_running() {
  [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null
}

# Espera a que Next imprima la URL local en el log y la reporta.
report_port() {
  local url i
  for i in $(seq 1 30); do
    url=$(grep -oE 'http://localhost:[0-9]+' "$LOGFILE" 2>/dev/null | head -1)
    if [ -n "$url" ]; then
      echo "corriendo en $url"
      return 0
    fi
    sleep 1
  done
  echo "arrancó pero no detecté el puerto en 30s — revisa: ./dev.sh logs"
}

case "${1:-start}" in
  run)
    run_loop
    ;;
  start)
    if is_running; then
      echo "ya corriendo (pid $(cat "$PIDFILE")) — logs: ./dev.sh logs"
      exit 0
    fi
    : > "$LOGFILE"
    nohup "$0" run >>"$LOGFILE" 2>&1 &
    echo $! > "$PIDFILE"
    echo "dev server en background (pid $!) — logs: ./dev.sh logs"
    report_port
    ;;
  stop)
    if is_running; then
      pid=$(cat "$PIDFILE")
      # mata el loop y todo su process group (npm/next hijos)
      pkill -P "$pid" 2>/dev/null
      kill "$pid" 2>/dev/null
      rm -f "$PIDFILE"
      echo "detenido"
    else
      rm -f "$PIDFILE"
      echo "no estaba corriendo"
    fi
    ;;
  status)
    if is_running; then
      echo "corriendo (pid $(cat "$PIDFILE")) — $(grep -oE 'http://localhost:[0-9]+' "$LOGFILE" 2>/dev/null | head -1)"
    else
      echo "detenido"
    fi
    ;;
  logs)
    tail -f "$LOGFILE"
    ;;
  *)
    echo "uso: $0 [start|run|stop|status|logs]"
    exit 1
    ;;
esac
