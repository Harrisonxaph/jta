# jta

## Barkside Bay

[Play in your browser](https://harrisonxaph.github.io/jta/) on a phone or computer with WebGL 2. Explore the waterfront as a Jack Russell and find all 12 golden bones.

![Barkside Bay](Barkside.jpg)

Use WASD or the arrow keys to walk or drive. Hold Shift to run. Press E near the car to get in and stop before pressing E to exit. Space applies the handbrake. Drag to look around, C changes camera distance, H shows help and R resets your position.

### Development

With Node.js 22 installed, run `npm ci` and then `npm run build` to rebuild the standalone HTML from `game.js` , `town.js`, `people.js` and the `page` template.

### Phone controls

Use the left stick to walk or steer. Hold Run while walking. Tap Enter car, hold Gas to drive, use Rev to brake and reverse, and hold Drift for tighter slides. Stop to exit. Swipe the scene to look around. Cam changes the zoom and Reset brings you back to Ocean Drive.

Drive from the ferry pier to Fountain Park, explore Rose Lane and Shell Lane, or take Market Street to Clock Square. Pedestrians can be knocked over and get back up.

### Tests

Run `npm test` to check pedestrian collisions and recovery. Run `node phone.cjs` on Linux with Chromium installed at /usr/bin/chromium to check touch interactions in portrait and landscape.
