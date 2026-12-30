# Draw & relax

A responsive pixel canvas for drawing with a mouse, finger or stylus. A multicolored glow fades into the selected color. The transparent dzen brush erases pixels and stops playback.

Six brushes are available by default. Above 1350 CSS pixels, four additional brushes offer snow, wind, chimes and rowing sounds. Use the speaker button to mute or restore the previous volume.

## Run

Open index.html or serve this directory over HTTPS for Web Audio volume control. No production build is needed. Keep sky.jpg and audio/ alongside the HTML, CSS and JavaScript files. See AUDIO.txt for recording credits.

## Browser tests

Use Node.js 22 and npm. Run each command from the repository root.

~~~sh
npm ci
npm run browser
npm test
~~~

The Playwright suite checks responsive layout, input, fading trails, erasing, audio playback and volume controls in Chromium. GitHub Actions runs the checks on pushes and pull requests.

## Implementation

Canvas 2D, Pointer Events, ResizeObserver, requestAnimationFrame and Web Audio. The drawing is stored in memory and clears on reload.
