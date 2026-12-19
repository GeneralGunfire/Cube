# Six Apps, One Cube

A mobile-first website: a draggable 3D cube whose six faces are small working apps (Write, Twist, Draw, Clock, Beat, Mines). Tap a face and the app opens flat and full screen; the bottom dock jumps between apps.

Live: https://generalgunfire.github.io/Cube/

Single file, no build step, no dependencies: open `index.html` or host it anywhere static (GitHub Pages works).

- Cube: CSS 3D transforms, drag + fling + snap to face
- Navigation: dock, Back button, and the browser/Android back button (each app has a `#hash` link, e.g. `/#beat`)
- Apps keep their state in localStorage (notes, drawing, beat pattern, tempo, sound setting)
- Sound: Web Audio synth, no samples
- Only network use: Google Fonts (Fraunces, Space Grotesk), with system-font fallbacks
