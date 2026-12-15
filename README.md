# lantern-twin-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/prabowo888888-cmyk/lantern-twin-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/prabowo888888-cmyk/lantern-twin-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Lantern Twin: Harbor of Small Lies** is a spot-the-difference hunt set in a
harbor at dusk, painted entirely with canvas vector shapes — a striped
lighthouse, market stalls under sagging lantern strings, a clock tower, two
sailboats, and a cat who owns the best crate on the dock. The Twin panel
looks like the Original until you lean in: the moon has quietly filled in, a
lantern blushes pink, the cat has slipped away. Every scene is drawn twice by
the same code, with the Twin's small lies switched on one flag at a time, so
each difference is a deliberate change hiding in the crowd rather than a
smudge you have to squint at.

Three hunts raise the stakes. First Dusk hides seven bold lies, Market Hour
buries nine in a busier quay, and the Harbor of Small Lies whispers twelve —
a burned-out string bulb, a third porthole, a tail curling the wrong way.
Click either panel where the pictures disagree and a pulsing gold ring with a
check badge marks the find on both. Chains build a streak bonus, a wrong
click costs five seconds and a shake, and the timer bar across the top heats
from green to red as it drains. Stuck? The hint button pulses one quadrant of
the scene for 150 points, then cools down so it stays a rescue, not a crutch.

The keyboard plays too: arrow keys steer a magnifier ring, Tab swaps panels,
Enter guesses, H hints, R restarts, and 1–3 jump between levels. Sounds are
synthesized live with WebAudio oscillators — a chime that climbs with your
streak, a low thud for a miss, a little arpeggio when the last lie falls.
There are no image or audio assets and no network requests; the whole harbor
is code, split into one-job modules under `game/src/` (`scene.js` paints,
`differences.js` lists the lies, `render.js` frames the hunt, `input.js`
listens, `audio.js` sings, `game.js` keeps score).

## Run it

Serve the `game/` folder with any static file server and open it in a desktop
browser, for example:

```sh
python3 -m http.server -d game 8080
# then visit http://localhost:8080
```

To produce the make.fun hand-in bundle (a copy of `game/`, the screenshots,
and `dossier.json`) with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
