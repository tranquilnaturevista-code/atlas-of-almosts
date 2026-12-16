[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tranquilnaturevista-code/atlas-of-almosts/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tranquilnaturevista-code/atlas-of-almosts/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

# Atlas of Almosts

Every picture has a twin — and between the two paintings, a few details
quietly drifted. The moon filled in. A fox slipped away. The octopus
clerk lost her post cap while nobody was looking.

**Entry for the [make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)**
($100, 50 places, closes 2026-12-17 04:00 UTC).

## The three pictures

1. **Observatory Ridge** — aurora over a copper dome, a keeper's cabin
   and a fox in the snow; eight details drifted between the original
   and its twin.
2. **The Caravan Oasis** — a resting camel, a striped tent and a duck
   on the pond at noon; nine things are not quite as they were.
3. **The Coral Post Office** — a yellow submarine, a turtle postman and
   an octopus clerk on the reef; ten differences hide in the mail.

Every scene is painted procedurally on canvas in code — gradient skies,
aurora ribbons, dune shadows, sun rays through water — with no image
files at all. The same paint function renders both panels; a flag flips
only the deliberate differences, and all decorative scatter is seeded,
so the pair is identical everywhere else.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://127.0.0.1:8126/). It plays fully offline from its own files.

- **Click either picture** where they differ. A golden ring marks the
  find on both panels at once, the big counter of what's still hiding
  drops, and the music box climbs a pentatonic ladder.
- **Wrong clicks** cost 25 points and add five seconds to the clock.
- **Compass hints** (3 per picture, 15-second cooldown): the glow
  settles near one of the remaining differences — near, never exactly on.
- Finish a picture to earn **one to three stars** (time, misses and
  hints all count) and unlock the next. Progress is saved locally.
- **Keyboard**: arrow keys (or WASD) aim the crosshair, `Tab` switches
  picture, `Enter` marks, `H` hints, `R` restarts, `M` mutes, `1`–`3`
  jump between unlocked pictures.
- All sound is synthesized with WebAudio — music-box chimes, a wooden
  knock for a miss, a quiet waltz underneath. No audio files.

## Repository layout

- `game/` — the playable game: `index.html` plus plain ES modules in
  `game/src/` (`scenes.js` paints the pictures, `art.js` holds the
  shared brushes, `main.js` the rules, `audio.js` the music box).
- `screenshots/` — real renders of the game's `?shot=` scenes; the first
  by name is the cover.
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with
  `buildDossier` from `vendor/makefun-game.ts`, copied unchanged from
  the competition kit.
- `serve.ts` — a tiny static server for local play and screenshots.
- `shots.json` — which `?shot=` scene each screenshot renders.

## License

MIT — see `LICENSE`.
