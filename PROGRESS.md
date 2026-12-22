# Progress note

Read this first when told "continue".

- [x] Story flowchart: docs/STORY.md
- [ ] Paint characters and backgrounds (tools/art/gen.py, prompts.py; raw art in /opt/art/out)

Tools: FLUX.2 klein 4B (Apache-2.0) on CPU, venv at /opt/art/venv. If /opt/art is gone, re-create the venv and download black-forest-labs/FLUX.2-klein-4B with snapshot_download.

raw audio: tools/sound/make_sound.py builds game/assets/sound (flute samples from Univ. of Iowa MIS go in /opt/art/snd)
- [x] game/dialogue.js written
- [x] sound built
- [x] engine first pass: game/js/{audio,stage,ui,story,main}.js, tools/build/style.src.css (still to do: fighters.js, shots.js, tools/build/build.py)
- [ ] shot paintings running from tools/art/shots.py into /opt/art/out
- [x] duel fighters: tools/art/body.py (inflates m_NAME.png paintings), game/js/fighters.js. Check poses with tools/test/pose.js
