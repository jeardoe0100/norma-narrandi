#!/bin/sh
# Copies the test scripts where they expect to be and installs what they need.
set -e
T=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude/srv /home/claude/shots
cp "$T"/*.py "$T"/*.js "$T"/bar.png /home/claude/
mv /home/claude/dev.js /home/claude/t.js /home/claude/srv/
cd /home/claude/srv && [ -f package.json ] || npm init -y >/dev/null
npm i redis@4 @zxing/library@0.21.3 >/dev/null
pip install --break-system-packages playwright >/dev/null 2>&1 || true
python3 -m playwright install chromium >/dev/null 2>&1 || true
ffmpeg -y -loglevel error -loop 1 -i /home/claude/bar.png -t 2 -r 10 -pix_fmt yuv420p /home/claude/bar.y4m
cd /home/claude && node sample.js && node sam.js
echo "ready"
