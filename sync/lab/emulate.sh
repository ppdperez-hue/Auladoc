#!/usr/bin/env bash
# Emulador descartable para pruebas. No usa una cuenta ni la CLI de Firebase.
set -euo pipefail
cd "$(dirname "$0")/../.."
jar=cloud-firestore-emulator-v1.23.0.jar
# Publicado en firebase-tools 16.0.1, lib/emulator/downloadableEmulatorInfo.json.
digest=05fc86a1b77fd2c2cb145b54a23755a48fdd990699aff2916b8d560bff55867a
tmp=$(mktemp -d)
pid=''
cleanup_lab() {
  if [[ -n "$pid" ]]; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" || true
  fi
  rm -rf -- "$tmp"
}
trap cleanup_lab EXIT
trap 'exit 130' INT TERM
src="$HOME/.cache/firebase/emulators/$jar"
if [[ ! -r "$src" ]]; then
  src="$tmp/$jar"
  curl --proto '=https' --fail --silent --show-error --max-time 150 "https://storage.googleapis.com/firebase-preview-drop/emulator/$jar" -o "$src"
fi
printf '%s  %s\n' "$digest" "$src" | sha256sum --check --status
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8181
if (exec 3<>/dev/tcp/127.0.0.1/8181) 2>/dev/null; then
  echo 'El puerto de prueba 8181 ya está ocupado.' >&2
  exit 1
fi
java -jar "$src" --host 127.0.0.1 --port 8181 --project_id demo-auladoc --database-edition standard --rules sync/firestore.rules >"$tmp/emulador.log" 2>&1 &
pid=$!
ready=0
for ((i=0; i<100; i++)); do
  kill -0 "$pid" 2>/dev/null || break
  if grep -q 'Dev App Server is now running\|API endpoint: http://127.0.0.1:8181' "$tmp/emulador.log" && (exec 3<>/dev/tcp/127.0.0.1/8181) 2>/dev/null; then
    ready=1
    break
  fi
  sleep 0.3
done
if [[ "$ready" != 1 ]]; then
  head -15 "$tmp/emulador.log" >&2
  exit 1
fi
node --test --test-concurrency=1 sync/lab/emulator.test.mjs
if [[ -n "${AULADOC_BROWSER_TEST:-}" ]]; then node --test --test-concurrency=1 sync/lab/devices.test.mjs; fi
