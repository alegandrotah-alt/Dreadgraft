#!/usr/bin/env bash
# On an Android device or emulator with root: how does the app start and look when the owner of the phone has set larger letters, and what happens when they are changed while it is open?
# usage: tools/letters_test.sh app.apk [folder for pictures and logs]
set -uo pipefail
PKG=com.claymash.game; OUT="${2:-letters}"; mkdir -p "$OUT"; ADB="${ADB:-adb}"; BAD=0
$ADB root >/dev/null 2>&1; sleep 3; $ADB wait-for-device
pic(){ $ADB exec-out screencap -p > "$OUT/$1.png" 2>/dev/null || true; }
front(){ $ADB shell dumpsys activity activities | tr -d '\r' | grep -E "topResumedActivity|mResumedActivity|ResumedActivity:" | head -1 | grep -oE "[a-z0-9_.]+/[A-Za-z0-9_.]+" | head -1; }
look(){ # name: is the game in front, did anything crash
  local f; f=$(front); pic "$1"; $ADB logcat -d 2>/dev/null > "$OUT/$1.log"; local c; c=$(grep -cE "FATAL EXCEPTION|Fatal signal|ANR in $PKG|Process $PKG .*has died" "$OUT/$1.log")
  echo "$1: in front ${f:-nobody}, pid $($ADB shell pidof $PKG | tr -d '\r'), crashes $c"; grep -A12 -E "FATAL EXCEPTION|Fatal signal" "$OUT/$1.log" | head -30; case "$f" in $PKG*) ;; *) BAD=1;; esac; [ "$c" = 0 ] || BAD=1; }
$ADB uninstall $PKG >/dev/null 2>&1; $ADB install -r "$1" || exit 1
for z in 1.0 1.15 1.3 2.0; do
  $ADB shell am force-stop $PKG; $ADB shell settings put system font_scale $z; sleep 9; $ADB logcat -c
  $ADB shell am start -W -n $PKG/.MainActivity | tr -d '\r' | grep -E "Status|TotalTime|Error"; sleep 22; look "start-$z"
  $ADB shell input tap 286 34; sleep 4; pic "settings-$z"; $ADB shell input keyevent 4; sleep 2
done
# changed while the app is open: Android makes the screen anew
$ADB logcat -c; $ADB shell settings put system font_scale 1.0; sleep 16; look open-to-1.0
$ADB logcat -c; $ADB shell settings put system font_scale 1.3; sleep 16; look open-to-1.3
# as in the update test: changed and started in one go
$ADB logcat -c; $ADB shell settings put system font_scale 1.0; $ADB shell am force-stop $PKG; $ADB shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 16; look at-once
$ADB shell settings put system font_scale 1.0
[ $BAD = 0 ] && echo "The app starts and stays open with every letter size." || { echo "::error::The app is not in front, or crashed, at some letter size."; exit 1; }
