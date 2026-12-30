# Draw & Relax

[**Try the live demo**](https://oxana88.github.io/draw-relax/) · [Browse the tests](tests/check.cjs) · [View CI runs](https://github.com/Oxana88/draw-relax/actions/workflows/ci.yml)

Draw & Relax is a small **vanilla JavaScript** drawing app for taking a quiet break. It gives you a simple way to shift your attention away from anxious thoughts and toward the movement of your hand, changing colors, and ambient sounds.

Pick a brush and draw a slow curve. A trail of glowing pixels follows your hand, then settles into the color you chose. Trace the curve again with the transparent brush and watch it disappear.

## Screenshots

### Desktop · 1440 × 800

[![A yellow sun above layered pixel waves, with a glowing trail and all ten brushes visible](docs/media/desktop.webp)](docs/media/desktop.webp)

### Mobile · 375 × 812

<a href="docs/media/relax.png"><img src="docs/media/relax.webp" width="320" alt="Mobile layout"></a>

## Drawing and sound

- Drag with the left mouse button, a finger, or a stylus. Hovering leaves the canvas untouched.
- Select a color to start its looping sound. Switching brushes changes the sound while earlier strokes keep their original colors.
- Use **dzen** to silence playback and erase only the cells you cross. Its temporary glow fades completely.
- Drag the volume slider or tap the speaker to mute and restore the previous level.

| Brush  | Ambient sound                 | Availability          |
| ------ | ----------------------------- | --------------------- |
| dzen   | Silence                       | All screens           |
| blue   | Flowing water                 | All screens           |
| lime   | Forest birds                  | All screens           |
| pink   | Ocean waves and seagulls      | All screens           |
| orange | Crackling fireplace           | All screens           |
| violet | Night insects and gentle rain | All screens           |
| snow   | Footsteps in snow             | Above 1350 CSS pixels |
| lives  | Wind through leaves and grass | Above 1350 CSS pixels |
| sun    | Metal and bamboo wind chimes  | Above 1350 CSS pixels |
| dark   | Oars moving through water     | Above 1350 CSS pixels |

## How it works

The app uses **HTML5, CSS, and vanilla JavaScript**. It runs directly in the browser without a framework, bundler, or runtime dependencies.

- **Canvas 2D** stores settled pixels on an offscreen canvas. The visible canvas draws the temporary glow on top. The animation loop stops when the last trail fades.
- **Pointer Events** handle mouse, touch, and pen input. Interpolation fills gaps between pointer samples during fast strokes.
- **CSS Grid and ResizeObserver** adapt the controls and drawing area to the viewport while keeping cells square.
- **HTML audio and the Web Audio API** handle looping playback and volume. Audio files load on demand, so the initial page load skips all nine tracks.

Drawings live in memory. Refreshing clears the canvas. When the window becomes much smaller, adjacent pixels may merge.

## Run locally

Open [index.html](index.html) in a browser. For the full audio controls on mobile, use the HTTPS demo. No build step is required.

## Automated tests

The [Playwright test suite](tests/check.cjs) runs in Chromium using Node.js assertions. It covers the following behaviors.

| Area              | What the suite checks                                                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Responsive layout | Controls fit the viewport, the 375 px palette has two rows, and the brush count changes from six to ten between 1350 and 1351 px.                         |
| Drawing           | Hovering, a stationary click, and right-button movement leave the canvas unchanged. Left-button dragging, simulated touch, and pen input produce strokes. |
| Trail and eraser  | The glow fades into the original brush color even after a brush switch. Retracing the stroke with dzen restores the blank canvas.                         |
| Resizing          | A drawing remains visible and cells stay square as the viewport changes.                                                                                  |
| Audio             | No MP3 is requested at startup. All nine tracks start playing. The suite also checks mute, volume restoration, and silence in eraser mode.                |

### Run the suite

With Node.js 22 and npm installed, run these commands from the repository root.

```sh
npm ci
npm run browser
npm test
```

[GitHub Actions](.github/workflows/ci.yml) checks JavaScript syntax and runs the browser suite on pushes and pull requests. You can also start a run manually. Touch and pen input are simulated in Chromium. Physical device testing remains a separate check.

## Audio and image credits

The app uses media available for free reuse under the terms below. [AUDIO.txt](AUDIO.txt) lists the source recordings and background image.

- **Sound effects** come from Freesound recordings listed as [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) in Openverse. They were edited, looped, and mixed for this app. CC0 allows copying, modification, and commercial reuse without attribution.
- **Background photograph** comes from [Unsplash](https://images.unsplash.com/photo-1641221606055-1e6db3215f13?w=1200&q=80). The [Unsplash License](https://unsplash.com/license) permits free personal and commercial use, including modification. It restricts selling substantially unmodified copies and compiling images into a competing service.
- **Screenshots** were captured from the running application in Chromium and include the same background photograph.
