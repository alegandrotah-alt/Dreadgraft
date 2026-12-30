#!/usr/bin/env bash
# How much memory does the app take on a phone, and does it give it back? Starts it again and again on an emulator and writes down what the phone and the machine around it say.
# usage: tools/memory_test.sh <folder with new.apk and old.apk> normal|large|old [folder for pictures and logs] [starts]
set -uo pipefail
PKG=com.claymash.game; MODE="$2"; OUT="${3:-memory}"; N="${4:-6}"; mkdir -p "$OUT"; ADB="${ADB:-adb}"
$ADB root >/dev/null 2>&1; sleep 3; $ADB wait-for-device
APK="$1/new.apk"; [ "$MODE" = old ] && APK="$1/old.apk"; $ADB install -r "$APK" || exit 1
host(){ ps -eo rss,comm --sort=-rss | awk '/qemu/{printf "emulator %d MB, ",$1/1024; exit}'; free -m | awk '/Mem:/{print "machine has " $7 " MB left"}'; }
mem(){ $ADB shell dumpsys meminfo 2>/dev/null | tr -d '\r' | sed -n '/Total PSS by process/,/^$/p' | grep -E "claymash|webview|sandboxed" | head -6; $ADB shell dumpsys meminfo $PKG 2>/dev/null | tr -d '\r' | grep -E "TOTAL PSS|GL mtrack|EGL mtrack" | head -4; $ADB shell cat /proc/meminfo | tr -d '\r' | grep -E "MemTotal|MemAvailable" | tr '\n' ' '; echo; }
[ "$MODE" = large ] && { $ADB shell settings put system font_scale 1.3; sleep 14; }
echo "before"; host
for i in $(seq "$N"); do
  $ADB logcat -c; $ADB shell am force-stop $PKG; sleep 3; timeout 70 $ADB shell am start -W -n $PKG/.MainActivity | tr -d '\r' | grep -E "Status|TotalTime"; sleep 26
  echo "== start $i, $MODE"; host; mem; $ADB exec-out screencap -p > "$OUT/$MODE-$i.png" 2>/dev/null; $ADB logcat -d 2>/dev/null > "$OUT/$MODE-$i.log"; grep -iE "Fatal signal|FATAL EXC|has died|lowmemorykiller|OutOfMemory|GL_OUT|context lost|CONTEXT_LOST" "$OUT/$MODE-$i.log" | tail -8 | cut -c1-220
  [ "$($ADB get-state 2>/dev/null)" = device ] || { echo "the emulator is gone after start $i"; host; exit 0; }
done
echo "still alive after $N starts"
