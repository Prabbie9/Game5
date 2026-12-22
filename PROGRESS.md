# Progress note

Read this first when told "continue".

- [x] Story flowchart: docs/STORY.md
- [ ] Paint characters and backgrounds (tools/art/gen.py, prompts.py; raw art in /opt/art/out)

Tools: FLUX.2 klein 4B (Apache-2.0) on CPU, venv at /opt/art/venv. If /opt/art is gone, re-create the venv and download black-forest-labs/FLUX.2-klein-4B with snapshot_download.

raw audio: tools/sound/make_sound.py builds game/assets/sound (flute samples from Univ. of Iowa MIS go in /opt/art/snd)
- [x] game/dialogue.js written
- [x] sound built
