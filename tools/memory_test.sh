#!/usr/bin/env bash
# How much memory does the app take on a phone, and does it give it back? Starts it again and again on an emulator and writes down what the phone and the machine around it say.
# usage: tools/memory_test.sh <folder with <name>.apk in it> <name>-normal|<name>-large [folder for pictures and logs] [starts]   (large: the phone's letters at 130%)
set -uo pipefail
PKG=com.claymash.game; MODE="$2"; OUT="${3:-memory}"; N="${4:-6}"; mkdir -p "$OUT"; ADB="timeout 40 ${ADB:-adb}"
timeout 20 adb root >/dev/null 2>&1; sleep 3; timeout 60 adb wait-for-device
APK="$1/${MODE%%-*}.apk"; timeout 120 adb install -r "$APK" || exit 1
host(){ ps -eo rss,comm --sort=-rss | awk '/qemu/{printf "emulator %d MB, ",$1/1024; exit}'; free -m | awk '/Mem:/{print "machine has " $7 " MB left"}'; }
mem(){ $ADB shell dumpsys meminfo 2>/dev/null | tr -d '\r' | sed -n '/Total PSS by process/,/^$/p' | grep -E "claymash|webview|sandboxed" | head -6; $ADB shell dumpsys meminfo $PKG 2>/dev/null | tr -d '\r' | grep -E "TOTAL PSS|GL mtrack|EGL mtrack" | head -4; $ADB shell cat /proc/meminfo | tr -d '\r' | grep -E "MemTotal|MemAvailable" | tr '\n' ' '; echo; }
case "$MODE" in *-large)  $ADB shell settings put system font_scale 1.3; sleep 14;; esac
echo "before"; host
for i in $(seq "$N"); do
  $ADB logcat -c; $ADB shell am force-stop $PKG; sleep 3; $ADB shell am start -W -n $PKG/.MainActivity | tr -d '\r' | grep -E "Status|TotalTime"; sleep 26
  echo "== start $i, $MODE"; host; mem; $ADB exec-out screencap -p > "$OUT/$MODE-$i.png" 2>/dev/null; $ADB logcat -d 2>/dev/null > "$OUT/$MODE-$i.log"; grep -iE "chromium|WebGL|gralloc|EGL_|GLES|SurfaceFlinger.*(crash|died)|font" "$OUT/$MODE-$i.log" | tail -6 | cut -c1-200; grep -iE "Fatal signal|FATAL EXC|has died|lowmemorykiller|OutOfMemory|GL_OUT|context lost|CONTEXT_LOST" "$OUT/$MODE-$i.log" | tail -8 | cut -c1-220
  [ "$($ADB get-state 2>/dev/null)" = device ] || { echo "the emulator is gone after start $i"; host; ps aux | grep -c "[q]emu-system"; sudo dmesg | tail -8; ls -la /tmp/android* 2>/dev/null | head; exit 0; }
done
echo "still alive after $N starts"
