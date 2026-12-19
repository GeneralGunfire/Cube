# Cube Hub

A small Vite site with three apps behind a landing page with three buttons.

- **Cube** (`/cube/`): a draggable 3D cube whose faces are six tiny apps (Write, Twist, Draw, Clock, Beat, Mines). Single dependency-free file.
- **Vignette** (`/vignette/`): a professional photo editor with a WebAssembly RAW decoder. Lives in `public/vignette/` and is served as-is. Fonts are bundled. GitHub Pages cannot send the COOP/COEP headers that WASM threads need, so `coi-sw.js` adds them with a service worker (the page reloads once on first visit). Vite's dev and preview servers send the headers directly.
- **Neon Deck** (`/deck/`): a two-deck DJ mixer using Web Audio. Built-in synthesised loops or your own audio files, 3-band EQ, filter, pitch, crossfader and a visualiser. Press "Start audio" first.

## Develop

```
npm install
npm run dev      # local dev server
npm run build    # outputs dist/
npm run preview  # serve the build
```

## Deploy

`.github/workflows/pages.yml` builds and deploys to GitHub Pages on every push to `main`. In the repo settings, set Pages > Source to **GitHub Actions**. Live: https://generalgunfire.github.io/Cube/
