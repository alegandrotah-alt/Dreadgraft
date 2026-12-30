#!/usr/bin/env bash
# On an Android device or emulator with root: installs the old app, starts it, puts the new one over it and looks whether the player's game is still the same one.
# Then it empties the page's own storage and looks whether the game comes back from Android's copy. The last picture shows the app with large letters.
# usage: tools/update_test.sh old.apk new.apk [folder for pictures]
set -uo pipefail
PKG=com.claymash.game; DATA=/data/data/$PKG; KEPT=$DATA/shared_prefs/keep.xml; OUT="${3:-update-test}"; WAIT="${WAIT:-90}"; mkdir -p "$OUT"
ADB="${ADB:-adb}"; $ADB root >/dev/null 2>&1; sleep 3; $ADB wait-for-device
born(){ $ADB shell cat $KEPT 2>/dev/null | tr -d '\r' | sed -nE 's/.*born&quot;:([0-9]+).*/\1/p' | head -1; }
build(){ $ADB shell cat $KEPT 2>/dev/null | tr -d '\r' | sed -nE 's/.*name="build">([0-9]+)<.*/\1/p' | head -1; }
start(){ $ADB shell am start -W -n $PKG/.MainActivity >/dev/null; }
# in how many places the page's own storage holds something (a number, never the exit code: cat complains when there is no .ldb yet, and pipefail hands that on)
page(){ $ADB shell "cat '$DATA/app_webview/Default/Local Storage/leveldb/'*.log '$DATA/app_webview/Default/Local Storage/leveldb/'*.ldb 2>/dev/null" | tr -d '\0' | grep -ac "$1"; }
until_(){ for _ in $(seq "$WAIT"); do if eval "$1"; then return 0; fi; sleep 2; done; return 1; }
pic(){ $ADB exec-out screencap -p > "$OUT/$1.png" 2>/dev/null || true; }
die(){ pic failed; $ADB logcat -d 2>/dev/null | tail -400 > "$OUT/log.txt"; echo "::error::$1"; exit 1; }
$ADB uninstall $PKG >/dev/null 2>&1
$ADB install -r "$1" || die "The old app can't be installed."
start; until_ '[ -n "$(born)" ]' || die "The old app started, but kept no game."
sleep 6; a=$(born); ab=$(build); pic 1-old-app; echo "old app: build ${ab:-?}, game $a"
$ADB install -r "$2" || die "The new app can't go over the old one."
[ "$(born)" = "$a" ] || die "Installing the new app threw the game away."
start; sleep 10; until_ '[ -n "$(born)" ]' || die "The new app kept no game."
b=$(born); bb=$(build); pic 2-new-app; echo "new app: build ${bb:-?}, game $b"
[ "$a" = "$b" ] || die "The new app started another game."
$ADB shell am force-stop $PKG; $ADB shell rm -rf $DATA/app_webview; start; sleep 14; until_ '[ -n "$(born)" ]' || die "Nothing came back."
c=$(born); pic 3-page-emptied; echo "after the page lost everything: game $c"
[ "$a" = "$c" ] || die "A new game went over the one Android kept."
until_ '[ "$(page "born.:$a")" -gt 0 ]' || die "Android's copy didn't bring the game back."
echo "Progress survives the update, and an emptied page too."
# the owner of the phone may have set large letters: a picture to look at, nothing that could stop a release.
# The phone's own home screen starts anew with them and lay in front of the game in builds 10 and 12, however long one waits: so look who is in front, and start the game again if it isn't.
# tools/letters_test.sh looks closer
front(){ [[ "$($ADB shell dumpsys activity activities 2>/dev/null | tr -d '\r' | grep ResumedActivity | head -1)" == *"$PKG/"* ]]; }
ADB="timeout 40 $ADB"; $ADB shell am force-stop $PKG; $ADB shell settings put system font_scale 1.3; sleep 10
for _ in 1 2 3 4; do start; sleep 16; if front; then break; fi; [ "$($ADB get-state 2>/dev/null)" = device ] || { echo "The emulator went down: no picture with large letters."; break; }; echo "something lies in front of the game: once more"; done
pic 4-large-letters; $ADB shell settings put system font_scale 1.0
exit 0 # whatever happened to the picture
