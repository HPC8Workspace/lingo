set -u
export ANDROID_AVD_HOME="$RUNNER_TEMP/avd"; mkdir -p "$ANDROID_AVD_HOME"
bin="$ANDROID_HOME/cmdline-tools/latest/bin"; adb="$ANDROID_HOME/platform-tools/adb"; o=$PWD/out
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
ks="$RUNNER_TEMP/throwaway.p12"
keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$ks" -storepass throwaway -alias t -keyalg RSA -keysize 2048 -validity 2 -dname "CN=throwaway"
java -jar "$RUNNER_TEMP/bundletool.jar" build-apks --mode=universal --bundle out/LingoTown-unsigned.aab --output "$RUNNER_TEMP/u.apks" --ks "$ks" --ks-key-alias t --ks-pass pass:throwaway --key-pass pass:throwaway
unzip -qo "$RUNNER_TEMP/u.apks" universal.apk -d "$RUNNER_TEMP"
n=phone36; image="system-images;android-36;google_apis;x86_64"
"$bin/sdkmanager" --install "$image" emulator platform-tools >/dev/null
echo no | "$bin/avdmanager" create avd --force -n "$n" -k "$image" -d pixel_6 >/dev/null
"$ANDROID_HOME/emulator/emulator" -avd "$n" -no-window -no-audio -no-boot-anim -no-snapshot -memory 4096 -cores 4 -gpu swangle_indirect >"$o/emulator.log" 2>&1 &
a() { timeout 60 "$adb" "$@"; }
shot() { a exec-out screencap -p >"$o/$1.png"; }
timeout 300 "$adb" wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
# half the pixels, same layout: the emulator draws with the CPU only
a shell wm size 540x1200; a shell wm density 210
for k in window_animation_scale transition_animation_scale animator_duration_scale; do a shell settings put global $k 0; done
a shell settings put secure immersive_mode_confirmations confirmed
a shell settings put system accelerometer_rotation 0
timeout 120 "$adb" install "$RUNNER_TEMP/universal.apk"
sleep 75; a logcat -c; a shell uptime
a shell am start -W -n th.lingotown.adventure/.TownActivity; sleep 25; shot 1-start
a shell input tap 270 521; sleep 3; a shell input text Nok; sleep 3; shot 2-typed
a shell input keyevent KEYCODE_BACK; sleep 3
a shell input tap 270 1082; sleep 5; shot 3-offer
a shell input keyevent KEYCODE_BACK; sleep 4; shot 4-town
a shell uptime
a shell settings put system user_rotation 1; sleep 15; shot 5-landscape
a shell settings put system user_rotation 0; sleep 12; shot 6-portrait
a shell am force-stop th.lingotown.adventure; sleep 2
a shell am start -W -n th.lingotown.adventure/.TownActivity; sleep 15; shot 7-reopened
a shell cmd uimode night yes; sleep 12; shot 8-night
a shell input keyevent KEYCODE_BACK; sleep 4; shot 9-back
a shell dumpsys activity activities | grep -m3 -E "topResumedActivity|ResumedActivity" 
a shell dumpsys meminfo th.lingotown.adventure >"$o/mem.txt"; a shell dumpsys meminfo | grep -iE "webview|lingotown|sandboxed" | head -8 >>"$o/mem.txt"
a logcat -d | grep -E "FATAL EXCEPTION|ANR in|Skipped|ActivityManager: (Start|Kill)|wm_|lingotown" | grep -v "^$" >"$o/log.txt"
grep -E "FATAL EXCEPTION|ANR in" "$o/log.txt" || echo "no crash, no ANR"
exit 0
