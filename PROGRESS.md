# Progress note

Read this first if the work was interrupted, then check which files exist.

**The game is playable from start to finish, with all three endings.** Open `game/index.html`.
What is left is painting work and final checks.

## Done
- Story, flowchart, trust rules, what changed and why: `docs/STORY.md`
- All dialogue and choices: `game/dialogue.js`. Voice list: `game/voices/recording script.txt`
- Engine, duels, sound, menus, saving, phone and desktop layouts: `game/js/`
- Paintings tuned (camera, blinking, talking, wind, candlelight) at the end of `game/js/shots.js`.
  A shot with no `tune(...)` line there has not been reviewed yet.

## Left
1. Paint the shots still missing: every name in `tools/art/shots.py` with no picture in the painter's output
   folder. Rejected ones already have new wording there.
2. Review each new painting, add its `tune(...)` line, run `finish.py`, then `build.py`.
3. Play all three endings in a browser with the final art. Check phone and desktop screenshots.
4. `python3 tools/build/build.py --zip`, unzip somewhere else, play that copy, hand over the zip.

## Tools
- `tools/art/shots.py` writes the paint list; `gen.py` paints it (resumable, about 2 to 3 minutes each);
  `touch.py` has the retouches; `finish.py` makes final pictures and depth maps; `zoom.py` measures eyes and mouths.
- `tools/build/build.py` packs everything into `game/`. `voices.js` rewrites the recording script.
- `tools/test/branches.js` walks every path; `voice.js` checks voice timing; `play.js` plays a route in a real browser;
  `walk.js` stops at chosen moments for screenshots; `pose.js` shows duel frames; `shots.js` shows single scenes.
- The painter and its model live in `/opt/art`, outside the repo. A fresh machine needs them downloaded again
  (FLUX.2 klein 4B, Depth Anything V2 Small). Finished art is already in `game/`.
