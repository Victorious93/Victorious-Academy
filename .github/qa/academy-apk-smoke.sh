#!/usr/bin/env bash
set -euo pipefail
APK=/tmp/va-smoke/app-release.apk
PKG=framework.victorious.networking.v2
adb shell cmd connectivity airplane-mode enable
adb shell svc wifi disable
adb install "$APK" | grep -F Success
adb logcat -c
adb shell am start -W -n "$PKG/framework.victorious.networking.MainActivity" | tee /tmp/va-start
grep -F 'Status: ok' /tmp/va-start
find_ui() {
  local label=$1 mode=${2:-text} xy=""
  for i in {1..12}; do
    if timeout 12 adb shell uiautomator dump /sdcard/va-ui.xml >/dev/null 2>&1 &&
        adb shell cat /sdcard/va-ui.xml > /tmp/va-ui.xml; then
      xy=$(python3 - "$label" <<'PY'
import re
import sys
import xml.etree.ElementTree as ET
label = sys.argv[1].lower()
try:
    root = ET.parse('/tmp/va-ui.xml')
except ET.ParseError:
    raise SystemExit
for n in root.iter('node'):
    a = n.attrib
    if not any(label in a.get(k, '').lower() for k in ('text', 'content-desc')):
        continue
    b = list(map(int, re.findall(r'\d+', a.get('bounds',''))))
    if len(b) == 4 and b[2] > b[0] and b[3] > b[1]:
        print((b[0]+b[2])//2, (b[1]+b[3])//2)
        break
PY
)
      if [[ -n "$xy" ]]; then
        printf 'Found %s\n' "$label"
        if [[ "$mode" == tap ]]; then
          read -r x y <<< "$xy"
          adb shell input tap "$x" "$y"
        fi
        return 0
      fi
    fi
    sleep 1
  done
  python3 -c "import xml.etree.ElementTree as E; print([(n.get('text'), n.get('content-desc')) for n in E.parse('/tmp/va-ui.xml').iter('node') if n.get('text') or n.get('content-desc')])" || true
  adb logcat -d -b crash | tail -100
  echo "Missing UI: $label" >&2
  return 1
}
find_ui 'Understand the network'
find_ui 'Toggle course navigation' tap
find_ui 'Practice labs' tap
find_ui 'Diagnose a status LED' tap
find_ui 'LED on'
find_ui 'Return path connected' tap
find_ui '0.0 mA'
find_ui 'LED off'
test "$(adb shell settings get global airplane_mode_on | tr -d '\r')" = 1
if adb logcat -d -b crash | grep -F "Process: $PKG,"; then exit 1; fi
echo "VERIFIED: exact APK launched offline and LED switched from on to zero current"
