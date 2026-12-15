# Channel style bible (LOCKED, approved by Enes 2026-12-15)

Every video on the channel uses this style, this character and this lighting. Do not change them without Enes's explicit say-so.

Approved references:
- Character: `model-sheet-v2.png`, `hareket-testi-v2.mp4`
- Lighting: `isik-testi-v1.png`
- Code: `rig/char.js` (character), `rig/light.js` (lighting), `rig/frame.html` (approved lighting scene)

## 1. Surfaces (master art style)
- 2D flat vector, lineless modern game-art look. Characters, environments, props and FX all share it.
- Zero black outlines or ink lines. Form comes only from colour blocks and value contrast.
- Bold, slightly angular, faceted shapes; strong readable silhouettes. Organic things (hair, foliage, clouds, rocks, cloth) are simplified into clean facets too.
- Hard cel-shading: 2-3 flat tones per surface (base, sharp geometric shadow, small crisp highlight). Light from the key light's side.
- Palette: slightly desaturated, matte, earthy/atmospheric bases with deliberate bold focal accents. No neon, no mud.
- Backgrounds in 2D parallax layers (fg / mg / bg). Distance = lighter, lower-contrast, warmer/hazier shapes. No camera blur.
- Assets modular and rig-ready.
- NEVER: black outlines, 3D-rendered look, soft or blurry shading on surfaces, photo textures, anime/manga, sketchy pencil lines, painterly effects.

## 2. Lighting (the exception: light may be soft)
Reference: the YouTube channel Ricks Clips (@RicksClips3000), translated into our flat style.
- Warm, natural key light (golden hour by default): sun disc with stepped flat halo rings.
- God rays from the key light, low opacity, with drifting dust motes inside them.
- Glow/bloom ONLY from light sources and lit edges (sun, lamps, fire, screens, metal glints, rim light). Never bloom bright surfaces (white shirt stays a surface).
- Rim light: thin warm strip on the edges of characters/props facing the light (two widths: thin bright + wider orange, ~55%).
- Star-shaped glints on metal, gold, glass, cars, coins.
- Long, hard-edged flat cast shadows away from the light.
- Warm-cool split: warm light, cooler shadow sides.
- Grade: warm soft-light lift + gentle vignette.
- Other times of day/interiors follow the same rules with a different key (moon, lantern, window, screen).

## 3. Main character (in every video)
Young man, warm tan skin, short tight curly black hair (no hat), beige short-sleeve overshirt with rolled cuffs and chest pockets worn open, white tee, dark belt, baggy dark-brown cargo pants bunched at the ankle, grey sneakers.
Palette: skin #c98a5e / #a76a44 / #dda27a; hair #241c18 / #140f0d / #3b2f28; shirt #c8b38c / #a6916b / #dcc9a3; tee #ebe7de / #cdc7ba; pants #4a3527 / #35251b / #5d4434; shoes #8d8f87 / #6b6d66 / #d7d3c7.
Expressions: neutral, cheerful, determined, surprised, playful. Rig: arms (shoulder/elbow), head tilt, blink, talk (mouth open 0-1), breath, bob.
Original reference sheet (`reference-sheet.png`) is superseded: no cap, no olive/navy/black.

## 4. Formats
- Shorts: 15-45 s, 1080x1920. Long-form: 16:9.
- Topics: stories and information, with comedy.
- Narration: Enes's own recorded voice (no TTS). Lip-sync to his audio.
- For style checks, send a single still frame, not a video.

## 5. Production notes
- No GPU in the cloud container: canvas2D render, ~40 fps at 1080x1920.
- Render pages expose `window.render(t)` and `window.READY`; frames via Playwright, then ffmpeg.
