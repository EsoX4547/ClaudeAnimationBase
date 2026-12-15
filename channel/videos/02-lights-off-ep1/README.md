# 02 Lights Off, episode 1 (Shorts, 50.25 s)
Brief: brief.md (its GLOBAL STYLE block is ignored; locked channel style used, night palette).
1. Voice (Enes, not in git): `python3 tr.py` (faster-whisper small) → words_raw.json; `python3 cut.py .3` shrinks gaps (sentence gaps 0.3 s, 0.75 s before "You buried him yourself", ~1.5 s tail) → voice_cut.wav; ffmpeg atempo 1.04 → voice_final.wav (50.26 s); words.json.
2. Picture: index.html + lib.js (night world, Juno, the Drawn, back view) + char.js/light.js. `node r.mjs frames a b` in 4 parallel ranges (~110 s each). Fonts: Saira Stencil One (captions), Permanent Marker (road paint), both OFL.
3. Sound: `python3 mix.py .5` (lemo-opuscar sampler: contrabass/cellos/tremolo violins/piano/gran cassa; synth drone, braams, risers, heartbeat; procedural SFX) → mix.wav.
4. ffmpeg mux, loudnorm −14 LUFS.
