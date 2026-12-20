# Psychopathic Arcade

Twenty browser games with carnival artwork, synthesized audio, CPU opponents,
local multiplayer, and fifteen online modes. Open `public/game.html` directly for
local play, or serve the Vite build. No backend is needed for solo/local games.

## Game Room

Search with `/`, use the arrows to move between posters and press Enter to play.
Random picks from the visible games. Hearts save favorites on this device, and
Recent lists games in the order you last played them. Online filters the library
to the fifteen games that support a connection.

### What to try

| Game | Gameplay |
| --- | --- |
| Road to the Show | Pick Gate Rush and weave through six gates in each of the three stages. The openings narrow as you approach the arena. |
| Road Riot | Start a block within 180 ms before a hit to parry. Strike back within 1.1 seconds for a quicker counter. |
| JCW Rumble | Time a fresh guard just before a strike to stagger the attacker, then follow up at the ropes. |
| Ladder Wars | Cancel an early strike into a guard. A well-timed guard creates an opening to get back to the ladder. |
| Juggalo Pool | Tap the fine-aim controls for a tiny adjustment or hold to sweep the cue into position. |
| Big Money Rustlas Poker | See what a call costs and what you can raise to. CPU rivals adjust their bets for short stacks. |
| Carnival Claw | Tap Correct once during the drop to bring the claw closer to the prize. Grab when the needle hits green. |
| Carnival Crossfire | Hold fire and sweep between targets. Every shot still costs ammo and needs time to cycle. |
| Chicken Huntin’ | Hold Focus or Shift to slow the birds for up to three seconds. Release to recharge. The round clock keeps running. |
| Gathering Camper | Slide out of a jump or queue another jump just before landing. |
| Pinball | Nudge with N or the on-screen button to rescue a loose ball. Use up to three nudges per serve. |
| Air Hockey | Steer with the arrows or WASD as well as touch or mouse. |
| Tic Tac Slam | Ask for a winning move, a block or a safe square and decide where to play. |
| Chess | Select a piece in the planner and play one of its legal moves. |
| Checkers | Highlight a legal route, including jumps, before moving. |
| Joker Card Four | Look for a winning drop or an immediate threat in a playable column. |
| Memory | Dim matched cards and move keyboard focus to the next face-down card. |
| Blackjack | Check a suggested play based on your hand and the dealer’s visible card. |
| Dark Carnival Solitaire | See why a move works and choose whether to play it. |
| Juggalo 31 | Compare discards and see which suit is strongest. |

The optional guides below the boards and card tables stay out of online matches.
Gate Rush has its own device best for completed runs. Each gate adds 100 points,
increasing by 50 per consecutive gate up to 300. Every third consecutive gate
restores up to 30 boost charge. A miss breaks the chain. The course stays the
same between attempts, and Gate Rush scores stay out of regular race rankings.

Both racers accept standard browser gamepads. Center the controls, use the left
stick or D-pad to choose a rider and steer, and press the bottom face button
to start or boost. Brake with the left trigger or right face button. Start pauses
or resumes. In Road Riot, use the bumpers to strike and the right trigger or left
face button to block. Turbo still gives 25% extra speed for three seconds.

### Editing the Game Room

Run `node scripts/sync-midway.mjs` after changing the library, action or table
layers in `games/midway*.js` and `games/midway*.css`, or the art and fonts in
`assets/midway/`. The script embeds everything in `public/game.html`. Artwork
prompts and font licenses are stored with the assets. The two `upgrade-action`
scripts apply the corresponding changes to the six inline game engines in order,
presentation first and gameplay second. `npm run check:game` checks the embedded
copies and integration points.

## Run and check

Requires Node.js 22.12+ (or Node.js 24) and npm.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
```

`npm test` builds the production site and runs Playwright against its preview,
including game rules, interrupted rounds, CPU cancellation, score persistence,
keyboard controls, phone layouts, two-peer matches, and eight-player WebRTC races.
The test server uses port 4713 (`ARCADE_TEST_PORT` can override it) and never
silently reuses another project's server.

On a developer machine Chromium tests use installed Google Chrome. Install
WebKit with `npx playwright install webkit`. In CI, install both engines with
`npx playwright install --with-deps chromium webkit`; CI uses bundled Chromium.

## Deployment

Run `npm run build` and serve **all of `dist/`**, including `game.html`.
Relative paths support deployment at either `/` or a subdirectory. `index.html`
is a thin, titled iframe wrapper. The React starter files in `src/` are retained
but are not the arcade entry point. The Vite build no longer injects an external
editor's script-message handler into the published site.

The executable arcade code and embedded assets live in `public/game.html`.
`npm run check:game` validates the inline scripts, which Vite otherwise copies
without checking. Keep the bundled chess engine's license intact.

## Leaderboards

All twenty games have a trophy button and independent device records. The
records dialog also offers **JCW WEBSITE** rankings for the original nineteen games when the arcade is embedded
on JCW Lunacy and the player is signed in. It shows the top ten and the player's
personal best; Chess and Checkers rank fewer moves first. Each valid completed
run is submitted even when it does not enter this device's top ten. Online peer
matches do not award competitive scores for Poker or Road to the Show.

The shared board uses the separate, acknowledged `jcw-arcade-rankings` protocol.
The host selects the authenticated member identity and saves one improving best
per game in `arcadeRankings/<game>/<uid>`. This requires the companion
`arcade-rankings.js` bridge and database rules in the JCWLUNACY website repo.
Until that service is activated, the dialog reports that website rankings are
unavailable and device records continue to work. A submitted score is only shown
as saved after the host acknowledges it. These records do not add website badges
or change the existing locker event bridge.

Edit `games/leaderboards.{js,html,css}` and run
`node scripts/sync-leaderboards.mjs` to update the standalone arcade.

## JCW Road Riot

The twentieth cabinet is a separate solo combat racer, reusing Road to the Show's
six riders, articulated vehicles, three environments and Lunacy Unlocked music.
It shares decoded artwork without duplicating embedded image or music payloads.
Choose Rookie, Rowdy or Riot opponents and race to the JCW show.

The ride accelerates automatically. Steer with Left/Right or A/D, brake with
Down/S, strike left with J, strike right with L and hold K to block. Space/Shift
activates the same three-second, 25% turbo (30 charge). Each strike needs a fresh
press, a short windup and a nearby rival on that side. Buttons light when a strike
is ready and a rival is in range; recovery bars show when the next swing is available.
Opponent windup markers warn when to defend. Blocking slows the
ride. Knockdowns take 2.2 seconds to recover, then grant a brief protective window.
Vehicle contact separates overlapping riders and shares forward momentum. Steering
fades with speed so stopped vehicles cannot slide sideways. Hit sparks, guarded-hit
effects and recovery indicators stay attached to the affected rider; higher-priority
combat messages remain readable when a pickup happens immediately afterward.
Position, landed hits, knockouts, tickets and finish time contribute to the score.
Detroit, the Carnival, and the JCW arena each offer an optional rival duel.
Beat the marked rider to that leg's flag for 250 extra points. The HUD shows
the distance to the flag and whether you lead or trail your opponent. If the
field is spread out, a leg can pass without a matchup. The pause and results
screens show a three-leg duel card. Only won duels add points to the score;
the results also itemize finish, combat, tickets, time bonus and time-limit
penalty. Idle and paused HUDs avoid repeated DOM writes.
The running game fits portrait and landscape phones with controls outside the road.
P/Escape pauses; leaving the tab or losing focus also pauses and clears held inputs.
A long frame while the tab is still active discards missed time so opponents do
not jump ahead and the player can keep driving without dismissing a pause screen.

Road Riot records are **device-only** in this local version. It does not send
scores to the existing website allowlist or trigger the website badge bridge.
No multiplayer transport or host database changes are included for this cabinet.
Edit `games/road-riot*` and run `node scripts/sync-road-riot.mjs`; combat rendering
is gated by `state.combat` in the shared renderer, preserving the original racer.

## JCW × ICP: Road to the Show

The nineteenth game is a behind-the-rider arcade race to the next JCW show.
Choose Violent J, Shaggy 2 Dope, Dani Mo, 2 Tuff Tony, Mad Man Pondo, or Big Foot:
three mini bikes and three go-karts. The route moves from Detroit at sunset,
through the carnival after dark, to a floodlit JCW arena. This is a fictional
race destination, not an advertised event date.

Auto-accelerate, steer, brake into bends, draft behind rivals and spend boost
on open straights. Tickets, boost and repair pickups share the road with cones,
barriers and tires. Five CPU rivals compete in solo play; online rooms support
two to eight friends. Completed solo Convoy scores can enter device and shared
website rankings. No host-site achievements or badges are added.

Tap BOOST, Space or Shift for a three-second burst at 25% extra speed. Each
burst costs 30% charge; releasing the button does not cut it short. Holding the
button or tapping again during a burst cannot extend it. Release and press again
after it ends for another burst, once enough charge has returned. The HUD shows
the remaining turbo time and pauses it with the race. Mini bikes change lines
more quickly; karts hold
bends more steadily, and a brake tap improves turn control. The convoy leaves
room to overtake, and damage affects speed without turning a missed obstacle
into an unrecoverable race. The HUD shows boost, condition and three-leg progress,
with short messages for pickups, drafting, overtakes and hits. Pickups report
only the amount actually restored. Results show personal-best scores and label
unfinished CPU rivals as behind the player rather than presenting estimated
times as recorded finishes. Idle menus and paused races avoid repeated drawing.

Hold brake while steering at speed to charge a drift, then release for a turbo
burst. A clean 0.65-second drift earns a mini turbo; 1.4 seconds earns a stronger
burst. The meter and tire sparks show when to release. Going off-road, hitting
an obstacle or reversing the drift direction cancels the charge. Braking alone
stops the vehicle, and drift turbo does not stack with manual boost. The host
simulates and validates the same drift state for every online player. Extra
sparks and speed effects respect the system's reduced-motion preference.

Convoy Run creates a fresh road layout each race. Daily Route repeats a seeded
layout for the current UTC date, with a separate best score saved on this device.
Completed daily runs count toward that day's record; timeouts and interrupted
runs do not. A run crossing midnight belongs to its starting day. Up to seven
days of daily records are kept, and online racing uses the normal convoy mode.
The finish screen adds a recap of drift turbos, hits and collected tickets.

The track uses distinct industrial, carnival and arena verges, with roadside
lighting, fences, flags and sparse bend markings outside the driving area.
These decorations do not change the road edges or collision widths.

Riders turn their heads with steering and lean into corners. Tire texture and
hub movement follow distance traveled, so wheels stop when the vehicle stops;
exposed front tires also steer. Cached head and wheel layers preserve the
original artwork, and reduced motion suppresses rolling textures and bounce.

The original **JCW Theme** and **Fight Club** MP3s from Lunacy Unlocked v0.7.0
are bundled with source hashes in `assets/racing/music/`. Select a track or turn
music off from ride selection or the pause screen. The existing sound button
mutes music and effects together. Music starts with a race/ready gesture,
pauses with the race or when leaving it, and resumes from the same position.
The player is created lazily, and an audio failure never blocks driving.
The embedded tracks also work in the host site's blob iframe without separate
music requests. Run `node scripts/import-racing-music.mjs` after replacing source
audio, then synchronize the game as below. Playback follows the browser's
[media autoplay guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

All artwork was completed and reviewed before gameplay assembly. The original
six transparent rider PNGs, three panoramas, twenty separate SVGs, exact image
prompts, source hashes and placement metadata are in `assets/racing/`.
Open `assets/racing/contact-sheet.html` to inspect the complete original pack.
No sprite atlas cuts are needed. The built-in image generator made the raster
art; native SVG defines signs, controls and track props.

The game embeds smaller WebP copies of the originals without cropping. Rebuild
them with `node scripts/import-racing-assets.mjs --convert`; normal import and
`--check` use the checked-in runtime files without requiring a browser.
Edit the modules in `games/racing*`, then run `node scripts/sync-racing.mjs`.
Timing and drawing follow the browser guidance on
[animation timestamps](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
and [cached canvas images](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas).

Online racing supports rooms of two to eight players. Everyone chooses a ride
and readies up; the host explicitly starts the group race. Six character choices
can be reused, with player numbers distinguishing matching rides. Smaller groups
race alongside CPU rivals to fill a six-rider field; seven- and eight-player
rooms use an entirely human field. New joins are locked once the race starts.
Room codes use the existing matchmaking brokers, pinned to the host's broker;
manual invite/reply codes remain available per guest if signaling is unavailable.

The host simulates collisions, pickups and finish order and sends snapshots to
each guest, while guests send only their own validated controls. Pauses, missing
heartbeats and brief interruptions stop the group race. A closed connection ends
the race without awarding a result. Every player must finish before results, and
each rematch requires fresh readiness and a host start. This is friendly peer
play, with the connection limits described below; the host is not a trusted server.

Racing also watches the data channel's
[outgoing buffer](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmount).
If it exceeds 64 KiB, the race pauses instead of queuing more stale moves. Sending
resumes below 16 KiB, but all players must explicitly resume the race. Players
who finish early see a waiting message and their driving inputs are released.

## Big Money Rustlas Poker

The eighteenth game is a Western saloon heads-up no-limit Texas Hold’em table.
Play against the CPU or invite a friend through the arcade’s online lobby. Each
player starts with 1,000 play chips; there are no purchases, deposits, or cash
prizes. Blinds begin at 10/20 and double every six hands, up to 80/160. The dealer
button alternates each hand. Buttons explicitly show the call cost and total
raise amount, with minimum, half-pot, pot, and all-in shortcuts. Both players must
ready up before the initial online deal, each new hand, and a rematch.

The rules use the [Poker TDA’s heads-up order, raising, and odd-chip rules](https://www.pokertda.com/view-poker-tda-rules/)
and the [standard Hold’em best-five-card structure](https://www.pokerstars.com/poker/games/texas-holdem/).
The button posts the small blind and acts first before the flop, then last after
it. A limped small blind leaves the big blind its option. Short all-ins do not
reopen a completed raise; unmatched chips are returned. If the board is tied,
the pot splits and any odd chip goes to the non-button seat. Folded hands stay
face down. All-ins run the remaining board to showdown once no betting decision
remains. CPU victories score 1,000 plus ten points per hand below 60 hands and
can be saved to device records and shared website rankings. Online matches do not
award competitive records or change the host website’s badges.

`games/poker-rules.js` owns the private deal and chip accounting; the renderer
and CPU receive only their own cards and public information. The engine shuffles
with the browser’s cryptographic random generator. Online play uses the host’s
engine and sends the guest a recipient-specific view without the host’s hidden
hand, the deck, burn cards, or future community cards. Requests carry their hand,
revision, seat, and request ID; stale or repeated actions cannot be applied twice.
This is a trusted-peer play-chip game: the hosting browser runs the dealer, so it
is not a tamper-proof server-authoritative or real-money poker service.

A brief disconnected state pauses the online table for up to 20 seconds.
Recovery resynchronizes the private view and requires both players to resume.
A closed connection ends the table without awarding a win; it does not silently
replace an opponent with a CPU. Reloading either page requires a new table.
Manual invite replies have two minutes to be copied back to the host.

Edit the modules in `games/poker*`, then run `node scripts/sync-poker.mjs` to embed
them into the standalone arcade. `npm run check:game` verifies the embedded copy.
The visual design uses original DOM, CSS, and inline SVG artwork, without new
external images or fonts.

## Juggalo Pool

The seventeenth game is a complete eight-ball table: three CPU difficulties,
pass-and-play, an unranked practice rack, and online versus. Tap or drag the cloth
to aim, adjust power, and shoot. The guide shows the first contact and short
outgoing paths; it can be switched off. After a foul, place the cue ball in any
clear spot. When your group is cleared, choose one of the six numbered pockets
before shooting the eight. The table rotates for portrait play, with controls
kept beside or below the playfield. Both online players ready up before a rack;
either can pause it, and both must resume.

The rules follow the [WPA eight-ball fundamentals](https://www.wpapool.com/wp-content/uploads/2026/01/2026.01.02-WPA-Rules.pdf)
with explicit arcade variations: ordinary pots are auto-called, the first legal
non-break pot assigns the group, an eight on the break is automatically spotted,
and all fouls (including an illegal break) give ball in hand anywhere. A legal
break needs a pot or four different object balls to reach a rail. If a group is
completely cleared while the table is still open, the next shooter receives that
empty group. Practice allows any object ball in any order, including the eight.
There is no jump or spin mechanic. These are house rules, not a full tournament
rules implementation.

Ordinary legal pots earn 100 points plus a consecutive-pot bonus up to 100 per
ball. Winning earns another 1,000. Only CPU victories can be submitted to the
arcade's device-local record board; practice and two-player scores do not qualify.
No changes to the separate host website or its badge definitions are required.

Ball motion uses a fixed 240 Hz simulation with swept circle contacts, rounded
cushion ends, six pocket openings, friction, and energy-losing rebounds. Fast
shots cannot skip through a ball between frames. The approach follows the fixed
step and substep guidance in [Box2D's simulation documentation](https://box2d.org/documentation/md_simulation.html)
and [Erin Catto's continuous collision lecture](https://box2d.org/files/ErinCatto_ContinuousCollision_GDC2013.pdf).
The CPU checks ghost-ball paths and verifies its two best candidates against the
actual physics. Canvas artwork is generated locally and cached; the game needs
no downloaded sprites, fonts, or images. Online clients submit shot intentions;
the host resolves the physics and rules and sends validated snapshots.

Pool sources are in `games/pool*`. Run `node scripts/sync-pool.mjs` after editing
them to update the standalone `public/game.html`; `npm run check:game` checks
that they match. Focused tests cover physics, rules, CPU choices, real browser
input, mobile layouts, and two real Chromium peers. Safari behavior is checked
in Playwright WebKit, with physical iOS testing still recommended.

## Ladder Wars

The sixteenth game features 21 Lunacy Unlocked wrestlers and Big Foot in a dedicated
carnival arena. Choose singles or four-wrestler chaos. Carry the ladder to the
lit centre mark, set it, climb and time four grabs in the green window to win.
Each wrestler retains their own belt progress. Two missed grabs cause a fall;
a rival can tip the ladder from its base. Knock a rival down to earn a seven-second
opening. The clock runs for 120 seconds. Clean hits, tips, successful grabs and
a championship/time bonus contribute to the record board.

Phone matches keep the arena and every control in the visible viewport, including
inside the site’s blob iframe and after rotation or browser-bar resizing. A shared
three-count freezes all wrestlers and the clock before solo and versus rounds.
The SET HERE button lights green inside the ladder placement zone. Knockdown
animations settle onto their final prone frame before the recovery wait; Caleb’s
left-facing run artwork is mirrored independently of his other moves.

The context button (K) handles pickup, set, climb and grab. Down descends;
J/Space strikes, L/Shift guards and F uses the charged finisher. Phone controls,
paused/loading/result states, local records, career wins and replay are included.
Dedicated climb poses are available for 14 wrestlers, including Big Foot; the
remaining eight use their existing lift poses. Frame cuts are reviewed individually.

The shared engine lives in `games/rumble.js`, with Ladder Wars markup/styles in
`games/ladder.html` and `.css`. Run `node scripts/sync-rumble.mjs` to embed all
wrestling and score-duel sources. The generated arena source and optimized WebP
are in `assets/ladder/`; `node scripts/import-ladder-arena.mjs --build` rebuilds
and embeds it. The generation prompt is recorded alongside the source artwork.
All assets remain embedded for the existing blob-frame loader and offline play.

## Multiplayer for the new games

Rumble and Ladder Wars now support direct two-player matches using the existing
room, invite and quick-match flows. Both players select a wrestler and ready up
before artwork is loaded. The host simulates both wrestlers; the guest sends
validated controls. Distinct player IDs allow mirror matches with the same
wrestler. Shared pauses stop the clock and inputs; rematches require both players
to be ready. Disconnects return to local play.

Carnival Crossfire, Chicken Huntin’ and Carnival Claw have head-to-head score
rounds with a shared starting seed, live opponent scores, results and rematches.
Claw uses the same mixed cabinet for both players regardless of saved collections.
Earned collectibles still save locally. Both peers can pause, and each pause owner
must resume before play continues. Results connect to the existing local record
boards; this is not a new global leaderboard service.

## JCW Rumble

The fifteenth game is an over-the-rope survival match featuring **21 wrestlers
from Lunacy Unlocked v0.7.0 plus Big Foot**. Choose a 12-entrant quick match or the
full 22-person field. Four wrestlers can fight at once; queued entrants arrive
every eight seconds when space is available, accelerated after an elimination.
Rivals fight each other. There are no pinfalls or health-based eliminations:
strike to weaken a rival, use WHIP to send them toward the nearest rope, then
TOSS OUT a rival at 35 health or below within 48 ring units of a rope to eliminate.

Move with the thumb stick, arrows or WASD. J/Space strikes, K throws, L/Shift
holds guard, F spends a full finisher meter, and P/Escape pauses. The buttons
also work with a mouse and keyboard focus. Land hits for charge; a finisher
damages and shoves nearby rivals. Guard drains while held and recovers on release.
A persistent coach names the current target and explains the next useful move.
The green button changes from WHIP to TOSS OUT only when the target is in range,
weak enough and near the ropes. Irish whips travel across the mat instead of
teleporting, with a recovery window for the follow-up. The ring target marker
identifies the opponent being attacked. Every entrant must be
cleared before a win is awarded. Scores, career wins, replay, wrestler selection,
and optional record submission are included.

`games/rumble.js`, `.css`, and `.html` are the editable sources. Run
`node scripts/sync-rumble.mjs` after changing them; regular checks reject an
out-of-date standalone copy. Artwork is embedded so the JCW blob-frame loader
and offline play need no new asset URLs. The six-entry decoded atlas cache,
four-fighter limit, capped frame delta, cached scenery, and bounded effects
keep the game small in memory. Blur, visibility loss, records and menu navigation
pause every match timer and release held inputs. Async startup is cancelled
when navigating away; decoding failures offer a retry.

Both Rumble and Ladder Wars support controllers that the browser reports with
the standard Gamepad mapping (including common Xbox and PlayStation controllers).
Press a controller button to expose it to the browser, then release the controls
before playing. Left stick/D-pad moves; A/Cross strikes; X/Square whips or throws
in Rumble and handles the ladder in Ladder Wars; B/Circle or RB/R1 holds guard;
Y/Triangle uses a charged finisher; Start/Options pauses and resumes. In selection,
LB/RB or D-pad left/right changes wrestlers, and A/Cross or Start begins the match.
A/Cross or Start also starts a rematch from the results screen.

The stick has a radial dead zone. Strikes, ladder actions and finishers require
fresh presses; guard is held. Keyboard, touch and controller inputs coexist.
The selected game polls controllers while paused so Start can resume it, but
modals, text entry, hidden tabs and inactive cabinets block controller actions.
Disconnecting the selected controller pauses the match and clears its input.
Reconnects and mode changes require neutral controls before rearming. Controller
guest actions use the same sequence-checked online path as keyboard and touch.
Unsupported mappings or blocked API access show guidance and preserve other input.

`assets/rumble/manifest.json` retains the reviewed source frame boundaries,
foot anchors, per-frame facing corrections and draw scales. The optimized WebP
atlases preserve alpha and add four transparent pixels around each packed frame.
They contain eleven animation sets for both wrestling games, about 5 MB total
instead of the original 76 MB of PNG sheets. To rebuild from the supplied Lunacy
Unlocked `dist/assets` folder, run `node scripts/import-rumble.mjs PATH`; to
re-embed committed artwork, run `node scripts/import-rumble.mjs --embed`.
`source-roster.json` records the original metadata. Source project artwork is
reused at the owner's request; this does not grant a new artwork license.

Big Foot uses the owner's supplied artwork, prepared into transparent poses with
imagegen. He is a slower powerhouse with a kick, one-handed chokeslam, ladder
climb and a horizontal prone pose. He works in solo and versus matches. His
reviewed rectangles, anchors, facing corrections and source sheets are in
`assets/rumble/big-foot-source/`; run `node scripts/import-big-foot.mjs` then
`node scripts/import-rumble.mjs --embed` to rebuild him. Additional roster
metadata is preserved when importing the original Lunacy Unlocked cast.

Site locker achievement definitions belong to the separate host website. This
addition does not change those definitions: local records and wins work for Big
Foot, but host-specific character achievements require a separately authorized
website update.

`tests/rumble.spec.js` covers every atlas, both match sizes, touch/keyboard input,
throws and interruptions, guard, finishers, entry limits, complete win/loss,
storage failure, loading cancellation, offline simulation, and phone layouts.

## Chicken Huntin’

The fourteenth game is a 60-second wicked-clown shooting gallery. Chickens run, hop, and
fly across three increasingly fast flocks. Tap or click a bird (or aim with the
arrow keys and fire with Space); a clean centre shot adds a bonus. Golden birds
add two seconds, capped at ten bonus seconds per round. Red TNT crates cost
points, time and the current streak.

Every three consecutive hits increases the multiplier, up to ×4. Eight clean
hits unlock six seconds of Feather Frenzy: unlimited shots and double scoring.
Six-shot magazines reload automatically or with R. Pausing, switching games,
opening records, or losing focus freezes the entire round. Best scores stay on
the device, and results offer immediate replay and optional record submission.

Face-painted chickens, jester crests and a haunted clown-mouth carnival gate
are drawn directly in canvas, with a cached background,
bounded target/particle counts and no additional image downloads. Tests cover
scaled touch input, moving hit areas, all flock types, bonus-time limits,
scoring, reloads, interruptions, offline rounds, and storage failures.

## Carnival Claw

The thirteenth game is a wrestling memorabilia claw machine. Aim by dragging or
using the arrow controls, drop the claw, then press Grab (or Space) while the
needle is green. A centred, correctly timed grip always succeeds. Five pulls
make a round; successive wins build a multiplier, and precise grabs earn bonuses.
The claw visibly lowers, closes, lifts, carries, and delivers each prize through
the chute. Pausing or leaving freezes the current pull, including the grip timer.

The catalog includes **540 collectibles: five distinct item types for each of
108 entries** on the JCW Lunacy roster, including teams, crew, and legends. The
roster snapshot is from <https://jcwlunacy.net/#crew>, checked October 1, 2026.
Dani Mo’s belt and The Ring Rat’s pants appear in the opening mixed load. Search
the cabinet and use **Hunt this set** to stock all five of a specific name’s items.
Mixed restocks favor missing items. Prizes save as soon as they reach the chute;
copies are counted separately from unique items and completed five-item sets.

`data/claw-roster.json` is the editable catalog. Keep roster and item-kind IDs
stable so saved collections continue to match. After editing it, run
`node scripts/sync-claw-catalog.mjs` to refresh the copy embedded in the standalone
game. The regular checks reject missing, duplicate or unsynchronized five-item
sets. Item artwork is original, code-native SVG with roster colorways and initials;
the game loads no remote artwork and bounds its decoded-image cache.

`tests/claw.spec.js` checks all 540 illustrations, every roster set, full offline
rounds, grip timing, misses, scoring, phone layout, interrupted deliveries, search,
restart, and immediate collection persistence in Chromium and WebKit.

## Carnival Crossfire

The twelfth game is a 60-second carnival target shooter. Tap or click moving
Joker Card targets, aim for bullseyes, and avoid the red bombs. Three waves
increase the pace. Every three consecutive hits raises the combo up to ×4;
eight unlock six seconds of unlimited ammo and double scoring. Gold targets,
six-shot magazines, five score medals, an immediate replay button, and saved
personal bests give each round a clear score to chase.

Arrow keys aim, Space fires, R reloads, and P/Escape pauses. The clock, targets,
frenzy and reload freeze on focus loss, menu navigation, or opening records.
The cabinet uses a cached canvas background and reuses embedded Joker art;
no extra downloads are required during play. Local records are submitted from
the result screen. The existing JCW Lunacy access gate remains in place.

`tests/shooter.spec.js` covers phone hit coordinates and layout, scoring,
reloads, frenzy, keyboard input, interrupted play, score persistence, and a
complete offline round in Chromium and WebKit.

## Reliability update

- Restarting games cancels old endings, bonus sequences, promotion choices, and
  queued CPU turns. Checkers locks input throughout multi-jumps and validates
  received moves, including promotions.
- Blackjack finds the best legal ace/joker total and settles each stand once.
  Solitaire undo restores its Vegas balance and rejects face-down/invalid moves.
  Juggalo 31 recognizes a dealt 31 and rejects out-of-turn/after-round actions.
- Air hockey resumes after menu navigation and bounds paddle momentum. Runner
  swipes handle cancelled pointers; pinball releases controls on focus loss.
- Solo clocks and the Joker Card Four speed timer stop advancing while hidden.
  Its clock survives full-column clicks; changing modes starts a fresh round.
- Invalid stored score types cannot prevent startup. Sound preferences persist.
  Keyboard shortcuts respect help dialogs. Browser zoom and reduced motion work.
- Phone layouts keep game controls with the playfield and condense solitaire
  statistics. Badge notices stay hidden until earned.

## Sprite and Gathering Camper update

Repaired 52 sprites, including the Camper selection icon/logo, 25 campground
objects, checker tokens, pickups and three Joker Card pucks. The replacement art
keeps opaque dark interiors and transparent margins. Broken text-button cuts and
score plates now use live text. Visible beverage branding has been replaced with
Joker Card art; internal game and storage IDs remain compatible.

Camper caches its scenery, draws one continuous horizon, and uses a fixed
simulation step. Touch controls respond on press and swipes act before release.
Cleared obstacles resolve once, fatal hits stop scoring, and focus loss pauses
the run. Rows leave a reachable lane and their spacing grows with speed.

Source PNGs, reviewed frame boundaries and generation prompts are in
`assets/sprites/`. Run `node scripts/import-sprites.mjs` to rebuild the embedded
WebP sprites after changing those sources. This preserves alpha rather than
treating dark object pixels as background. The exported game remains a single
self-contained HTML file.

Local 4× CPU-throttled Chromium sampling (390px viewport, 2× pixel ratio) measured
median simulation/draw work of 1.4ms before and 1.0ms after; p95 was 2.4ms and
1.8ms. This is a local rendering-cost comparison, not a guaranteed device FPS.

## Online play and test limits

Invite-code multiplayer uses ordered WebRTC data channels. Quick matchmaking
also relies on third-party public MQTT brokers. The built-in ICE configuration
uses public STUN servers and **does not include a TURN relay**; restrictive
networks may prevent connections. Failed invite connections now time out with
recovery instructions. Public broker availability and cross-network connectivity
are not guaranteed by the automated suite.

All fifteen online games are tested with real Chromium peers on the same machine,
without public brokers or STUN. Local game flows and layouts are also tested in
Playwright WebKit. WebKit peer connections in the macOS test runner require public STUN rather
than only mDNS host candidates, so those network-dependent checks are opt-in:
`ARCADE_NETWORK_TESTS=1 npm test`. The default suite stays independent of public
servers. Real Safari/iOS hardware and cross-network online play still need field
testing.

The suite uses the existing `window.ARCADE` hooks to construct hard-to-reach rule
and restart cases, alongside actual pointer/keyboard interactions. It does not
establish that every game is defect-free.
