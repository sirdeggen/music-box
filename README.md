# Music Box

A calm storybook game for an iPad (a PWA), played with pins on a brass cylinder. Old Mr. Orlo, who mends music boxes, has gone to see the sea for the winter and left Audrey his key. One by one her friends come with a feeling and a small trouble, and she sets pins so that the music fits: fast or slow, the sun comb or the moon comb, steps or leaps, a pattern, a mirror, a question and its answer, a round. Each friend gets a box with a figurine she chose and gives back a few notes Mr. Orlo once hummed; on Lantern Night they join into his own tune, and Audrey makes him a thank-you.

Eighteen puzzles in five chapters, each adding one idea (pins as notes, gears, major and minor, form, rounds), a cabinet of boxes that grows as she plays, and a free-play pin bench from the first minute. Everything is spoken as well as written, the game is fully playable in silence, and nothing can be lost or wrong.

The look is porcelain and moonlight: pearl, silver, periwinkle and lavender, frosted glass and rose-gold gears. All art is drawn in code (SVG and canvas); there are no image requests.

## Controls

- Tap a hole to press a pin in; tap a pin to lift it out; drag a pin to move it; drag from the dish or tap the dish first.
- Turn the crank (drag round it, or use the arrow keys) to move the comb by hand; **Play** plays one lap.
- Gears set the speed, the sun and moon comb set the key, **Help** gives a look, a ghost pin, then a demonstration. Help is always free.

The tunes (Hot Cross Buns, Mary Had a Little Lamb, Twinkle Twinkle Little Star, Frère Jacques, Au Clair de la Lune, Ode to Joy) are traditional or in the public domain. Fonts are Great Vibes and Quicksand (SIL Open Font Licence). Voices are made by a computer (Supertonic 3).

## Develop

```bash
npm install
npm run dev
```

`docs/DESIGN.md` is the design and the story; `scripts/play.mjs` is the acceptance script the studio gate runs.

## Test & Build

```bash
npm test        # rules, all 18 puzzles (solvable, and how many solutions), hints, save and migration, layout, sound, tunes
npm run build
npm run icons   # redraws the app icons
```
