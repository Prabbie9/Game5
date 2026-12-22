# Progress note

Read this first if the work was interrupted, then check which files exist.

**The game is finished.** Open `game/index.html`, or build the zip with `python3 tools/build/build.py --zip`.

## Done
- Story, flowchart, trust rules, what changed and why: `docs/STORY.md`
- All words and choices: `game/dialogue.js`. Voice list: `game/voices/recording script.txt`
- Every painting, tuned (camera, blinking, talking, wind, light) at the end of `game/js/shots.js`
- Duels, sound, menus, saving, desktop and phone layouts
- Tests passed: every path, all three endings in a browser, mouse, keys, swipes, saving, menu, subtitles off,
  lost duels, unanswered choices, and the unzipped copy

## Not checked
- Smoothness on a real graphics card or phone (this machine had none), and Safari or Firefox
- How the sound feels by ear (measured only)

## Tools
- `tools/art/shots.py` writes the paint list; `gen.py` paints it (resumable, about 2 to 3 minutes each);
  `touch.py` has the retouches; `finish.py` makes final pictures and depth maps; `zoom.py` measures eyes and mouths.
- `tools/build/build.py` packs everything into `game/`. `voices.js` rewrites the recording script.
- `tools/test/branches.js` walks every path; `voice.js` checks voice timing; `play.js` plays a route in a real browser;
  `walk.js` stops at chosen moments for screenshots; `pose.js` shows duel frames; `shots.js` shows single scenes.
- `hands.js [folder]` plays with real clicks, keys and swipes; `smooth.js` measures frame-to-frame jumps and sliding feet.
- The painter and its model live in `/opt/art`, outside the repo. A fresh machine needs them downloaded again
  (FLUX.2 klein 4B, Depth Anything V2 Small). Finished art is already in `game/`.
