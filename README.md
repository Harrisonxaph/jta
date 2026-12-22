# jta

## Grand Theft Terrier · Barkside Bay

[Play in your browser](https://jta-inky.vercel.app/) on a phone or computer with WebGL 2. No account is needed. Explore the waterfront as a Jack Russell and find all 12 golden bones.

![Barkside Bay](Barkside.jpg)

Use WASD or the arrow keys to walk or drive. Hold Shift to run. Press E near the car to get in and stop before pressing E to exit. Space applies the handbrake. Drag to look around, C changes camera distance, H shows help and R resets your position.

### 5.15 · Lose the tail

Stay uncaught for 25 seconds of active pursuit to clear all stars. More reports during the same chase do not reset the clock. Duck out of sight to escape sooner. The wanted display prioritises spike strips and imminent arrests over the countdown. On landscape phones, alerts stack below health and scent.

### 5.14 · iPhone refinements

Short landscape screens have separate space for speed, horn and phone controls. Balanced and Low skip extra high-refresh frames. Open the installed game online once to cache it for outages. If storage fills up, keep the game open and free space. The warning clears when pending saves are written. Closing the app before then can lose unsaved progress.

### 5.13 · Daily errands

Three errands a day, one for getting about, one for trouble and one for a hustle: fly 3 km, sound the horn 10 times, pick up $100 of loose cash, and twenty more that come round in turn. Phone → Errands lists today's three with your progress and what each pays.

An errand counts what you do after it appears, so yesterday's driving does not finish today's. When one is done a green dot shows on the phone button. Nothing is paid until you tap the errand on the phone, so it never interrupts a job, a chase or a round.

Collect all three in a day for a sweep bonus. The bonus starts at $100 and grows by $100 for each day in a row, up to $700 after a week. Miss a day and the streak starts again. Three new errands arrive at midnight by your own clock.

The rap sheet counts errands run, errand money and your longest streak. Each errand adds to your criminal rating, and a full sweep makes Bay News.

Run `node errands-test.cjs` for the tile, page, late-start, horn-count, badge, collect-once, sweep-bonus, streak, reload, new-day, missed-day and small-screen checks.

### 5.12 · Home Screen app

The game now runs as a full-screen app from the iPhone Home Screen. Open the site in Safari, tap Share, then Add to Home Screen. It gets its own icon of the terrier on the beach and the name Barkside Bay, and it opens with no address bar or toolbar. Phone → Settings shows the same tip at the top while you are still in Safari.

The picture runs edge to edge, and every control, the phone, the map and jobs menu and every other dialog keeps clear of the notch, the Dynamic Island and the home bar, held upright or on its side. Turning the phone re-fits the picture, and it is checked again a moment later because iOS can report the old size at first.

The screen stays awake while you play. Sound comes back after a call or a trip to another app, and your rap sheet is saved the moment you leave. Once the app has been opened one time with a connection it keeps its own copy of the game, so it also starts on a train or a plane. It always tries the site first, so new releases still arrive as soon as you are online.

Saves in the Home Screen app are separate from saves in Safari. That is how iOS treats every Home Screen app, so pick one and keep playing there.

Run `node fit-test.cjs` for the Home Screen tag, safe-area, phone and menu reach, re-fit, save-on-exit, install-tip, app-copy and offline-start checks.

### 5.11 · Dog Dash

Five sprint courses on foot. Look for a blue paw pad under a chequered flag: on the beach at Lighthouse Beach, in the Fish Market, by the big wheel at Wonder Pier, in Sunset Commons and on the Casino Strip. Step on the pad and the gates appear. The clock waits until you leave the pad, so line up first, then hold Shift or RUN and go.

Run through each blue ring in order. The gold ring is the finish, a faint ring shows the gate after next and a yellow arrow on the ground points the way when the next gate is off screen. The radar draws the rest of the course.

Each course has Bronze, Silver and Gold times. Medals pay $100, $250 and $600 the first time you earn them, and a Gold run pays all three at once. Your best time on every course is saved. Getting in a car, starting a job, wandering off or being collared ends the run, and the pads stay shut while the ZOOMIES cheat is on.

Phone → Hustles lists the five courses with your best time, the Gold time and a waypoint to each pad. Every medal adds to your criminal rating, and a new Gold makes Bay News.

Run `node dash-test.cjs` for the course, pad, clock, gate, medal, abandon, refusal, phone and saved-record checks.

### 5.10 · Lucky Bone

The slot machines along the back wall of the Lucky Star Casino now work. Walk up to them and the prompt changes to Play Lucky Bone. Pick a stake of $10, $50 or $200 and spin. On a keyboard, Space pulls the lever and E steps away.

Three alike pays from 4 times your stake for tennis balls up to 100 times for bones. Any pair returns at least your stake, and a pair of bones or sevens pays three times. The machine keeps a house edge: over time it pays back about 93 cents of every dollar, so it is a way to try your luck, not a way to get rich.

Everyone gets one free $50 spin each day. Phone → Hustles shows when it is waiting and sets a waypoint to the casino. Spins, money staked, money won and your biggest win are on the rap sheet, and a win of 20 times the stake or more makes Bay News.

Run `node slots-test.cjs` for the casino prompt, stake, free-spin, jackpot, keyboard and small-screen checks.

### 5.9 · Hail a Cab

Bay Cabs now take passengers. Open Phone → Taxi for nineteen ranks from Ocean Drive to Motorsport Park, each with the distance and the fare from where you stand. The meter starts at $20 and adds $5 for every 50 metres, so the longest ride on the map costs well under $200.

Tap a rank and the screen fades while the driver does the work. You are set down on the pavement beside the road, facing it, and the fare is taken on arrival. Your own car stays where you left it.

Drivers will not stop for a wanted dog, a dog in a vehicle, a dog in the sea or a dog in the middle of a job. A collar while the cab is pulling up cancels the ride at no charge. Rides and money spent are on the rap sheet, and a long ride can make Bay News.

Run `node hail-test.cjs` for the rank, fare, refusal, ride, cancelled-ride and saved-tally checks.

### 5.8 · Sausage Run

Six butcher’s stalls have opened along the pavements, each with a string of sausages hanging at the front. Walk up to one and press PUNCH, or F on a keyboard, to snatch the string. The butcher shouts, the police are called at once and you start with two stars.

The pack is waiting somewhere between 170 and 400 metres away, and you have 90 seconds to get there on foot, by car, by boat or by air. An orange ring marks the drop on the road and on the radar, and the pill at the top counts down. The fee is $200 plus $10 for every ten metres, so the far drops pay best. Arrive late and the sausages have gone cold. Get collared on the way and they are confiscated.

A robbed stall is sold out for four minutes, then restocks. Red dots on the radar are stalls with sausages, grey ones are sold out. Phone → Hustles shows the count, a waypoint to the nearest stocked stall and a way to drop a string you no longer want. Deliveries, money and strings snatched are on the rap sheet and add to your criminal rating.

Run `node snatch-test.cjs` for the stall, snatch, stars, delivery, cold, confiscated and restock checks.

### 5.7 · Trophy Cabinet

Thirty trophies are read straight from your rap sheet, so a save that has already driven 50 km or escaped ten pursuits has those waiting. They cover getting around, trouble, money, side hustles and collecting, from Walkies for 5 km on foot to Deep Pockets for $100,000 earned.

Meeting a goal never interrupts play. A gold dot appears on the phone button and the phone's first screen shows how many trophies are waiting. Open Phone → Stats to collect them one at a time or all together. Each pays between $100 and $2,000 and adds 50 points to your criminal rating. The cabinet below the checklist lists every open trophy with your progress, nearest first, and collected ones at the bottom.

Trophies count toward completion.

Run `node awards-test.cjs` for the badge, phone list, single and bulk collection and saved-shelf checks.

### 5.6 · Tin Can Alley

A fairground shooting row stands on the lawn in Sunset Commons, shown as a teal dot on the radar. Step on the yellow pad on foot and a 30-second round starts. Targets pop up along the counter a few at a time. A tin can is worth 1 point, a gold can 3, and the squeaky duck takes 3 away. Gold cans drop again quickly.

You pick a target by where you stand. Slide left and right behind the white rope and the sights settle on whatever is straight ahead, so line up with a can and keep clear of the duck. Shots only count from behind the rope. While the round runs, passers-by are never in the sights and can hits do not interest the police. A Fetch cannon round on the counter clears everything standing, and that does.

Every point pays $5. Bronze at 12 points, Silver at 21 and Gold at 30 each pay a bonus the first time you reach them: $150, $350 and $800. Your best card is saved, medals count toward completion and the best score adds to your criminal rating. Phone → Hustles sets a waypoint to the alley. Walking away or getting in a car abandons the round.

Rounds played, your best score and cans shot are on the rap sheet.

Run `node alley-test.cjs` for the site, pad, aim, scoring, medal, abandon and saved-record checks.

### 5.5 · Fast and Loud

Ten speed traps hang over the long straights, from Motor Mile to Motorsport Park. Each is a striped gantry with a yellow line painted across the road, shown as a yellow square on the radar. Cross the line at 80 km/h for Bronze, 110 for Silver or 140 for Gold. The camera flashes and pays $100, $250 and $600 the first time you reach each tier there, so going straight to Gold pays $950. Your best speed is kept for every camera. Gold at all ten pays a $4,000 bonus, counts toward completion and adds to your criminal rating. Phone → Hustles shows the nearest camera still short of Gold and sets a waypoint to it. Gold usually takes nitrous or a supercar.

Every car and bike has a horn. Tap HORN or press X and pedestrians within about 18 m run for the kerb, usually with something to say about it. Boats and aircraft have none.

Speed trap flashes, your fastest pass and horn blasts are on the rap sheet.

Run `node traps-test.cjs` for the gantry, reading, tier, jackpot, horn and saved-record checks.

### 5.4 · Bounty Board

Phone → Hustles → Take a bounty puts a marked red car on a road a few blocks away. It cruises until you get close, then runs for whichever street puts the most road between you. Ram it at speed, shoot it from the driving seat or land a Fetch cannon round on it before the 160-second clock runs out. Three rams, four bullets or one blast wreck it. The first purse is $600 and each claim adds $150, up to $3,000. Twelve named marks take turns in four different cars. A red diamond tracks the mark on the radar, and a job, a cab shift or a frenzy has to wait until the hunt is over.

Eleven treat carts stand on kerbs across the bay, shown as pink dots on the radar. Walk up hurt with $25 and your health is filled. Armour is not included, and nobody serves a car.

Bounties claimed and treats bought are on the rap sheet. Each bounty adds 80 points to your criminal rating, and Bay News reports every claim.

Run `node bounty-test.cjs` for the bounty board, chase, damage, purse and treat cart checks.

### 5.3 · Bark and Bite

Shoot from the driving seat. In a car or on a bike, tap FIRE or press G to fire at whoever the sight has picked out, up to 22 m away. Only the Sidearm and the Street SMG fire from a vehicle. With anything heavier equipped, the Sidearm fires and your ammo is kept. Boats and aircraft stay unarmed.

The Fetch cannon is the fifth weapon. It lobs an explosive tennis ball up to 34 m. The blast knocks down everyone within about 5 m, wrecks traffic beside it, can set buildings alight and raises your wanted level. Stand too close and it hurts you too. Buy rounds from Phone → Store for $450 a pack of four, up to 16. Press 5 to select it. The FETCH cheat and Scrap Heap frenzies fill it as well. It stays holstered in vehicles.

Phone → Stats now opens with a criminal rating. Jobs, money earned, escapes, wrecks, frenzies, lost balls and discoveries add points. Arrests, vet trips and cheats take points off. There are eight ranks from Lost Puppy to Legend of the Bay, and each new rank is announced on the street.

Run `node bite-test.cjs` for the drive-by, cannon, weapon wheel and rating checks.

### 5.2 · Secrets and Airwaves

Thirty lost tennis balls are hidden in quiet corners from Lighthouse Beach to Motorsport Park. They never show on the radar. A scent meter beside your health reads Faint, Warm or Hot as you close in. Each ball pays $100. Every fifth pays a bonus, every tenth also refills weapons, health and armour, and the last one pays $10,000. Phone → Hustles → Ask your nose names the district of the nearest ball. Found balls are saved and count towards completion.

The radio dial now has five stations: Radio 88, East FM, Howl 101, Low Tide and Kennel Klassics. Phone → Radio lets you pick one directly. On a keyboard, press N to step along the dial. The station name pops up when you change it on the street.

Bay News reports what you just did a few seconds later: escapes, arrests, frenzies, long cab shifts, big jumps, pile-ups and finished jobs. Phone → City keeps the last five headlines.

Run `node secrets-test.cjs` for the ball, scent, news, radio and save checks.

### 5.1 · Side Hustles

Hijack any Cab, then tap FARES or press B. Stop beside the waving passenger, drive to the drop-off before the meter runs out and stop again. A fare pays $20 plus 30 cents a metre, a tip for the seconds left and $10 for each fare in a row. Every fifth fare in a row adds $200. A battered cab loses the tip. Tap END, leave the cab or start a job to clock off. Phone → Hustles → Find a cab sets a waypoint to the nearest one.

Eight red chew-toy tokens start timed frenzies. Walk into a Scrap Heap token to receive every weapon and wreck vehicles against the clock. Drive through the others for Skittles, Sideways, Air Mail and Flat Out. The first win pays $400 and each later one pays $150 more. Beat all eight for a $2,000 bonus. Beaten tokens stay gone and count towards completion. Phone → Hustles lists every token with GPS.

Pink doughnut boxes sit beside eight streets and show as pink dots on the radar. Grab one while wanted to take one star off. A used box returns after two and a half minutes. Pedestrians you bowl over may drop a small wad of cash. Bystanders, officers and passengers now speak in short speech bubbles.

Run `node hustle-test.cjs` for the fare, frenzy, cash, bribe and phone checks.

### 5.0 · Street Legend

Finish a job and JOB DONE fills the screen with your pay. Miss the timer and you get JOB FAILED instead. Press J, or open the Phone and tap Retry, to start the last job again. The wanted meter now shows all five stars as outlines, so you can see how much trouble is left. Street names and vehicle names appear as you arrive. The first landing on each of the five stunt ramps pays $250.

Look for the pink Wag & Wax gantries on Ocean Drive, Neon Strip, Downtown, Casino Strip and Paradise Island. They are marked W on the map. Stop inside the ring for about two seconds. A clean car costs $40 and a damaged one $90, and both leave repaired in a new colour. With wanted stars the price is $150 plus $150 per star, and the booth only starts while no officer can see you. The stars are cleared when the spray finishes.

Open Phone → Stats for a completion percentage, a checklist and your lifetime numbers. Open Phone → Cheats and type a secret word. There are twelve: TREATS, GOODBOY, BADDOG, FETCH, VET, WALKIES, ZOOMIES, MOONBONE, BIGHEAD, THUNDER, MIDNIGHT and SQUIRREL. Words you have found stay on the list for one-tap reuse.

Running out of health now plays out in slow motion before you wake at Bay Hospital with a vet bill of 10% of your cash, capped at $250. An arrest ends at the lockup, and taking release costs 8% bail, capped at $200. Statistics are stored under a new `bay-stats` key. Existing saves are untouched.

Run `node legend-test.cjs` for the cheat, stats, respray, banner and hospital checks.

### 4.5 · Open Bay

Choose Phone → City → Sunset Commons to visit six new waterfront lawns and the football pitch. You can drive across the park, beach, gardens and fields. Buildings, trees, fixed poles, rocks and moored sailboats still block travel. Light scenery such as flowers and benches can be passed through. Traffic stays on its usual routes.

For an easy sea crossing, choose Phone → City → South Sands crossing and drive west between the palms. Every player vehicle has automatic floats. Stop in the bay and press E or tap Exit car to swim. Return to the side of your vehicle to get back in. The orange buoy line marks the outer edge. The sea covers a wider area for boats and jet skis too. Tap the map to set an offshore waypoint. Offshore routes show a direct bearing.

Run `node roam-test.cjs` to test the park, shore, swimming, reboarding and GPS buttons.

### 4.4 · Open Coast and the Pack

Walk west from Ocean Drive on either side of Ferry Pier. Both beaches are open on foot. The terrier leaves pawprints in the sand. Explore the lawns around Fountain Park and Clock Square, cut between cottages and market stalls, or follow the dirt paths at Windmill Farms. The radar is larger, includes a north marker and zooms closer on foot. Tap it for the full map.

In Phone → Empire, hire Ivy ($1,400) to cover the pack against rival crews. Hire the Ranger escort ($1,850) and drive eight metres to bring it into formation. It follows the route you drove and withdraws in tight spaces. The escort is a support vehicle and has no physical collisions. Toggle Ivy or park the escort in Empire. Hire Luna to enable automatic Court watch.

Ferry Pier Charters and Eastport Marina pay $160 and $345 respectively every two minutes of play. Buy Dock 9 through Property and visit the two display bays inside. Assign your favourite saved car to the first bay. The newest other car in your collection fills the second.

Run `node coast-test.cjs` for the walking, HUD, escort and headquarters checks.

### 4.3 · Cinematic jumps

Open Phone → Settings → Jump camera and select Cinematic. Approach the yellow arrows on East Quay at speed using the default chase view. The camera swings out and time slows in the air. Drag to take control. Jobs, police pursuits, alternate camera views and devices requesting reduced motion keep normal gameplay. Standard is the default.

Try Rain or Storm on Balanced or High to see tyre spray and tail-light reflections that brighten under braking. Cars lean into turns, settle after landings and pitch under braking. Watch the terrier glance around during a pursuit and flinch at lightning. Run `node cinema-test.cjs` to test the wet approach, launch and landing.

### 4.2 · Emergency response

Set a shop alight at Salt Market and watch from across the road. Bystanders run from fires and explosions. A Ridgeline crew approaches with flashing lights and a siren, then sprays neighbouring shops. Save the original building yourself. Fire and medical crews never complete the centre-shop rescue or demolition for you.

An ambulance can pick up an injured civilian on a reachable street. Follow the red and blue crosses on the radar and open Phone → City for the latest dispatch. One crew of each type can respond at once. These vehicles follow short scripted routes and cannot be driven or rammed.

Run `node emergency-test.cjs` to simulate both calls at the waterfront.

### 4.1 · Mobile controls and performance

Open Phone → Settings. Stick origin defaults to Fixed. Floating centres the stick at first contact inside the control area. Choose Fine for a longer steering throw, Normal for everyday driving or Quick for short swipes. Keep holding Gas while steering. Steering arrows remain available. The settings persist in this browser.

The radar caches nearby streets and refreshes moving markers at up to about 30 Hz (15 Hz on Low). Balanced limits shadow updates on touch devices. High keeps full-rate shadows. Run `node controls-test.cjs` to check two-finger driving, interruption and radar redraw counts in touch emulation.

### 4.0 · The Dogfather and Destructible City

Open Phone → Dogfather → A match at dawn. Follow the gold marker to Don Biscuit. Stop any car within 12 m of the burning middle shop for 2.4 seconds to spray it. Rebuilding is free during a rescue at that site. Eight chapters lead to three endings. Save Rusty in chapter six to unlock the ferry. Replay a season to collect permanent rewards. Completed chapters and city damage save in this browser.

Open Phone → City for routes, damage reports and rebuilding at 11 sites. Shoot a striped shop twice or ram it at speed. Fire spreads after five seconds and a building collapses after twelve. A nearby vehicle can explode and ignite more shops. Stop a Ridgeline nearby to fight fires outside the campaign. Ordinary buildings remain intact.

Run `node dogfather-test.cjs` for the touch journey and `npm test` for all story branches.

### 3.0 · Sunlit Shores

Open **Phone → Camera** or press **O**. Indoors, tap **Photo**. Gameplay pauses while composing a shot. Drag to orbit, use the sliders for zoom and height, and tap the subject name to switch between your terrier and a nearby vehicle. When travelling, the camera follows your current ride.

Tap **Natural** to cycle through Postcard, Cinema and Silver. The grid helps line up the horizon. **Save PNG** downloads the frame without the grid or controls, at the current rendering resolution. Choose Done or press Escape to return to the game.

![A terrier portrait saved with the in-game camera](Sunlit.png)

The update adds short coat fibres, separate walking and running strides, softer contact shadows, more detailed shopfronts and roads, cloud highlights and changes to how car paint catches the sky. The opening camera move ends on input and respects reduced motion.

In **Phone → Settings → Graphics**, Balanced adjusts rendering resolution over time. Low disables fur, dynamic shadows, extra ground shading and lamp flares. High allows a higher pixel density for photos.

### 2.5 · Combat and Response

Open **Phone → Dispatch** to choose a shift. Bring an undamaged vehicle to the first marker and stop to exchange it for your service vehicle. The clock starts on exchange. Finish at the starting station to collect your pay. Getting wanted, changing to a different model or running out of time ends the shift. You can retry from Dispatch.

| Shift | Objective | Pay |
| --- | --- | --- |
| Hot pursuit | Stay within 14 m of the red coupe for four consecutive seconds in the Interceptor. | $1,650 |
| Golden hour | Stop the ambulance within 5 m of each patient for two seconds. | $1,350 |
| Port inferno | Park the Ridgeline within 12 m of each blaze for three seconds. The water cannon aims automatically. | $1,900 |

When wanted, stop on land and select **Dispatch → Surrender**. Arrest and surrender both open Bay County Lockup. Take release to clear your stars or attempt the breakout. Use the arrows and Wait (Space on keyboard) to collect the key and reach the green exit within 20 turns. Red squares mark the next sweep. Escaping starts a two-star pursuit.

When armed or threatened, stand still beside a car, wall or intact barrier to crouch. The COVER indicator means incoming health and armour damage is reduced. Moving or attacking breaks cover. At three stars and above, the helicopter can spot you while you are exposed. The sight displays target distance. Selected glass shelters and timber fences break when shot or struck by a moving car.

### 2.4 · Motor Madness

Open **Phone → Garage → Motor Mile Motors**. Inspect 16 new vehicles or check the auction. The lot rotates every minute by the device clock. The price drops every ten seconds. Tap **Win auction** to purchase at the current price using in-game cash. Stop, repair damage and lose any wanted stars before buying. The selected vehicle replaces your current ride in place and becomes your saved starter.

The 30 road models include shared chassis with different body kits and handling. Look for parked models across the eastern districts. Try the Scrambler dirt bike, Wasp quad and Bigfoot monster truck, or race the Mirage at Motorsport Park.

- **Suspension** costs $200 per eligible model. Cycle Stock, Track for extra grip or Lifted for more body roll. Bikes and quads use fixed setups.
- **Burnouts** work from a standstill in cars and trucks. Hold Gas and Drift together, then release Drift to launch. On keyboard use W and Space. Cycle Cam or C to the bonnet view for a digital speed and gear display.
- **Skylark** is parked on Runway 09. Select its GPS entry in Garage, approach on foot and tap Fly. Takeoff is automatic. Steer to bank and use forward or back to change speed. Tap Return to airport or press E for a guided landing.
- **Ripple** is a jet ski. Choose Switch to jet ski in Garage while the speedboat is docked. Follow the anchor to board. The selection lasts for this play session.

### 2.3 · Beyond the Bay

Drive east along Pier Street through Eastport and cross the red bridge. Open **Phone → City** for directions to Barkshire Mountains, Metro City, Dusty Plains, Paradise Island, Smuggler’s Cove or Motorsport Park. You can also dock at Paradise Island by speedboat or land the helicopter on an open road.

Choose **Phone → Garage → Redline GP** for a $2,200 time trial. Cross the chequered line heading east to start the 48-second timer. Follow the gates around the grandstands and return to the start. The race is also available in Jobs.

### 2.2 · Criminal Empire

Open **Phone → Empire** and recruit Bruno for free. He tackles nearby rivals. Scroll to Lucky Star and pick a plan. You can play both endings on one save.

- **The velvet key** pays $4,200. Share the haul at Vinyl Vault to unlock Partners and permanently double court income to $150 per court every two minutes.
- **Crown jewels** pays $6,800. Expect a stronger police response and a longer escape over Sunset Bridge to earn Kingpin.
- **Pip** costs $650. Release steering and brakes on the westbound Pier Street getaway to let him drive. Steer or brake to take over.
- **Luna** costs $950. She fights beside Bruno. During a raid, send her from Empire to defend a court. She returns after two minutes.

Rivals can attack after four minutes of free roaming with owned turf. Follow the orange warning and defeat the raiders, then hold the ring on foot for two seconds. You have 100 seconds before the court changes hands. Jobs and shop robberies pause the countdown. Lost courts can be reclaimed.

Buy Motor Mile Motors or Neon Club in Empire for regular income. Open Property to decorate a home with a velvet lounge or arcade cabinet.

### 2.1.1 · Bumper contact

Hold Gas or W to nudge a parked car or traffic forward at up to 11.5 km/h. Pushing a queue is slower. Bikes push more slowly too. A hard hit still damages your ride. If the lead car reaches a wall, reverse and change direction. Displaced traffic yields briefly before rejoining its lane.

### 2.1 · Living City

Open **Phone → City** for live traffic, incident reports and railway directions. The [roadmap](ROADMAP.md) tracks upcoming releases.

- **Bay Metro** runs from Surfside via Neon Strip, Downtown and Lucky Star to Windmill. Look for teal M markers. Walk to a lit entrance in free roam without stars. When the destination appears, tap Board or press E. Request the next stop while moving or leave during a station halt. Your vehicle stays behind.
- **Street incidents** appear in free roam. Follow the orange exclamation mark to a fight, bag snatch or police pursuit. Pick up recovered cash marked with a green dollar sign on foot for $180. Intervening can attract the police.
- **Traffic** follows the time of day. Tap Time on the phone for sunset rush hour, a quieter night or a full cycle. Look for the Shuttle, Ambulance and Courier. All three are drivable. The ambulance uses the siren button or L.
- **Waterfront** · Watch for surfers, dolphins and fishing boats from Ferry Pier. These are ambient scenery. Salty remains the playable boat.

### The Eastport Stories

Tap the turquoise phone or press **P**. Open **Contacts** and take Big Rott’s job to begin. The six calls form a story, but you can play them in any order. Accepting a job or setting a waypoint replaces the current route.

| Contact | Neighbourhood | Job | Reward |
| --- | --- | --- | ---: |
| Big Rott | Eastport | Dock dues | $1,850 |
| The Persian | Casino Strip | House edge | $2,200 |
| Slick | Neon Club | False plates | $2,400 |
| Rusty | Palm Market | Special delivery | $2,750 |
| Sergeant Bones | Police HQ | Inside dog | $3,050 |
| Don Biscuit | Ferry Pier | Last biscuit | $4,800 |

Drive east past Downtown to reach the Casino Strip. Follow the north road to Riviera Heights or take the bends through Timber Pass above Windmill Farms. The industrial port and fourth marina are on the south shore. Use **Phone → Property** to navigate to the club, casino, market, dock hideout or villa. Stand at an entrance on foot with no wanted stars and use **E** to enter or leave. Interiors are for exploration. Casino machines and furnishings are decorative.

Buy businesses for income every two minutes outdoors. The two homes have separate garage slots. Keep a car in Garage first, assign it to a home in Property, then recall it while stationary and clear of the police. You can travel home on foot in free roam. Property, wardrobe, modifications and phone settings save in your browser.

**Reputation** increases with each different job completed. At four points, bounty hunters start tracking you on foot. Police dismount, send dogs at two stars and field tactical officers at three. Collect red health, blue armour and gold ammo pickups. Arrest takes you to police HQ. Losing all health sends you to Bay Hospital.

**Controls** · Tap Lock or press **T** to hold the current target while in view and range. In Settings, switch between analogue steering and arrow buttons, adjust camera sensitivity, or change graphics quality and weather. Tap Time for sunset or night. Tap Radio to choose mute, sound effects or a station. Radio 88 plays in vehicles. The other stations also play while walking.

**Driving** · Look for the Apex and Rumble along Ocean Drive. Motor Mile has those cars plus the Mammoth truck and Spectre supercar. Hold Shift or N₂O while accelerating for nitrous. Press **C** or tap Cam to cycle chase, distant, bonnet and cinematic views. Use **Phone → Garage** to customise rims, spoilers and underglow or race Roxy and Nova in Midnight Circuit. Rivals steer around traffic and use ghost contact. Beat the leader back to the line in 45 seconds for $1,800.

### Don Biscuit at Ferry Pier

Open **Jobs → Meet Don Biscuit** to route to the gold **B**. Approach the bulldog on foot and tap **Talk to Don** or press **E**. Lose your wanted stars and return to him on foot to collect your pay.

| Job | Objective | Don’s payout |
| --- | --- | ---: |
| Snack tax | Rob Pier Snacks and escape with the cash | $650 extra |
| Finders keepers | Collect a weapon dropped by a rival crew member | $950 |
| Blue ribbon | Drive an Interceptor over Sunset Bridge and park downtown after losing the police | $2,100 |

### Weapons

Knock down a crew member or a police officer, then walk over the coloured drop. Look for masked lookouts along Ocean Drive or rivals at the courts. Uniformed officers can pursue you along their patrol route. Civilians carry no weapons.

Tap the weapon icon next to Shoot or press **Q** to slow time and choose a weapon. Press **1–5** to swap directly. The first pickup equips the weapon. Further pickups add ammo up to four packs. Running out switches you back to the sidearm. The game saves your ammo and equipped weapon in this browser.

| Key | Weapon | Source | Ammo per pickup |
| --- | --- | --- | ---: |
| 1 | Sidearm | Starting weapon | Unlimited |
| 2 | Street SMG | Rival crews | 36 |
| 3 | Scattergun | Rival crews | 12 |
| 4 | Patrol carbine | Police on foot | 24 |
| 5 | Fetch cannon | Phone → Store, $450 | 4 |

### Crime & Chaos

Open **Jobs → Streets** and pick a shop, rival crew, motorcycle or police cruiser. This replaces your current route. From Ocean Drive, follow Pier Street east over Sunset Bridge, then keep going across Pacific Highway to reach 24 new blocks downtown.

**New rides.** The orange Sting motorcycle on Ocean Drive can squeeze through narrow gaps. The Interceptor is parked farther north and also patrols downtown. Stealing one raises your wanted level. Tap Siren or press L to control its lights and siren. Turn on Sound in Jobs to hear it. Both rides can be kept in the Garage.

**Shop robberies.** Go on foot to a green dollar marker and stand in the ring. Tap Rob or press E and stay there for 2.5 seconds. Escape the police for the payout. Resetting or getting caught loses that haul. Shops reopen after 100 seconds of play.

| Shop | Payout | Alarm |
| --- | ---: | --- |
| Pier Snacks | $350 | ★ |
| Vinyl Vault | $650 | ★★ |
| Gold Rush | $1,350 | ★★★★ |
| High Roller | $1,900 | ★★★★★ |

**Territories.** Take on the Coral Kings, Velvet Claws or Sunset Jacks at their coloured courts. Rivals close in and hit back. Losing all three hearts sends you out of the court. Knock down every rival and stand in the ring on foot for two seconds to claim it. The takeover pays $800–$1,600. Each court you own earns another $75 every two minutes of play. Ownership is saved in this browser.

**Five-star chases.** Watch for up to five cruisers and a police helicopter. At four and five stars, a flashing roadblock can appear ahead. Drive through the open lane to avoid spike damage. A high-speed crash can wreck a badly damaged vehicle. The dog escapes on foot and a replacement Roadster waits on Ocean Drive. When no pedestrian is targeted, aim the camera at parked cars or traffic and shoot three times to wreck them.

### Development

With Node.js 22 installed, run `npm ci` and then `npm run build` to rebuild the standalone HTML from `game.js`, the imported modules, `menu.css` and the `page` template.

### Phone controls

Use the left stick to walk or steer. Hold Run while walking. Tap Enter car, hold Gas to drive, use Rev to brake and reverse, and hold Drift for tighter slides. Stop to exit. Swipe the scene to look around. Cam changes the zoom and Reset brings you back to Ocean Drive.

Drive from the ferry pier to Fountain Park, explore Rose Lane and Shell Lane, or take Market Street to Clock Square. Pedestrians can be knocked over and get back up.

### On foot and police chases

Tap Punch (F) to hit the nearest pedestrian within reach. Tap Shoot (G) to fire at the pedestrian marked by the ring. Drag the camera to aim. The ring turns yellow at close range. Hold either control to repeat. Pedestrians tumble and recover, and bystanders scatter.

Hitting pedestrians on foot or with the convertible brings a police cruiser. The flashing minimap dot tracks its position. More stars increase its pursuit speed. Get some distance or duck behind buildings until the stars clear. Stay too close at low speed and the police send you to police HQ. You keep your bones.

### Across the bay

Three bridges connect the old town to a second island. Try Sunset Bridge at the east end of Pier Street to reach Wonder Pier. Tap the minimap to pause and see both islands. Use + and − to zoom, drag to pan, and tap a road to replace the current job with a custom route. Use Jobs or press M to choose a mission. Follow the purple line to the yellow marker.

Walk up to traffic or a parked car and tap the prompt or press E. Hijacking an occupied car brings the police. Your old car stays where you left it. The Roadster, Comet, Ranger, Viper and Cab have different acceleration, steering and grip. Green dots mark parked cars.

Thirty-seven jobs pay cash. Timed jobs show your personal best on the Jobs tab. The bank getaway requires losing the police, and Hot Wheels requires a Comet. Bones pay $50 each. Cash, completed jobs, best times, turbo and your car collection are saved in this browser when local storage is available.

### Getaways

Choose one of the first three jobs. Walk into the gold ring to collect the case. The dog carries it until you get into a car.

- **Pier Pressure** pays $1,850. Start at Ferry Pier, cross Sunset Bridge by car and stop at Wonder Pier after losing the police.
- **Double Cross** pays $2,600. Collect the payroll at the port, hijack a vehicle from traffic and take the east highway to the airport. Finish on foot.
- **Midnight Ferry** pays $3,200. Take the airport case to Salty at the green anchor. Pass the buoy offshore and return to Ferry Pier on foot.

Each wanted star can bring another cruiser. Watch the minimap for backup. When patrols lose sight of you, stay out of view until the search timer runs out. Move away before the arrest countdown hits zero.

### Garage

Open Jobs and choose Garage. Drag the car to rotate it, tap a colour for a free respray or spend $400 on a 27% acceleration boost across the fleet. If you like a car you found, shake off any police and tap Keep to add the model to your collection for $750. The Roadster is yours from the start. Paint choices for owned models are saved automatically.

When stopped with an undamaged car and no wanted stars, tap Use to switch to the next model you own. That model becomes your starter when you return to the game. If you swap out of a stolen car, it goes back into traffic.

### Speedboat and Tidal Rush

![Salty approaching a race arch off Ocean Drive](Salty.jpg)

Walk onto Ferry Pier and turn left at the speedboat sign before the helicopter. Tap Board speedboat or press E. Use Gas, Rev and Brake with the left stick, or steer with WASD and brake with Space. Come to a stop by an anchor and tap Dock or press E to go ashore. The green anchor shows where you left Salty. There are also landings at Container Port, the airport, Eastport and Paradise Island.

Choose Tidal Rush in Jobs and steer through the first gold arch to start the 205-second clock. The pale blue arch previews the next turn. Complete all 38 gates to earn $1,300. To see the Bay Belle paddle steamer, look north from Sunset Bridge.

### After dark

In Jobs, tap Day to cycle through Sunset, Night, Cycle and daylight. Tap Muted to choose Sound or Radio 88. The engine responds to speed, and the original synth loop plays in the car in radio mode. Three stars bring a police helicopter.

Orange strips on the map are stunt jumps. Line up at speed from either direction. Earn distance bonuses for landing jumps and finishing drifts without stopping.

### Airport and flight

Drive north along Ocean Drive and follow Gull Causeway to Barkside International. The east entrance connects to Pacific Highway. Try Red-eye Run for a runway sprint or Airport Fare for a taxi job. Bring the Cab to a stop at the ferry pier to pick up the passenger, then again at the terminal.

The orange H marks your helicopter. Walk to the outer end of Ferry Pier, board with E or the on-screen prompt and wait for automatic takeoff. Steer with the stick or WASD, release to hover and drag to turn the camera. Tap Land or press E above a clear road, runway or the launch pad. Reset returns the helicopter to the pier. Skyline Sprint is a timed aerial ring course.

### Vehicle exports

Start Export Order in Jobs. Approach an occupied vehicle on foot and press E or tap Hijack. Shake off the pursuit, then come to a stop inside the delivery marker at Bay Exports. You receive a Roadster and up to $1,400 depending on model and condition. The buyer only accepts vehicles taken from traffic.

Hard collisions reduce acceleration and resale value. The bar under your speed shows remaining condition. Repair your current vehicle for $75 in the Garage.

### Verification

Run `npm test` for the vehicle, pedestrian, combat, route, pursuit, job, jump and drift simulations. This includes all 30 road vehicle models and a complete 38-gate speedboat run at 15, 30, 60 and 120 fps.

The optional browser tests use Playwright with Chromium installed at `/usr/bin/chromium`. Run each with Node. The longer travel tests use positioning shortcuts.

| Script | Coverage |
| --- | --- |
| `phone.cjs` and `stick.cjs` | Portrait and landscape input, touch cancellation, steering with gas |
| `biscuit-test.cjs` | Finding Don, accepting a job, three weapon drops, touch and keyboard swaps, payout and reload |
| `bumper-test.cjs` | Touch throttle, slow pushing, reversal and high-speed impact damage with controlled positioning and simulated frames |
| `living-test.cjs` | City, station navigation, boarding, stop request and exit with simulated travel time |
| `eastport-test.cjs` | Phone settings, purchases, contacts, entering and leaving the casino, driving controls |
| `combat-test.cjs` | Aiming, impact, police response and entering a car |
| `bay-test.cjs` | Flight, car theft, export trade and island views |
| `boat-test.cjs` | Boarding, braking, docking, race restarts and saved rewards |
| `dashboard-test.cjs` | Jobs, resprays, map, zoom and waypoint selection |
| `graphics-test.cjs` | Photo export, pause, orbit, camera subjects, interior, weather, portrait and landscape, Low graphics |
| `dispatch-test.cjs` | Emergency shift payouts, fire scene, surrender, breakout and release on touch screens |
| `dealer-test.cjs` | Portrait and landscape showroom, auction, persistence, burnout, dashboard, plane and jet ski |
| `beyond-test.cjs` | Touch GPS, streamed districts and the Redline GP start |
| `empire-test.cjs` | Touch controls, both heist endings, driver assist, purchases, income and reload |
| `collection-test.cjs` | Older saves, police lockout, keeping a painted car and switching models |
| `scores-test.cjs` | Pier Pressure pickup, police alarm, handoff and payout |
| `chaos-test.cjs` | Street directions, riding, siren, wrecks, shop alarms, turf payouts and reloads |
| `legend-test.cjs` | Phone cheats and stats, clean and wanted resprays, result banners, ramp bonus and the hospital bill |
| `hustle-test.cjs` | Touch cab shift, fare payout, vehicle and foot frenzies, loose cash, doughnut bribes and the Hustles list |
| `secrets-test.cjs` | Scent meter, lost-ball rewards and saves, Bay News timing, the phone radio list and the N key |
| `bite-test.cjs` | FIRE button layout, drive-by hits, cannon purchase, flight and blast damage, the five-slot weapon wheel and rating announcements |
| `bounty-test.cjs` | Bounty board entry, mark spawn and road-following, drive-by dents, rams, blast claims, rising purses, dropped and timed-out hunts, solid treat carts, treat sales and saved totals |
| `traps-test.cjs` | Speed trap gantries on dry roads, HORN button layout, scattering pedestrians, slow, resting, Bronze and Gold readings, tier payouts, the all-gold jackpot, the completion row and saved records |
| `alley-test.cjs` | Tin Can Alley on dry lawn, a solid counter that shots cross, pad start on foot only, aim by position, can, gold and duck scoring, bystanders out of the sights, the rope rule, cannon clears, medal bonuses paid once, abandoned rounds and saved records |
| `awards-test.cjs` | An empty cabinet on a new save, the phone badge, no pay or banner until collected, the first-screen shortcut, single and bulk collection, rating points, the completion row and a shelf that survives a reload |
| `snatch-test.cjs` | Six stalls on dry pavement with a clear front, solid counters for cars and dogs, the on-foot hint, a snatch that raises two stars, one string at a time, the carried string and the drop ring, a paid delivery, a cold string, a dropped string, sold-out stalls, a confiscated string after a collar, restocking and saved tallies |
| `hail-test.cjs` | Nineteen ranks on real road stops with dry pavement beside them, the phone list and fares, no ride without the money or to the rank underfoot, a fade that blocks input, the fare taken on arrival, the camera set over the road, refusals when wanted, driving, on a job or swimming, an affordable cross-map ride that makes the news, a collar that cancels the ride and saved tallies |
| `slots-test.cjs` | The Hustles pointer, a prompt that offers the slots only at the casino's back wall, a refused spin without money, the daily free spin, three stakes, a miss, a jackpot that makes the news, keyboard play, leaving mid-spin, other venues without slots, saved tallies and a panel that fits small landscape and portrait phones |
| `dash-test.cjs` | Five courses with every half metre of every leg on open dry ground, the passer-by hint, a pad that readies a run and holds the clock until the dog leaves, gates in order with a gold finish, a Gold run that pays all three medals once, slower laps that pay nothing more, runs ended by wandering off, a car, a bounty, R, the phone and a collar, refusals on a job or with ZOOMIES on, a Bronze on a second course, the Hustles list and records saved across a reload |
| `fit-test.cjs` | The Home Screen app tags, name and icon links; every HUD control and every dialog inside the safe area on nine iPhone screens from the smallest to the largest, both ways up, with the picture filling the screen at the right shape; the phone, its Close and Back buttons, its last app, the menu and Resume all in reach; the install tip at the top of Settings in Safari and absent in the app; a squashed picture put right after a turn, a page show, a viewport change, a return to the game and a late check; the rap sheet saved on the way out; the manifest and four icons served; the app copy holding six files and the game starting from it with the site switched off, without console errors |
| `errands-test.cjs` | A calendar the journey owns; the Errands tile and page with three errands for the day, their progress and pay; earlier play not counted; an unfinished errand paying nothing; ten real horn blasts counted one at a time with the phone dot only at ten and no cash until collected; one tap paying once; the sweep bonus, news wire, rating and rap-sheet rows after the third; the day kept through a reload; three new errands, a larger bonus and a two-day streak on the next day; the streak reset after a missed day; half progress shown as half; the page fitting 568×320 and portrait with nothing clipped, without console errors |

Browser checks for missions and Crime & Chaos use shortcuts for travel, timers and encounter setup. The simulation tests separately check rival attacks, shop interruptions, spike avoidance, road access, sailing and vehicle handling.
