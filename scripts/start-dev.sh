#!/usr/bin/env bash
# Start the Android emulator and Metro as detached processes, then launch PelliJodi.
# Both survive the shell that started them, so a closing terminal does not kill the app.
set -euo pipefail

cd "$(dirname "$0")/.."
# shellcheck source=scripts/android-env.sh
source scripts/android-env.sh

AVD_NAME="${AVD_NAME:-Pixel_7_API_36}"
METRO_LOG="${TMPDIR:-/tmp}/pellijodi-metro.log"
EMULATOR_LOG="${TMPDIR:-/tmp}/pellijodi-emulator.log"

if ! adb devices | grep -q 'emulator-.*device$'; then
  echo "Starting emulator: $AVD_NAME"
  nohup emulator -avd "$AVD_NAME" -netdelay none -netspeed full >"$EMULATOR_LOG" 2>&1 &
  disown
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
    sleep 5
  done
fi

if ! curl -s -o /dev/null http://localhost:8081/status; then
  echo "Starting Metro on port 8081"
  nohup npx expo start --port 8081 >"$METRO_LOG" 2>&1 &
  disown
  for _ in $(seq 1 30); do
    if curl -s -o /dev/null http://localhost:8081/status; then
      break
    fi
    sleep 2
  done
fi

echo "Launching PelliJodi"
adb shell am start -n com.pellijodi.app/.MainActivity
