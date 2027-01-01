set -u
export ANDROID_AVD_HOME="$RUNNER_TEMP/avd"; mkdir -p "$ANDROID_AVD_HOME"
bin="$ANDROID_HOME/cmdline-tools/latest/bin"; adb="$ANDROID_HOME/platform-tools/adb"; o=$PWD/out
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
ks="$RUNNER_TEMP/throwaway.p12"
keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$ks" -storepass throwaway -alias t -keyalg RSA -keysize 2048 -validity 2 -dname "CN=throwaway"
java -jar "$RUNNER_TEMP/bundletool.jar" build-apks --mode=universal --bundle out/LingoTown-unsigned.aab --output "$RUNNER_TEMP/u.apks" --ks "$ks" --ks-key-alias t --ks-pass pass:throwaway --key-pass pass:throwaway
unzip -qo "$RUNNER_TEMP/u.apks" universal.apk -d "$RUNNER_TEMP"
try() { # name api gpu extra...
 n=$1; api=$2; gpu=$3; shift 3
 image="system-images;android-$api;google_apis;x86_64"
 "$bin/sdkmanager" --install "$image" emulator platform-tools >/dev/null
 echo no | "$bin/avdmanager" create avd --force -n "$n" -k "$image" -d pixel_6 >/dev/null
 "$ANDROID_HOME/emulator/emulator" -avd "$n" -no-window -no-audio -no-boot-anim -no-snapshot -memory 4096 -cores 4 -gpu "$gpu" "$@" >"$o/$n-emulator.log" 2>&1 &
 pid=$!
 timeout 300 "$adb" wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done' || { kill -9 $pid; return 1; }
 sleep 15
 "$adb" install "$RUNNER_TEMP/universal.apk" || { kill -9 $pid; return 1; }
 "$adb" logcat -c
 "$adb" shell am start -W -n th.lingotown.adventure/.TownActivity || "$adb" shell am start -W -n th.lingotown.adventure/th.lingotown.adventure.TownActivity
 for t in 10 20 20; do sleep $t; timeout 30 "$adb" exec-out screencap -p >"$o/$n-start.png"; done
 "$adb" shell pidof th.lingotown.adventure && up=1 || up=0
 timeout 30 "$adb" shell dumpsys meminfo th.lingotown.adventure >"$o/$n-mem.txt"
 timeout 20 "$adb" shell settings put system accelerometer_rotation 0
 timeout 20 "$adb" shell settings put system user_rotation 1; sleep 6
 timeout 30 "$adb" exec-out screencap -p >"$o/$n-landscape.png"
 timeout 20 "$adb" shell settings put system user_rotation 0; sleep 5
 timeout 20 "$adb" shell input keyevent KEYCODE_BACK; sleep 4
 timeout 30 "$adb" exec-out screencap -p >"$o/$n-back.png"
 timeout 30 "$adb" logcat -d >"$o/$n-log.txt"
 size=$(stat -c %s "$o/$n-start.png"); kill -9 $pid; sleep 3
 echo "$n up=$up start.png=$size"
 [ $up = 1 ] && [ "$size" -gt 50000 ]
}
try a36-swangle 36 swangle_indirect && exit 0
try a36-novulkan 36 swiftshader_indirect -feature -Vulkan && exit 0
try a35 35 swiftshader_indirect && exit 0
try a34 34 swiftshader_indirect && exit 0
exit 1
