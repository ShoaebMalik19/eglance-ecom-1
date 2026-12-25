# eGlance home page: living world

A plain HTML, CSS and JavaScript page with a real-time 3D scene. There is no build step.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from the folder won't work, because browsers block JavaScript modules there.

To put it online, serve this folder as it is with any static host.

## Files

- `index.html`, `style.css`: the words and layout
- `main.js`: scrolling, camera control and the text for the services
- `world.js`, `formations.js`, `shaders.js`, `art.js`: the 3D scene
- `hero-*.jpg`: the opening picture shown while the scene loads
- `still-w-*.jpg`, `still-t-*.jpg`: pictures of each section, used if the 3D scene can't draw
- `brands.webp`, `marketplaces.webp`: logos used in the scene
- `chair*`: the sample chair, rendered once and kept as pictures
- `three.*.min.js`: three.js 0.184.0 (MIT licence)

Add `#fps` to the address to see the live frame rate.

How it starts: `index.html` puts up the loader, `main.js` lifts it. `gather.js` fetches the pictures and has `layout.js` (a worker) place the cards; `masks.js` holds the lettering they form. Files ending in `-s` are the half-size pictures phones use. `urbanist.woff2` is the Urbanist font (SIL Open Font License).
