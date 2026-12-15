# 01 Gün batımı (Shorts, 30.3 s, loop)
Source for the first channel Short. Voice: Enes's recording (not in git), cut 0.55 s to 30.85 s → voice_cut.wav.
1. Whisper (faster-whisper small) → words.json; shifted −0.55 s → words_cut.json; RMS per frame → env.json (lip-sync).
2. `node r.mjs frames 0 909` (3 parallel ranges ≈ 85 s), `node r.mjs stills <t…>` for checks.
3. `python mix.py` (lemo-opuscar venv: Salamander piano loop at 63.37 bpm = 8 bars = 30.3 s, pad, procedural SFX, voice ducking) → mix.wav.
4. ffmpeg mux, loudnorm −14 LUFS.
