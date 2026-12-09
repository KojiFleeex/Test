# Reference study (S08, user's two military-comedy refs) — what makes them work, mapped to our engine

Private study: refs are never committed or copied; these are OUR notes on techniques, not their content.

## Shot grammar (biggest gap to the refs)
- They change camera HEIGHT, lens and mood every 2-3 s; we used to repeat one chest-height medium.
- Quota per 10 s of video: 1 macro/insert (prop fills frame, deep DoF blur), 1 low hero angle (lens 0.3-0.6 m, sky
  behind), 1 high/aerial or POV. Inserts show the noun the narrator says (the tank wobbling, the stamp, the map).
- POV shots sell a story beat (gun sight, binoculars): world.js S08 `mask` = camera-attached plane with two
  vertically stretched circles + reticle, fov 10-13.
- Every narrated noun gets a LITERAL or IRONIC picture; one sight gag per ~15 s; end on a callback punchline.

## World
- Something in the foreground of nearly every frame (grass at the lens, sandbags, a cart, a table edge).
- Textured surfaces everywhere (stone blocks with ink outlines, brick + mortar, wood grain, cobbles) — engine:
  textures.js stoneWall/brickWall/woodPlanks/plaster with worldUV; military.js steelTex (rivets, seams, mud,
  stencils), canvasClothTex, crate stencils; city.js facades.
- Ground clutter + worn earth patches + patchwork crop fields seen from height; telegraph lines, haystacks.
- Crowds: dense rows with banners for an "army" (instance clones in back rows, hero cards in front).

## Light + colour
- Saturated blue sky with readable cumulus, low warm sun with long shadows, one mood per sequence:
  day → dusk (pink/orange) → night (deep blue, warm lanterns with glow sprites, cards tinted blue) → dawn gold.
- Night: desaturate grade (sat ~.9) and tint cards (.58,.62,.82) or grass glows daylight green.
- Practical lights in every interior (lantern, radio dial, desk lamp) + vignette .35.

## Characters
- Expressions change on the key word and are SPECIFIC (smug flex, jaw-drop, dizzy, laugh). Never an angry face
  on a neutral line (reads as anger at the subject).
- Hands hold props (brush, sketchbook, tape, mic, notebook, tray) — 3D props at CA.handWorld(card, pose, side).

## FX + text
- Onomatopoeia labels on sound beats (VROOOM, CLANG, PSSSH), counters that reach the spoken number ON the word,
  sound rings travelling out, dust trails behind vehicles, wobble on rubber props, stamp slam + zoom punch.
- Explainer inserts on cream grid paper drawn stroke by stroke (military.js `paper()`, `inkLine`, `inkText`).
- Labels always inside the title-safe box (vfx.js clamps) and never over a shop sign or a face.

## Cuts
- Mostly hard cuts; travels only inside one set; dissolves only for time jumps.
