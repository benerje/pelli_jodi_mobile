#!/usr/bin/env bash
# Boot the Android emulator if needed, then build, install and launch PelliJodi.
set -euo pipefail

cd "$(dirname "$0")/.."
# shellcheck source=scripts/android-env.sh
source scripts/android-env.sh

AVD_NAME="${AVD_NAME:-Pixel_7_API_36}"

if ! adb devices | grep -q 'emulator-.*device$'; then
  echo "Starting emulator: $AVD_NAME"
  emulator -avd "$AVD_NAME" -netdelay none -netspeed full >/tmp/pellijodi-emulator.log 2>&1 &
  echo "Waiting for Android to finish booting..."
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
    sleep 5
  done
fi

echo "Building and installing PelliJodi..."
npx expo run:android
