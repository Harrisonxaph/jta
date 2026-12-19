# jta

## Barkside Bay

[Play in your browser](https://harrisonxaph.github.io/jta/) on a phone or computer with WebGL 2. Explore the waterfront as a Jack Russell and find all 12 golden bones.

![Barkside Bay](Barkside.jpg)

Use WASD or the arrow keys to walk or drive. Hold Shift to run. Press E near the car to get in and stop before pressing E to exit. Space applies the handbrake. Drag to look around, C changes camera distance, H shows help and R resets your position.

### Development

With Node.js 22 installed, run `npm ci` and then `npm run build` to rebuild the standalone HTML from `game.js`, the imported modules and the `page` template.

### Phone controls

Use the left stick to walk or steer. Hold Run while walking. Tap Enter car, hold Gas to drive, use Rev to brake and reverse, and hold Drift for tighter slides. Stop to exit. Swipe the scene to look around. Cam changes the zoom and Reset brings you back to Ocean Drive.

Drive from the ferry pier to Fountain Park, explore Rose Lane and Shell Lane, or take Market Street to Clock Square. Pedestrians can be knocked over and get back up.

### Tests

Run `npm test` to check pedestrian collisions and recovery. Run `node phone.cjs` on Linux with Chromium installed at /usr/bin/chromium to check touch interactions in portrait and landscape.

### On foot and police chases

Tap Punch (F) to hit the nearest pedestrian within reach. Tap Shoot (G) to fire at the pedestrian marked by the ring. Drag the camera to aim. The ring turns yellow at close range. Hold either control to repeat. Pedestrians tumble and recover, and bystanders scatter.

Hitting pedestrians on foot or with the convertible brings a police cruiser. The flashing minimap dot tracks its position. More stars increase its pursuit speed. Get some distance or duck behind buildings until the stars clear. Stay too close at low speed and the police send you back to Ocean Drive. You keep your bones.

### Across the bay

Three bridges connect the old town to a second island. Try Sunset Bridge at the east end of Pier Street to reach Wonder Pier. Tap the minimap or Jobs, or press M, to pause and see both islands. Choose a job or tap a road for a custom route. Follow the purple line to the yellow marker.

Walk up to traffic or a parked car and tap the prompt or press E. Hijacking an occupied car brings the police. Your old car stays where you left it. The Roadster, Comet, Ranger, Viper and Cab have different acceleration, steering and grip. Green dots mark parked cars.

Nine repeatable jobs pay cash. The bank getaway requires losing the police, and Hot Wheels requires a Comet. Bones pay $50 each. Use the Jobs garage for a free respray or a $400 turbo. Cash, job checkmarks and the upgrade are saved in local browser storage when available.

### After dark

In Jobs, tap Day to cycle through Sunset, Night, Cycle and daylight. Tap Muted to choose Sound or Radio 88. The engine responds to speed, and the original synth loop plays in the car in radio mode. Three stars bring a police helicopter.

Orange strips on the map are stunt jumps. Line up at speed from either direction. Earn distance bonuses for landing jumps and finishing drifts without stopping.

### Airport and flight

Drive north along Ocean Drive and follow Gull Causeway to Barkside International. The east entrance connects to Pacific Highway. Try Red-eye Run for a runway sprint or Airport Fare for a taxi job. Bring the Cab to a stop at the ferry pier to pick up the passenger, then again at the terminal.

The orange H marks your helicopter. Walk to the outer end of Ferry Pier, board with E or the on-screen prompt and wait for automatic takeoff. Steer with the stick or WASD, release to hover and drag to turn the camera. Tap Land or press E above a clear road, runway or the launch pad. Reset returns the helicopter to the pier. Skyline Sprint is a timed aerial ring course.

### Vehicle exports

Start Export Order in Jobs. Approach an occupied vehicle on foot and press E or tap Hijack. Shake off the pursuit, then come to a stop inside the delivery marker at Bay Exports. You receive a Roadster and up to $1,150 depending on model and condition. The buyer only accepts vehicles taken from traffic.

Hard collisions reduce acceleration and resale value. The bar under your speed shows remaining condition. Repair your current vehicle for $75 in Jobs.

### Verification

Run `npm test` for the vehicle, pedestrian, combat, route, pursuit, job and jump simulations. The optional Chromium scripts use Playwright with the Linux Chromium executable. Run `node stick.cjs` to test multi-touch gestures and `node bay-test.cjs` to check flight, vehicle switching and trading. The latter uses test-only positioning and clock shortcuts.
