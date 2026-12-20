# Vignette

A photo editor that runs in the browser, on phones and desktop. Photos stay on your device; nothing is uploaded.

Live: https://generalgunfire.github.io/Cube/

The app lives in `public/vignette/` and is served as-is; the site root redirects to it. Fonts are bundled. GitHub Pages cannot send the COOP/COEP headers that the WebAssembly RAW decoder's threads need, so `coi-sw.js` adds them with a service worker (the page reloads once on first visit).

```
npm install
npm run dev      # local dev server
npm run build    # outputs dist/
npm run preview  # serve the build
```

Every push to `main` is built and deployed by `.github/workflows/pages.yml`.
