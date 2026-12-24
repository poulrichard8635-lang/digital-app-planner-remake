# Daybloom Life Planner

An all-in-one planner web app: day schedule, tasks, goals, money, habits, mood check-ins and people. It runs in the browser, works offline and saves entries on the device. No server, no accounts.

## Files
- `app.js`, `pages.js`, `main.js`, `style.css`: the app
- `build.py`: joins them into `index.html`
- `pack.py`: the hostable web version and the buyer's computer version
- `media.js`: listing images and the buyer guide PDF
- `video/`: walkthrough video recorder and renderer
- `sell/`: listing text and publishing steps
- `test/smoke.js`: opens every page at desktop and phone size

## Build
Needs Python with Pillow, Node with Playwright (and its Chromium), and ffmpeg.

```sh
python3 build.py          # index.html
node test/smoke.js
python3 pack.py           # sell/web, sell/buyer
node media.js             # sell/images, start-here PDF (uses port 8765)

mkdir -p /tmp/frames
node video/capture.js /tmp/frames
python3 video/render.py /tmp/frames video/Daybloom-walkthrough-30s.mp4 30
python3 video/render.py /tmp/frames video/Daybloom-etsy-15s.mp4 14.9 capture,day,mood,goals
```

Copyright: all rights reserved.
