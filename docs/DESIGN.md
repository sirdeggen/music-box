# Music Box: design document

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `## music-box` brief in `docs/BRIEFS.md`. This file turns them into a build. Where this file chooses, it chooses once; there are no options left for the engineer. Every number, string, colour and puzzle below is final unless a test in section 9 proves it unworkable (then fix the data, not the rule, and say so in the commit).

Reference data and code live in two appendices at the end (rules, puzzle data and a verifier). The puzzle data in section 4 was generated from that code and was checked by running the verifier: every stored solution passes, no puzzle starts solved, and solution counts are listed.

## 0. The game in one paragraph

**Music Box** is a calm storybook about empathy and gratitude, played with pins on a brass cylinder. Old Mr. Orlo, who mends music boxes above the clock shop, has gone to see the sea for the winter and left Audrey his key. One by one, friends come to her with a feeling and a small trouble: Mia cannot keep still before Lantern Night, Hugh has lost his kite to the wind, Olivia forgets the dance steps, Luke wants to say sorry to Tristan, and Bella's round keeps turning into a muddle. Audrey listens, sets pins on the cylinder so that the music fits the feeling (fast or slow, sun comb or moon comb, steps or leaps, a pattern, a question and its answer, a round), and gives each friend the box, with a figurine she chose. Each friend gives back a few notes Mr. Orlo once hummed to them. On Lantern Night the notes join into his own tune, and Audrey makes him a box to say thank you. Her cabinet of boxes stays open to visit, mend and play, and free play is a pin bench from the first minute.

Look: **porcelain and moonlight**. Pearl, silver, periwinkle and lavender, frosted glass, rose-gold gears, a snow globe that turns with the melody. Cool and high-key, never beige, never wood.

## 1. Audit: what stays, what goes, and why

I built the current game (`npm run build`, preview at 1024x768 and 768x1024), looked at screenshots of the title, the bench (both orientations) and the three picture screens (Comb, Tunes, Shelf), and read `src/games/music-box/` (the logic, sound, save, layout and crank files in full; `play.js`, `view.js`, `art.js` and `game.css` for their structure, events and styles), `src/kit/`, `src/cast.js`, `src/sound.js` and the test names. What exists: a title with five peg-style people and a wooden box, then one screen: a punched **paper roll** of 32 columns by 11 rows (352 buttons, about 56 px each), a vertical comb of brass teeth on the left, a wooden side rail (Home, Comb, Tunes, Shelf, Wind it up), and a six-slot shelf of kept rolls. The Comb, Tunes and Shelf screens are full-screen pickers of four wooden slabs, each with one small icon and, on Tunes, only a faint dotted preview and no printed name: large empty areas. There is no story, no puzzle, no goal, no voice, no hint, no Continue or New game, and no grown-ups note. Things worth keeping from `play.js`: the crank is a `role=slider` with arrow-key support, a wind-up button books columns on the audio clock, the screen respects `prefers-reduced-motion`, and a dev-server shortcut (`?musicbox=`) exists.

### 1.1 Against the Montessori and calm rules

| Rule | Current game | Verdict |
|---|---|---|
| Nothing can be lost, no buzzer, no timer | A hole is only punched or patched; no scoring | **Keep this property everywhere** (it is the best thing in the code) |
| Concrete before abstract | Opens on 352 identical holes; nothing says what a hole means | Fail. Replace with one pin and one dimple first (section 4, chapter 1) |
| One difficulty isolated at a time | Everything at once: pitch, time, chords, percussion, four timbres | Fail. One new idea per puzzle |
| Control of error in the material | None; any set of holes "sounds pleasant" because the scale is pentatonic | Replace with lamps, a glowing scarf and silver threads (section 3.2) |
| Real knowledge, correct words | The pentatonic comb cannot play the tunes it names: `frere` uses E G A where Frère Jacques goes E F G, and `joy` has the same fault | Fail. The new comb is a true diatonic octave (C D E F G A B C), checked note for note |
| A virtue carried by what she does | None | New story (section 2) |
| Hands-on, forgiving | Drag-punch and a heavy crank are good; cells are 56 px | Keep crank and drag; cells become at least 64 px |

### 1.2 Against the brief and the bible

The brief asks for **pins on a cylinder**, time left to right, pitch up and down, gears, major and minor, rounds, and a cabinet of boxes with figurines. The current build is a paper roll with a percussion row: wrong material, wrong sounds (a music box has no drum, woodblock or shaker, and no marimba or organ comb), wrong notation (pentatonic only). Visually it is the beige wooden-toy look the bible says to leave, with peg people. It does not use `createVoice` at all, and `src/voice/speakers.js` has no `music-box` narrator.

### 1.3 Keep, adapt, delete

**Keep and adapt** (move into the new module layout of section 9; the tests for these stay or are adapted):

- `logic.js`: `pointerAngle`, `angleDelta`, `moveByAngle`, `stepsCrossed`, `positionAfter`, `columnTime`, `armWindow`, `stepSeconds`, `LOOKAHEAD_SEC` (the audio-clock scheduling that books a column ahead of the frame). They become `src/games/music-box/sweep.js` (the comb sweep) with `STEPS_PER_TURN = 8`.
- `crank.js` (`FOLLOW`, `DRAG`, `followPosition`, `dragSpin`): the crank has real weight; unchanged. The crank also keeps its `role="slider"`, aria value and arrow-key handling from `play.js`.
- `sound.js`: the synthesis helpers (`amp`, `tone`, `tick`, `noiseBuffer`, `track`, `silence`, `stopSounds`, `strikeAt`) and the `comb` and `bells` timbre tables (`marimba`, `organ`, `drum`, `wood`, `shaker` are deleted).
- `save.js` patterns: `plain()`, field-by-field cleaning, `try/catch` around storage, key `sparkle-music-box`. The payload is replaced by v3 (section 8); the legacy payload is migrated, not thrown away.
- `layout.js`: `cellFromLocal` / `nearestIndex` generous snapping (the gap between holes still counts, `SLOP` pixels past the edge still count); constants are rewritten for 64 px cells.
- `src/kit/motion.js` (`loop`, `approach`, `ease`), `src/kit/touch.js` (`trackDrag`, `hits`, `SLOP`), `src/press.js` (`bindPress`, `hushPointers`). `src/kit/wood.js` is not used any more (it draws the wooden toy look); delete it and `test/kit-wood.test.js` if nothing else imports it (check with grep; the hub does not, this repo is standalone).
- The four public-domain tunes become free-play tunes, **re-pinned truthfully** (section 5.3).

**Delete**: `art.js` (peg people, wooden box), `view.js`, `game.css`, `play.js` (a rewrite, section 9), the percussion rows, the marimba and organ combs, the 11-row 32-column grid as the default screen, the `STAMPS` shelf as such (they become the free-shelf figurines), `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt` (Fredoka licence), dead tests in `test/music-box.test.js`, and every beige colour in `index.html`, `manifest.webmanifest`, `make-icons.mjs` and `meta.js`.

**New**: story, 18 designed puzzles with a checked rule engine, the rendering and character art, Wren the clockwork helper, the gear train, the follower comb, the cabinet, the drawer, free play, voice, v3 save.

### 1.4 Distinct from its neighbours

Nearest siblings are `twinkle-tunes` (stained glass at night; listening and echoing by ear, a staff), `bakery` (blue snow evening) and `sparkle-pop-sky` (night sky). Music Box stays **cool, high-key, matte-and-gloss porcelain** (pearl, not jewel; no leading; no lead lines), the notation is **pins and dimples on a plate**, not a staff, and the puzzles are **rule discovery** (patterns, mirrors, rounds), not echo-by-ear. Its snow is a snow globe's: small, slow, inside glass. No aurora, no stained glass, no warm cream kitchen.

## 2. Story bible

### 2.1 Premise and virtue

Mr. Orlo, the box-maker, has gone away for the winter and trusted Audrey with the workshop. The boxes "will tell her what to do": every box needs a friend's feeling. The virtue is **empathy**, shown by what she does: she looks at a face, listens to what is said, chooses a speed, a comb and a shape of tune that fits that feeling, and chooses a small figurine that shows she noticed. The second virtue is **gratitude**: every friend gives back something small that Mr. Orlo once gave them (a hummed phrase), she keeps those phrases in his drawer, and on Lantern Night she turns them into a gift for him. Nothing is lectured. A figurine that does not quite fit is not wrong: the friend is kind about it, the lamp in the cabinet glows a little less warmly, and **mending it later** (changing the figurine) is a gentle act that makes the lamp glow fully and earns a new line.

### 2.2 Cast

People come from `src/cast.js` (names, pronouns, hair colours and `SKIN`). They are drawn as lightly glazed illustrated children (section 6.5), not pegs and not dolls. Nobody is hurt or punished; the "quarrel" is one unkind remark, mended.

| Who | Source | Situation (not a trait) | Voice (`src/voice/speakers.js`) |
|---|---|---|---|
| **Audrey** | `CAST.audrey` (golden blonde ponytail) | The player. Silent in dialogue; her hands do the work | none |
| **Mia** | `CAST.mia` (black hair, long) | Lantern Night is tomorrow; she cannot keep her feet still | `mia` (F5) |
| **Hugh** | `CAST.hugh` (auburn, short) | The wind took his kite over the hill; he walked home with the string | `hugh` (M1) |
| **Olivia** | `CAST.olivia` (pale blonde, bun) | She must lead the lantern dance tomorrow and keeps losing the steps | `olivia` (F5) |
| **Luke** | `CAST.luke` (dark brown, swept) | He called Tristan's drawing silly, and cannot find the words to say sorry | `luke` (M1) |
| **Tristan** | `CAST.tristan` (sandy, short) | Hurt by Luke's remark, he sits alone by the pond with his sketchbook | `tristan` (M1) |
| **Bella** | `CAST.bella` (chestnut, long) | Her group's round turns into a muddle when the voices chase each other | `bella` (F5) |
| **Mommy** | `CAST.mommy` | Stands with the friends in the finale (line 5.fin6). She has **no lines** | none |
| **Mr. Orlo** | invented, fictional | The box-maker. Seen only as a coat on a peg, a handwriting, and on Lantern Night as a figure in a long scarf (a long coat, round spectacles that glint, white whiskers and a kind face, drawn in the same lit style as the children). His lines are read by the **narrator** | `narrator` |
| **Wren** | invented | A porcelain and clockwork wren who lives on the lid. The helper. Chirps (sound), never speaks | none |
| Narrator | `NARRATORS['music-box']` | add `'music-box': { voice: 'F3', speed: 0.8, pitch: 1 }` in `src/voice/speakers.js` (the only allowed edit there) | F3 |

Pronunciation (`respell` map passed to `voice.speak`): `Orlo: 'Orlow'`, `Frère: 'Frair'`, `Jacques: 'Zhahk'`, `clair: 'clair'`, `lune: 'loon'`, `Quicksand` is never spoken. Lines that contain `Au Clair de la Lune` are spoken as written with `respell: { Clair: 'clair', lune: 'loon' }`.

### 2.3 How the virtue shows in play

- **Listening before acting.** Friends state their feeling in one or two lines and show it in their pose. The tags, the scarf stripes and the hints all point back at the friend, never at a score.
- **Fit, not right/wrong.** A tune is finished when it fits the friend. Every puzzle has many solutions or one clearly reasoned one; none says "wrong".
- **The figurine choice (gift scene).** After each friend's last puzzle Audrey picks one of three figurines for the box. One fits (full glow), one is kind but close (medium glow), one misses (soft glow). The friend answers warmly in all three cases but honestly says what they love. In the **cabinet** she can change any figurine ("Change", the mend); a changed-to-fitting box relights with a new line. Mending is shown as the good act it is: the narrator says one quiet line the first time she mends.
- **Gratitude.** Each friend answers the gift with thanks and a hummed phrase of Mr. Orlo's. Audrey keeps them in Orlo's drawer (four tiles: `a` from Mia, `b` from Hugh, `c` from Olivia, `d` from Bella, given at `2.mia.tile`, `2.hugh.tile`, `3.oli.tile`, `4.bella.tile`). On Lantern Night the tiles become the tune he hums (5.1), then she makes him a thank-you box in the form A A B A (5.3). Orlo's last line thanks **her**; her reply is an action, not a speech: she turns the crank.
- **Reconciliation.** Luke's question-and-answer tune (3.4) goes to Tristan; Tristan answers with a tune that can sing together with itself (4.2); the three of them sing a three-voice round (4.3). Two people who were out of step end in step: the musical idea and the story idea are the same idea.

### 2.4 Chapters at a glance

| Ch | Title | Place, time, weather | Friends | New ideas (one per puzzle) |
|---|---|---|---|---|
| 1 | The Workshop Wakes | Attic workshop above the clock shop; dusk; snow drifting past a round window | Wren | pin = note; high and low; time left to right; rest; hear then pin |
| 2 | Snow at the Window | The shop front under the clock; blue evening; heavy snowfall, lamp glow | Mia, Hugh | gears and speed; steps and leaps; sun comb and moon comb; a feeling is several things |
| 3 | Lanterns on the Hill | Hilltop; moonrise; clear and windy, scarves flying, lantern strings | Olivia, Luke | a pattern; form A A B; mirror (inversion); question and answer |
| 4 | Round the Frozen Pond | A pond under a full moon; deep night; still, mist lying on the ice | Bella, Tristan, Luke | the round; snug and rubbing; two parts; three parts |
| 5 | Lantern Night | The village square; midnight; snow has stopped, lanterns rising, bells | Orlo, all | phrases in order; the same pair snug on one comb and rubbing on another; a thank-you in form |

Each chapter ends at a quiet **resting scene**, the cabinet in that chapter's light, with three equal buttons: **Stay and look**, **Next chapter**, **Free play**. Nothing starts by itself. After the resting scene of chapter 3 in one sitting, the story offers its soft pause **once** (line `sys.pause`); the three buttons stay equal.

### 2.5 The ending

Orlo crosses the square as the bells ring twelve. Audrey gives him the box; he asks nothing; she winds it by turning the crank herself. It plays her thank-you while the camera slowly pulls back over the square: Mia dancing, Hugh with his chin up, Olivia counting the steps, Luke and Tristan side by side, Bella and the two of them singing the round. Snow begins again, softly. Then the ending card **"The cabinet stays open."** over the lit cabinet, and the three equal buttons **Stay and look**, **Free play**, **Play a puzzle again** (opens the cabinet's puzzle picker). There is no "Next chapter" after the end.

### 2.6 Final wording of every spoken and shown line

Format: **id | speaker | text**. Every line is shown on the ribbon (frosted glass, speaker button at its left) and spoken unless the speaker is `none`. Lines are at most 12 words except the grown-ups note. Quotation marks and dashes are not typed inside text (the Latin subset has them, but the voice reads cleaner without). Chapter and place cards are shown only. Say nothing in a line about being wrong. `{name}` marks nothing: there are no templates; all lines are final strings.

#### Opening (three full-bleed panels; tap Next, or Skip in the corner)

| id | speaker | text |
|---|---|---|
| op1 | narrator | Above the clock shop, Mr. Orlo mends music boxes. |
| op2 | narrator | This winter he has gone to see the sea. |
| op3 | narrator | He left Audrey the key, and a note on the bench. |
| op4 | narrator | Dear Audrey. The boxes will tell you what to do. |
| op5 | narrator | Listen to them, and listen to everyone. Orlo. |
| op6 | narrator | Snow falls outside. A little clockwork wren ticks awake. |
| op7 | narrator | This is Wren. Wren cannot talk, but Wren can help. |

Panels: **P1** op1, op2 (the clock shop seen from the lane, the attic window lit); **P2** op3, op4, op5 (the bench, the key, the folded note, Orlo's coat on its peg); **P3** op6, op7 (Wren waking on the open box lid, Audrey leaning in).

#### Chapter 1: The Workshop Wakes
Card: **The Workshop Wakes** / place line *Dusk. The attic workshop. Snow is falling softly.*

| id | speaker | text |
|---|---|---|
| 1.1.ask | narrator | Press a pin into the glowing dimple. |
| 1.1.done | narrator | The pin touched the comb, and the comb sang. |
| 1.1.fact | narrator | Each steel tooth of the comb has its own note. |
| 1.2.ask | narrator | Four dimples climb like stairs. Fill them all. |
| 1.2.done | narrator | Higher on the plate is a higher note. |
| 1.2.fact | narrator | Short teeth ring high. Long teeth ring low. |
| 1.3.ask | narrator | Fill the dimples. Leave the empty beats empty. |
| 1.3.done | narrator | An empty beat is a rest. The comb is quiet. |
| 1.3.fact | narrator | A music box cannot hold a note. It rings, then fades. |
| 1.4.ask | narrator | Press Hum. Listen. Then pin what you heard. |
| 1.4.done | narrator | You heard it, and you pinned it. |
| 1.4.fact | narrator | That tune is Hot Cross Buns. It is a very old tune. |
| 1.rest | narrator | The first box is done. It plays Hot Cross Buns. |

#### Chapter 2: Snow at the Window
Card: **Snow at the Window** / *Evening, blue and cold. The shop front. Snow is falling fast.*

| id | speaker | text |
|---|---|---|
| 2.arrive | narrator | Tap, tap. A girl in a plum scarf is at the window. |
| 2.mia1 | mia | I am Mia! Lantern Night is tomorrow, and I cannot keep still! |
| 2.mia2 | mia | Could a music box be quick, so my feet can dance? |
| 2.1.ask | narrator | Try the gears. Which one makes Mia's tune quick? |
| 2.1.done | narrator | A small gear driven by a big gear spins fast. |
| 2.1.fact | narrator | Fewer teeth, more turns. |
| 2.1.mia | mia | Yes! That is my speed! |
| 2.mia3 | mia | Now make it bounce. Tunes can jump, like me! |
| 2.2.ask | narrator | Make a quick tune with six notes and two big jumps. |
| 2.2.done | narrator | A step moves next door. A leap jumps over notes. |
| 2.2.mia | mia | My feet are dancing already! |
| 2.gift.mia | narrator | Mia wants to take it home. What should go on her box? |
| 2.gift.mia.fit | mia | Dancing shoes! They are exactly right. |
| 2.gift.mia.near | mia | A lantern, how pretty! But what I really want is to dance. |
| 2.gift.mia.off | mia | A snowflake. Lovely. I do wish it could dance. |
| 2.mia.thanks | mia | Thank you, Audrey. Mr. Orlo hummed this to me once. |
| 2.mia.tile | narrator | Mia hums a few notes. Audrey saves them in Orlo's drawer. |
| 2.arrive2 | narrator | Later, a boy walks slowly up the lane, holding a string. |
| 2.hugh1 | hugh | My kite flew off over the hill. The wind took it. |
| 2.hugh2 | hugh | I do not want a bright tune. Not tonight. |
| 2.3.ask | narrator | Listen to the sun comb. Then listen to the moon comb. |
| 2.3.hugh | hugh | That one sounds the way I feel. And slower, please. |
| 2.3.done | narrator | The moon comb lowers three teeth, a little. Lowered notes are called flat. |
| 2.3.fact | narrator | A tune that sounds like this is in a minor key. |
| 2.4.ask | narrator | Make Hugh a tune. His scarf glows as it fits him. |
| 2.4.hugh | hugh | Slow. Soft. Like snow settling down. |
| 2.4.done | hugh | It is still sad. But now it is not alone. |
| 2.4.fact | narrator | Slow, soft tunes can keep a sad feeling company. |
| 2.gift.hugh | narrator | Hugh wants to keep the tune. What should go on his box? |
| 2.gift.hugh.fit | hugh | A kite. It is flying again, a little. |
| 2.gift.hugh.near | hugh | A bird, riding the wind. Almost like my kite. |
| 2.gift.hugh.off | hugh | A snowman. That is kind. I am not feeling snowy. |
| 2.hugh.thanks | hugh | Thank you. Mr. Orlo hummed this when I was small. |
| 2.hugh.tile | narrator | Hugh hums a few notes. Audrey saves them too. |
| 2.rest | narrator | Two new boxes now. Both sing, in different ways. |

Note: `2.3.done` is two sentences; it is the one line allowed 13 words because the second sentence is the definition of the word *flat* (spoken as one line, shown on two ribbon rows). All other lines are 12 words or fewer; section 9's `lines.test.js` allows 13 for that id only.

#### Chapter 3: Lanterns on the Hill
Card: **Lanterns on the Hill** / *Moonrise, on the hill. The wind is blowing. Lanterns are being strung.*

| id | speaker | text |
|---|---|---|
| 3.arrive | narrator | Audrey carries the box case up the hill to the lanterns. |
| 3.oli1 | olivia | Tomorrow I must lead the lantern dance. I keep forgetting the steps! |
| 3.oli2 | olivia | If the steps made a tune, I could follow it. |
| 3.1.ask | narrator | Each step goes up two, then down one. Continue the pattern. |
| 3.1.done | narrator | A pattern is a rule you can keep going. |
| 3.1.oli | olivia | I can feel the steps now. |
| 3.oli3 | olivia | Now the dance says one thing twice, then something new. |
| 3.2.ask | narrator | Make a tune: A, A again, then a new B. |
| 3.2.done | narrator | A, A, B. Tunes love to say a thing twice. |
| 3.2.fact | narrator | The last note, called home, tells the ear the tune is finished. |
| 3.gift.oli | narrator | Olivia wants her tune for the dance. What goes on her box? |
| 3.gift.oli.fit | olivia | A dancer! Now I can see the steps. |
| 3.gift.oli.near | olivia | A drum! I can count along. But I want to see it. |
| 3.gift.oli.off | olivia | A star. Pretty! I wish it knew the steps, too. |
| 3.oli.thanks | olivia | Thank you. Mr. Orlo hummed this to me, long ago. |
| 3.oli.tile | narrator | Olivia hums a few notes. Audrey saves them. |
| 3.arrive2 | narrator | A boy stands by the lanterns, kicking at the snow. |
| 3.luke1 | luke | I said Tristan's drawing was silly. It was not. |
| 3.luke2 | luke | I cannot find the words. My words came out upside down. |
| 3.3.ask | narrator | Mirror the first phrase. Every step goes the other way. |
| 3.3.done | narrator | A mirror turns every step upside down. This is called inversion. |
| 3.3.luke | luke | That is it. That is how it should have gone. |
| 3.luke3 | luke | Now let it ask him. And then let it say yes. |
| 3.4.ask | narrator | The first phrase asks. The second answers, and comes home. |
| 3.4.done | narrator | A question leaves a tune open. The answer comes home. |
| 3.4.luke | luke | Thank you, Audrey. I will carry it to the pond. |
| 3.gift.luke | narrator | This box is for Tristan, from Luke. What should go on it? |
| 3.rest | narrator | Four new boxes now. One of them is a sorry. |

`3.3.done` and `3.2.fact` are also exempt (13 words max): they carry a new word. The gift scene for Luke's box has no reply line in this chapter: Tristan replies when he opens it in chapter 4 (`4.tristan.open.*`).

#### Chapter 4: Round the Frozen Pond
Card: **Round the Frozen Pond** / *Deep night. A frozen pond under the moon. Mist lies on the ice.*

| id | speaker | text |
|---|---|---|
| 4.arrive | narrator | Bella stands at the edge of the pond with a song sheet. |
| 4.bella1 | bella | Our song should chase itself, like a round. It gets muddled. |
| 4.bella2 | bella | Maybe the second voice should start later. How much later? |
| 4.1.ask | narrator | Slide the second comb. Sit snug, and enter after one phrase. |
| 4.1.done | narrator | One tune, chasing itself a phrase behind, is a round. |
| 4.1.fact | narrator | A round is also called a canon. |
| 4.1.bella | bella | Now we fit together! |
| 4.arrive2 | narrator | On a log by the ice, Tristan draws alone. |
| 4.tristan.open.fit | tristan | A drawing on a little easel. Someone noticed. |
| 4.tristan.open.near | tristan | A paintbrush. Somebody was thinking of me. |
| 4.tristan.open.off | tristan | A trumpet? Well. It is a kind tune, anyway. |
| 4.tristan2 | tristan | He said sorry in a tune. I will answer in one. |
| 4.tristan3 | tristan | And I want us to sing at once, without rubbing. |
| 4.2.ask | narrator | Eight notes. Each pair, four beats apart, must sit snug. |
| 4.2.done | narrator | Your tune can sing together with itself. |
| 4.2.fact | narrator | Thirds, fifths and sixths sit snug. Neighbours rub. |
| 4.2.tristan | tristan | That is us. Different, and together. |
| 4.arrive3 | narrator | Luke comes slowly across the snow. |
| 4.luke1 | luke | Tristan, I am sorry. |
| 4.tristan4 | tristan | I know. I heard it. |
| 4.bella3 | bella | Three of us! Three voices, one tune. |
| 4.3.ask | narrator | Three voices, three beats apart. Every trio must sit snug. |
| 4.3.done | narrator | Three tunes at once, and not one rubbing. |
| 4.3.fact | narrator | Notes sounding together make a chord. |
| 4.gift.trio | narrator | Three friends, one box. What should go on it? |
| 4.gift.trio.fit | bella | Three together. That is exactly us. |
| 4.gift.trio.near | bella | A bell. We will ring it first, then sing. |
| 4.gift.trio.off | bella | A fox! He can listen, at least. |
| 4.bella.thanks | bella | Thank you, Audrey. Mr. Orlo hummed the end of this to me. |
| 4.bella.tile | narrator | Bella hums the last notes. Audrey saves them. |
| 4.rest | narrator | Six boxes now. Three friends sing in a round. |

#### Chapter 5: Lantern Night
Card: **Lantern Night** / *Midnight, in the village square. The snow has stopped. Lanterns rise.*

| id | speaker | text |
|---|---|---|
| 5.arrive | narrator | Lanterns rise over the square. Mr. Orlo's chair is empty. |
| 5.drawer | narrator | Audrey opens Orlo's drawer. Four little tunes are waiting. |
| 5.1.ask | narrator | Put the four tunes in order. Press Hum to hear Orlo's. |
| 5.1.done | narrator | Four small tunes made one: Au Clair de la Lune. |
| 5.1.fact | narrator | It means, by the light of the moon. |
| 5.bella4 | bella | Orlo's moon box has a round. It rubs on the moon comb! |
| 5.2.ask | narrator | Mend the round for the moon comb. Change only a few pins. |
| 5.2.done | narrator | Mended. A pair can sit snug on one comb and rub on another. |
| 5.2.fact | narrator | D and A are snug. D and A flat rub. |
| 5.arrive2 | narrator | Mr. Orlo is coming across the square. Audrey wants to give him something. |
| 5.3.ask | narrator | Make a thank you: A, A, B, then A again. |
| 5.3.ask2 | narrator | B is A upside down. The last note comes home. |
| 5.3.done | narrator | A, A, B, A. A thank-you, in four phrases. |
| 5.fin1 | narrator | The bells ring twelve. Someone in a long scarf crosses the square. |
| 5.fin2 | narrator | Mr. Orlo says: Someone has been busy. |
| 5.fin3 | narrator | Mr. Orlo says: A thousand boxes, and nobody made me one. |
| 5.fin4 | narrator | Turn the key, Audrey. Wind it round. |
| 5.fin5 | narrator | Mia dances. Hugh lifts his chin. Olivia remembers every step. |
| 5.fin6 | narrator | Luke and Tristan stand side by side. Bella sings the round. |
| 5.fin7 | narrator | Mr. Orlo says: Thank you, Audrey. |
| 5.fin8 | narrator | Snow begins again, softly. The cabinet glows. |
| 5.end | none | The cabinet stays open. |

`5.arrive2` is 13 words and `5.2.done` 13: exempt. `5.fin4` is shown while she turns the crank herself; the crank is the only interaction in the finale.

#### System, hints, states (spoken the first time each appears in a session; always shown on the ribbon)

| id | speaker | text |
|---|---|---|
| sys.pause | narrator | That was a lot of music. The workshop can wait. |
| sys.hint.take | narrator | Take your time. The box can wait. |
| sys.play.first | narrator | Now play it once, all the way through. |
| sys.empty | narrator | Press a pin in first. Then it can sing. |
| sys.inked | narrator | Orlo inked that pin. It stays. |
| sys.slack | narrator | A slack thread means two notes are rubbing. |
| sys.taut | narrator | A taut thread means two notes sit snug. |
| sys.mend | narrator | Mending is part of listening. |
| sys.newGameAsk | narrator | Start the story again? Your own boxes will stay. |
| sys.keep | narrator | Your box is on the shelf. |
| sys.shelfFull | narrator | The shelf is full. Pick a box to replace. |
| sys.freeplay | narrator | This is the bench. Press pins and turn the crank. |

Not spoken, shown only: place lines, chapter card names, button words, the grown-ups note.

#### Button and label words (icon plus one or two words; each is also the accessible name; 17 px Quicksand 700 or larger)

Begin, Continue, New game, Home, Next, Skip, Back, Play, Stop, Turn (the crank), Undo, Help, Hum, Sun or Moon (the one comb toggle; accessible names Sun comb and Moon comb), Slow, Walk, Quick (gears, shown with tooth counts 18, 12, 8), Pins (the dish), Follower (the dial), Give, Keep, Change, Hear it, Make it again, Stay and look, Next chapter, Free play, Play a puzzle again, Grown-ups, Sound, Voice, Longer, Shorter, Higher, Lower, Tunes, Fresh (accessible name Fresh cylinder), Start again, Keep my story, Close. Visible words on square buttons are at most 7 characters (section 6.6); pills may be longer.

The **I and l** caution: Quicksand's capital I and lowercase l look alike. A capital I is used only as the pronoun (a word on its own, followed by a verb, in a character's speech, set at 24 px with `letter-spacing: 0.04em`), never in a label and never inside a made-up word. The numeral 1 is never used as a letter, and chapter numbers are written as numerals only on cards (`1`, `2`, ...) in Quicksand.

#### The grown-ups note
(small corner button on the title, and long-press on the title; a frosted panel over the title art; not spoken; 22 px Quicksand 600)

**What this teaches.** Pins on a cylinder are real music notation: time runs left to right, high notes sit higher. Along the way she meets rests, patterns, repeats, mirrors (inversion), questions and answers, rounds, major and minor, chords and gears, and thinks about how a friend feels. Nothing can be lost or wrong; every tune that fits is a good tune.

**Something to talk about.** Hugh was sad, and the happy tune did not suit him. How can you tell what a friend needs? What could you do or give?

**Something to do away from the screen.** Draw dots on lined paper: higher dot, higher note. Hum it back together. Then try Frère Jacques as a round: one of you starts, the other joins when the first reaches the second line.

**Credits.** Tunes: Hot Cross Buns, Mary Had a Little Lamb, Twinkle Twinkle Little Star, Frère Jacques, Au Clair de la Lune and Ode to Joy (Beethoven) are traditional or in the public domain. Fonts: Great Vibes and Quicksand, SIL Open Font Licence. Voices: `VOICE_CREDIT` from `src/sound.js` (The voices are made by a computer (Supertonic 3).). Made with love for Audrey.

## 3. Core interaction, feedback, control of error, hints

### 3.1 The material and the contract it obeys

The workbench is a real, small machine seen from the front: a **plate** (the brass cylinder unrolled flat so every pin can be seen: columns are beats from left to right, rows are notes from low at the bottom to high at the top), a vertical **comb** of eight steel teeth at the plate's left edge, a **crank** with a brass handle, a **gear train** and a **snow globe** that turns with the melody. A cylinder goes round, so the plate is **cyclic**: after the last column comes the first. (The mini cylinder in the box mechanism, section 6.5, shows the same pins turning, so she sees the real thing too.)

Geometry (CSS px, all final; `layout.js` returns them from `(width, height, insets)`):

| Constant | Value |
|---|---|
| `CELL` (column pitch and row pitch) | 64 (72 when the plate area is 1300 px wide or more) |
| Rows | 8 in every story puzzle (`ROWS = 8`; free play shows an 8-row window of 12, section 5.3) |
| Comb strip | 56 wide at the plate's left edge |
| Plate frame | 8 px around the cells (plate height 8 x 64 + 16 = 528) |
| `W` (columns visible) | `floor((plateWidth - 56 - 16) / CELL)`, never less than 4 (11 at 1024 landscape, 10 at 768 portrait) |
| Largest puzzle | 9 columns, except 5.3 (12). The tile puzzle 5.1 is a different screen. When `N > W` the plate pans (section 3.6) |
| Hit rule | `cellFromLocal(x, y, CELL, 0, SLOP = 18)`: the nearest cell wins; the gap and 18 px past the edge still count |
| Controls | Home 72; Hear 72; Play 84; Undo, Help, Hum, comb toggle, gear buttons, dish 84 (72 in the portrait control column); crank wheel 120 (handle 56); lamps 64 high, at most 5 per puzzle (grouped, section 4.1) |

Screen layout (landscape 1024 x 768 with safe insets top 24, bottom 21; the same arrangement scales to other sizes as section 6.4 says):

```
x:   0         236                                                      1024
y 28 +----------+------------------------------------------------------+
     |Home|Hear |  LAMPS: up to five frosted glass lamps, 64 tall        |  y 28..92
 100 +----------+------------------------------------------------------+
     | ribbon   |  PLATE: comb strip 56 | 10 columns x 8 rows (64)       |  y 96..624
     | text,    |         | 8 px frame                                    |
     | 24 px,   |                                                         |
 300 | 6 lines  |                                                         |
     +----------+                                                         |
     | globe    |                                                         |
     | (170)    |                                                         |
     | Audrey   |                                                         |
     | + crank  +------------------------------------------------------+
     |          |  CONTROLS: Undo  Help  Hum | comb | gears |  Play      |  y 636..720
     +----------+------------------------------------------------------+
```
The **ribbon** is a frosted-glass panel 220 px wide and 192 px tall in the left column (text 24 px Quicksand 600, line height 30, at most 6 lines, 196 px of text width, about 15 characters a line); the **Hear** button (the speaker, 72 px) sits beside Home above it and repeats the current line; tapping the ribbon text repeats it too. Audrey (waist up, about 270 px tall) stands at the bottom of the left column with her hand on the crank wheel; the globe is above her. The ribbon is sized for the **longest line of the game** (`2.3.done`, 74 characters; every line is checked with real font metrics by the Playwright text check in section 9.3): if a line needs more than 6 lines at a viewport, the ribbon grows downward into the globe's space (the globe shrinks by the difference, minimum 120 px). No line is ever cut, ellipsized or scrolled.

**The contract.** Everything she touches obeys these rules: it responds on pointer down within one frame, it is at least 64 px, it can be undone, it never takes anything away, drag and tap-tap both work, and a second finger can turn the crank while the first rests on Play.

### 3.2 Placing pins (drag and tap-tap)

1. **Tap an empty hole**: a pin seats there (a short spring, 220 ms, 2 px overshoot) and its tooth plucks once so she hears what she placed. *Mono boards* (all story puzzles: one pin per beat): if the column already holds a pin, that pin slides to the new row (160 ms, the old hole stays dimpled). *Poly boards* (free play): the tap adds a second pin in that column, up to three.
2. **Tap a pin**: it lifts out (rises 6 px and fades into the dish, 140 ms) and plays its note once. Undo puts it back.
3. **Drag a pin** to another hole (starts after 8 px of movement, `trackDrag` slop 8): it follows the finger with a lifted shadow; the hole under it glows; release seats it. Release off the plate or in the gaps of the panel **returns it to where it came from**; release on the **dish** removes it. Nothing is ever lost by a bad drop.
4. **Drag from the dish** (the pin dish at the plate's bottom-left corner, 84 px): a pin comes into the hand; release seats it. **Tap-tap**: tap the dish (it glows, "pin in hand"), then tap holes one after another; each tap seats a pin and the hand keeps one until she taps the dish again.
5. **Inked pins** (locked, `preset` + `locked`): a dark-ink ring around the pin and no lift. Tapping one plays its note and, the first time in a session, shows `sys.inked`. They are Orlo's own pins: part of the puzzle, never hidden.
6. **Dimples** (targets): the hole glows pearl and pulses slowly (opacity 0.35 to 0.7, 2.4 s). A pin seated in it makes the dimple fill with warm light and a small sparkle. A pin seated elsewhere is simply a pin; the dimple keeps glowing.
7. **Undo** (84 px, icon plus word): up to 30 steps per puzzle; each undo animates the reverse (pin returns). There is no Redo and no "clear all": in story puzzles there is no need, and free play has **Fresh cylinder** (section 5.3) which asks once and keeps the old cylinder as `lastDraft`.

### 3.3 The comb sweep, the crank and Play

The **comb sweeps across the unrolled plate** (the same thing as the cylinder turning under the comb): a silver reading bar with eight teeth moves left to right over the columns; at each column centre every tooth whose row holds a pin **plucks** (rotation -9 degrees then settling, 260 ms, as in the old `pluckRows`), the pin lights, a ring of light spreads from it (320 ms), and the tooth's note sounds. The globe's turntable turns by `position / N * 360` degrees and the figurine inside sways.

- **Crank**: a drag around the wheel's centre. Clockwise moves the comb forward `STEPS_PER_TURN = 8` columns per full turn (kept maths: `pointerAngle`, `angleDelta`, `moveByAngle`); backwards rewinds and plays the notes in reverse; a free crank keeps a heavy spin that fades (`dragSpin`). The comb follows the finger with `followPosition`. Notes sound as column centres are crossed (`stepsCrossed`), through `strikeAt` on the audio clock. The crank handle also turns the gear train picture.
- **Play** (the spring motor; 84 px; the main action): the comb sweeps at the gear's tempo (`slow` 750 ms, `walk` 500 ms, `quick` 333 ms per column; the ratio is the true gear ratio 12 : 18, 12 : 12, 12 : 8). Columns are booked ahead on the audio clock with `armWindow` and `LOOKAHEAD_SEC = 0.18` (kept). One press plays **one lap** and stops (two laps when a follower comb is set). Pressing it while it plays stops it (the same button, label **Stop**). Pins can be edited while it plays; the scheduler reads the current plate.
- **Follower comb** (rounds, from 4.1): a second silver reading bar with bells timbre that plays the **same pins `d` columns later**. It enters the plate from the left after `d` beats (it waits in the wings) and, because the cylinder is cyclic, it plays the tail of the roll at the start of lap two. A round puzzle is heard over two laps: lap one (the follower enters), lap two (both voices all the way through). With 3 voices the second follower is the same bar a second time at `2d`.
- **Hum** (84 px; puzzles 1.4 and 5.1, and any puzzle with a `hum`): plays the target phrase on the bells timbre; the comb does not move. Always available again, never counted.
- **Two flags, two names.** `heard` (a boolean) is true once a full pass has played **after the last change** to pins, comb, gear or follower; any change sets it false. `played` (`{ sun, moon }`) is **sticky for the puzzle**: it records on which combs a full pass has ever been played, and no change resets it; only the rule `heardBoth` (2.3) reads it. A puzzle is solved only when every lamp is lit **and** `heard` is true, so she always hears her own tune, with the final settings, before it counts (`sys.play.first` is shown the first time all lamps are lit and she has not played). When the save is validated (section 8) `played` is taken as complete and `heard` as true: only the pins, comb, gear, follower and order are checked.

### 3.4 What the machine shows (control of error), by puzzle type

No red, no cross, no buzzer, no "wrong". The material says what is true.

| Type | What shows it | How it reads without colour |
|---|---|---|
| **Copy** (1.1 to 1.3, 3.1) | Dimples pulse until a pin fills them; one **Dimples** lamp with progress beads | filled dimples have a spark glyph, empty ones a ring |
| **By ear** (1.4) | No dimples. **Hum** plays the target, **Play** plays hers; the lamp **Hum** fills one bead per matching column | beads count up; the globe figurine sways only when all match |
| **Rule puzzles** | **Lamps**: frosted-glass tags, each a bead plus 1 or 2 words (section 4.1). Unlit: grey-pearl bead with an empty ring. Lit: bead fills with warm light (#FFE2B0), a small star appears inside, and its aria label says "done". Lamps with counts show beads (up to 6) under the word | star glyph and the word "done" for assistive tech; shape changes, not just colour |
| **Hidden feeling** (2.4) | Hugh's **scarf**, five stripes. A stripe glows periwinkle with a sparkle when its rules hold (groups below); Hugh lifts his head one step per lit stripe | stripes also gain a stitch pattern when lit |
| **Rounds** (4.1 to 4.3, 5.2) | **Silver threads** join every pair of pins that sound together. Snug pair: the thread is **taut and straight**, a small star sits on it. Rubbing pair: the thread is **slack, wavy and trembling** with two tiny frayed ends. Slack threads quiver at 3 Hz, 2 px, while the comb is not playing | straight versus wavy, star versus fray |
| **Mirror** (3.3, 5.3) | A thin pearl **glass pane** stands between the two phrases. The **Mirror** lamp counts matching intervals. In hint rung 2 the expected mirror pins appear as ghost outlines | beads count |
| **Order** (5.1) | Tiles click into slots; the **Hum** lamp counts tiles in the right place | beads |

Hugh's scarf groups for 2.4 (each stripe lights when all its rules hold): 1 `moon`; 2 `slow`; 3 `smooth`; 4 `notes5` + `distinct3` + `noRepeat` ("a real tune"); 5 `endsHome`.

### 3.5 The hint ladder (always free)

The **Help** lantern (84 px) steps through three rungs; each press speaks the rung's line; a fourth press repeats rung 3. The rung resets after 60 s without Help or when the puzzle changes. Rung lines come from the puzzle table in section 4.2 and always follow these patterns.

1. **Look here.** Wren flies to the place and chirps; that place glows for 3 s: the unlit lamp (or the first dark scarf stripe, with its rule shown for the moment as icon plus word), the first unfilled dimple, the comb toggle, the gear tray, the follower rail, or the first pair of slack threads.
2. **A partial step.** A **ghost pin** (an outlined, pulsing pin) appears at the next cell of a solution that is compatible with what she already has, or the gear, comb or follower button gets a pulsing ring. Tapping the ghost seats it; ignoring it costs nothing.
3. **Show me.** Wren seats every missing piece of that solution, one every 450 ms (pins, gear, comb, dial), narrating nothing more. She still presses **Play** herself, because only her own pass counts.

How the "compatible solution" is found (`hints.js`): run the rule engine's search (appendix B's `solve` logic, depth-first over unlocked columns with the round rule pruning pairs early, limited to 200 000 nodes) with all her current pins treated as fixed. If it finds one, use it. If not, drop her pins one at a time, newest first, until it does; if still none, use the **stored solution**. Every puzzle has a stored solution, so rung 3 can never fail.

**Wiggle.** After 25 s with no input inside a puzzle, Wren tilts her head and flutters her wings once (1.2 s, a tiny tick sound). It happens at most twice per puzzle (second time after another 45 s) and never in free play, the cabinet or story beats. It never speaks and never repeats on a timer.

### 3.6 Panning, resizing, small screens

If `N > W` the plate shows `W` columns and the view can move in four ways: (1) it **follows the comb** while it plays or the crank turns; (2) dragging a pin within 40 px of the plate's left or right edge **scrolls** it (220 px/s); (3) the **pan bead**, a pearl bead riding a rose-gold groove on the plate's top frame edge (drawn only when `N > W`), is dragged left and right; its hit area is 64 x 64 and takes priority over the cells under it; (4) a horizontal two-finger swipe on the plate. `viewStart` is saved. Only 5.3 (12 columns) pans on iPads of 1024 px or less; every other puzzle fits (`W` is 11 in landscape, 9 in portrait). Free play (up to 32 columns) always pans when longer than `W`. On 390 x 844 `W` is 4; every puzzle pans, the lamps wrap, and the control column becomes a row above the plate. Only visible columns are DOM buttons (virtualized), so no button is ever off-screen.

### 3.7 Puzzle types that are not a plate

- **Gear puzzle (2.1)**: the plate shows Orlo's inked tune (Mary Had a Little Lamb, first line); the gear tray (three gears: 18, 12, 8 teeth) is the whole task. **Until 2.1 is solved the gear buttons show only the gear drawing and its tooth count (18, 12, 8), never the words Slow, Walk or Quick**; the words appear once the puzzle is solved, so the labels do not give the answer away. Dropping or tapping a gear swaps it onto the output shaft (animation 600 ms: the gear rolls to the shaft and meshes with the 12-tooth driver). The gear train picture turns in step with the tempo. **Play** shows the speed.
- **Comb puzzle (2.3)**: the plate shows Orlo's inked Frère Jacques phrase; one **comb toggle** (84 px, it shows the comb that is on: sun disc with the label *Sun comb*, or crescent with *Moon comb*; a tap flips it); the **Both combs** lamp fills when she has *played* a full pass on each comb.
- **Follower dial (4.1)**: the preset is Hot Cross Buns (inked). The follower comb sits on its brass rail; she drags it or taps a notch (notches 1 to 7). Threads show snug and slack; Play does two laps.
- **Tile puzzle (5.1)**: four glass tiles, each a mini plate (4 columns x 8 rows, 24 px cells) with the portrait of the friend who gave it (Mia, Hugh, Olivia, Bella), lie in a tray. Four slots lie on a long brass cylinder drawing across the lower screen. Tap a tile (it plays itself and lifts), then tap a slot; or drag it. Tapping a placed tile returns it to the tray; dropping onto an occupied slot swaps. **Hum** plays Orlo's tune in the bells timbre. Solved when the order matches and a full pass of the four slots was heard. Tile data is in the puzzle data (appendix A).

### 3.8 Feedback summary (sound and light, every interaction)

| Action | Light | Sound (cue names, section 7) |
|---|---|---|
| Pin seats | spring, dimple fills with warm light | `pinSeat` plus the tooth's note (preview) |
| Pin lifts | rises and fades into the dish | `pinLift` plus its note |
| Pin drag over a hole | the hole glows pearl | none |
| Comb plucks a tooth | tooth bends and rings, pin glows, ring of light | the note |
| Lamp lights | bead fills, star appears | `lamp` (two soft glass tones) |
| Comb toggle | the three flat teeth lengthen with small lead weights | `combSwap` |
| Gear swap | gear rolls and meshes | `gearMesh` |
| Solved | glow wells in the globe, friend glad, ribbon line | `solve` (a gentle rising triad) |
| Wren helps | Wren flies and chirps | `chirp` |

## 4. The puzzles

### 4.1 The rules, the lamps and the shared model

**Board model.** `pins`: an array of `N` values, each `null` (a rest) or a row `0..7`. Rows are C4 D4 E4 F4 G4 A4 B4 C5 on the **sun comb**; the **moon comb** lowers rows 2, 5 and 6 (E, A, B) by a semitone (E flat, A flat, B flat). Semitones above C4: sun `0,2,4,5,7,9,11,12`, moon `0,2,3,5,7,8,10,12`. Frequencies (Hz): C4 261.63, D4 293.66, E4 329.63, F4 349.23, G4 392.00, A4 440.00, B4 493.88, C5 523.25; E flat 311.13, A flat 415.30, B flat 466.16. Besides the pins a puzzle state holds `comb` (`sun`|`moon`), `gear` (`slow`|`walk`|`quick`: driven teeth 18, 12, 8; 750, 500, 333 ms per column), `follow` (0 off, else the follower's delay in columns), `played` (`{ sun, moon }`, sticky: on which combs a full pass has been played) and `order` (tile ids, puzzle 5.1); the separate game flag `heard` (a full pass since the last change) is not an input to any rule.

**Snug.** Two notes **sit snug** when their distance in semitones, with octaves folded away, is 0, 3, 4, 7, 8 or 9 (unison and octave, minor and major third, fifth, minor and major sixth). Anything else (seconds, fourths, tritone, sevenths) **rubs**. The game says it exactly like that and never calls a fourth bad: it says "snug" and "rub" and the fact line says "Thirds, fifths and sixths sit snug. Neighbours rub."

**A round** (rule `round`): voices enter `d` columns apart on a cyclic cylinder; with `v` voices, column `t` sounds with columns `t - d` ... `t - (v-1)d` (mod `N`). Every simultaneous pair of pins must be snug (a rest never rubs). This is checked on the steady state, which contains the entry pairs of lap one.

**Rules** (each is a lamp; implemented in appendix A as `test(rule, state)`; `have`/`need` are the lamp's beads): `fill` (pins equal a target), `gear`, `comb`, `heardBoth`, `notes` (at least k pins), `leaps` (at least k intervals of 3 rows or more between consecutive pins), `smooth` (no interval over `max` rows), `endsHome` (the last pin is row 0), `filled` (a pin in every column), `distinct` (at least k different rows), `noRepeat` (no two equal pins in adjacent columns), `repeat` (a phrase equals another), `differs`, `invert` (a phrase is the other's mirror: each interval is the negative of the corresponding one; the start note is free), `question` (a phrase of at least 3 pins ends off home on a rising step), `answer` (at least 3 pins, ends on home on a falling step), `sameStart`, `phraseNotes`, `notEndHome`, `keeps` (at least k of the preset pins still in place), `round`, `followIs`, `order`.

**Lamp vocabulary.** Every tag below is icon plus label, at most 13 characters (17 px Quicksand 700 fits in a 150 px lamp):

| Tag | Glyph | Label |
|---|---|---|
| `dimples` | dimple | Dimples |
| `hum` | ear | Hum |
| `quick` | hare | Quick |
| `slow` | turtle | Slow |
| `moon` | moon | Moon comb |
| `bothCombs` | combs | Both combs |
| `notes6` | dots | Six notes |
| `notes5` | dots | Five notes |
| `jumps2` | leap | Two jumps |
| `distinct3` | palette | 3 different |
| `distinct4` | palette | 4 different |
| `noRepeat` | nodup | No repeats |
| `smooth` | steps | Smooth |
| `smooth2` | steps | Small steps |
| `smooth3` | steps | Gentle |
| `home` | house | Ends home |
| `pattern` | wave | Pattern |
| `filled` | row | Every beat |
| `again` | again | A again |
| `newB` | spark | B is new |
| `mirror` | mirror | Mirror |
| `asks` | qmark | Asks |
| `answers` | tick | Answers |
| `sameStart` | flag | Same start |
| `tune` | palette | A real tune |
| `form` | wave | A A B A |
| `snug` | knot | Snug |
| `snug3` | knot3 | All snug |
| `keeps6` | pin | Keep most |
| `return` | return | A returns |
| `bridgeAway` | door | B leaves home |

**Lamp groups.** At most five lamps per puzzle (they must fit one row: 5 x 150 px landscape, 5 x 140 px portrait). Rules that describe one idea share a lamp, which lights when all its rules hold and shows one bead per rule: **A real tune** is the lamp for `distinct` + `noRepeat` (+ `smooth`) so the child sees "this is a tune, not one note"; **A A B A** is `again` + `return`; **Ends home** in 5.3 is `home` + `bridgeAway`. The groups are in `LAMPS` (appendix A, second file) and the table in 4.2 lists the lamps that result.

### 4.2 The list (18 puzzles, 5 chapters; difficulty 1 to 10)

| Id | Title | Friend | N | One new idea | d | Controls | Lamps | Solutions |
|---|---|---|---|---|---|---|---|---|
| 1.1 | First Pin | Wren | 4 | A pin makes its tooth sing when it passes the comb. | 1 | plate | Dimples | 1 |
| 1.2 | Up the Stairs | Wren | 4 | Higher on the plate is a higher note; left is first, right is later. | 1 | plate | Dimples | 1 |
| 1.3 | A Breath | Wren | 8 | An empty beat is a rest: the comb is quiet. | 2 | plate | Dimples | 1 |
| 1.4 | Hot Cross Buns | Wren | 8 | Listen first, then pin: the ear can read a tune. | 3 | hum | Hum | 1 |
| 2.1 | Mia's Gear | mia | 8 | A small gear turning a big one is slow; a big gear turning a small one is quick. | 3 | gears | Quick | 1 |
| 2.2 | Bounce | mia | 8 | Steps and leaps: a bouncy tune jumps. | 4 | gears | Quick, Six notes, Two jumps, A real tune | 17,188,658 |
| 2.3 | Two Combs | hugh | 8 | The moon comb lowers three teeth, and the same pins sound softer, like dusk. | 4 | combs gears | Both combs, Moon comb, Slow | 1 |
| 2.4 | Hugh's Scarf | hugh | 8 | A feeling is made of several things at once: speed, comb, steps, and where it settles. | 5 | combs gears | 5 scarf stripes (hidden) | 30,192 |
| 3.1 | Steps of the Dance | olivia | 8 | A pattern is a rule you can continue: up two, down one. | 4 | plate | Pattern | 1 |
| 3.2 | Say It Twice | olivia | 9 | A tune can say the same thing twice, then say something new: A A B. | 5 | plate | Every beat, A again, B is new, A real tune, Ends home | 14,364 |
| 3.3 | Mirror | luke | 8 | Turn a phrase upside down: every step goes the opposite way (inversion). | 6 | mirror | Mirror | 5 |
| 3.4 | Question and Answer | luke | 8 | A question leaves the tune open; the answer comes home. | 6 | plate | Asks, Answers, Same start | 189,728 |
| 4.1 | Chase | bella | 8 | A round: the same tune follows itself a few beats later, and some delays sit snug. | 6 | follower | Snug | 3 |
| 4.2 | Two Parts | tristan | 8 | Write a tune that can sing with itself: pairs four beats apart must sit snug. | 7 | follower-fixed | Every beat, Snug, A real tune | 44,498 |
| 4.3 | Three Together | bella | 9 | Three voices: every column holds a chord of three tunes, and all three pairs must sit snug. | 8 | follower-fixed | Every beat, All snug, A real tune | 191 |
| 5.1 | Orlo's Hum | orlo | 16 | A tune is built of phrases; the ear knows which one comes first and which is home. | 7 | tiles hum | Hum | 1 |
| 5.2 | Mend the Round | bella | 9 | Whether two notes sit snug depends on the real notes: D and A are snug on the sun comb but rub on the moon comb. | 9 | combs follower-fixed | Every beat, Moon comb, All snug, Keep most, A real tune | 1 |
| 5.3 | Thank You | orlo | 12 | A thank-you in form: A, A, B, A, where B is A turned upside down, and the last A brings you home. | 10 | gears mirror | Every beat, A A B A, Mirror, Ends home, 4 different | 480 |

**Controls column.** `plate` alone is the plate with its crank and Play. `gears`: the three-gear tray (18, 12, 8). `combs`: the comb toggle. `hum`: the Hum button. `mirror`: the glass pane between the phrases. `follower`: the second comb on its rail with a draggable dial (notches 1 to N-1). `follower-fixed`: the second comb is fixed at the delay shown (4 or 3) and cannot be moved. `tiles`: the tile tray and four slots. The crank, Undo, Help and the dish are always there.

The **Solutions** column is the exact number of states (pins plus any comb, gear or follower choice) that satisfy every rule, counted by exhaustive search (appendix B). Chapter 1 has one solution because it is copying; from 2.2 on there are many, and the discovery is the point. **Where there are few, that is by design**: 3.3 has five (the mirror can start on rows 3 to 7), 4.1 has three (delays 2, 4 and 6), 5.2 has exactly one and is the hardest to find, 5.1 has one (the order of Orlo's tune).

**Hidden gems** (never described in the game; they are what a clever child finds): in **4.2** the plain scale up C D E F G A B C is a solution, because every pair four beats apart is a fifth (a scale sings with itself at the fifth); in **4.3** the trio columns come out as chords such as C E G and D F A; in **5.2** the fix replaces the last phrase by D C D; in **3.4** the question may rise by a step or a leap.

### 4.3 Exact data and the stored solution of every puzzle

Notation: column index, note name, row in brackets (for example `1:G(r4)`). `rest` is an empty column. **Inked** pins are `preset` pins marked `locked`; unlocked preset pins start in place but can be moved (only 5.2). Dimples are shown only where stated. Each plate drawing has note names at the left, rows 7 (top) to 0.

#### 1.1 First Pin (chapter 1, d1)

- **New idea:** A pin makes its tooth sing when it passes the comb.
- **N:** 4. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Dimples shown:** 0:rest 1:G(r4) 2:rest 3:rest
- **Lamps:** Dimples (dimples)
- **Rules (the engine's checks):** `dimples` = {"k":"fill","target":[null,4,null,null]}
- **Stored solution:** 0:rest 1:G(r4) 2:rest 3:rest
- **Hints:** 1 "Look at the glowing dimple."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren seats the pin."

```
C   . . . .
B   . . . .
A   . . . .
G   . o . .
F   . . . .
E   . . . .
D   . . . .
C   . . . .
    0 1 2 3
```

#### 1.2 Up the Stairs (chapter 1, d1)

- **New idea:** Higher on the plate is a higher note; left is first, right is later.
- **N:** 4. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Dimples shown:** 0:C(r0) 1:D(r1) 2:E(r2) 3:F(r3)
- **Lamps:** Dimples (dimples)
- **Rules (the engine's checks):** `dimples` = {"k":"fill","target":[0,1,2,3]}
- **Stored solution:** 0:C(r0) 1:D(r1) 2:E(r2) 3:F(r3)
- **Hints:** 1 "Start at the lowest dimple, on the left."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren seats the pins."

```
C   . . . .
B   . . . .
A   . . . .
G   . . . .
F   . . . o
E   . . o .
D   . o . .
C   o . . .
    0 1 2 3
```

#### 1.3 A Breath (chapter 1, d2)

- **New idea:** An empty beat is a rest: the comb is quiet.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Dimples shown:** 0:C(r0) 1:E(r2) 2:G(r4) 3:rest 4:G(r4) 5:E(r2) 6:C(r0) 7:rest
- **Lamps:** Dimples (dimples)
- **Rules (the engine's checks):** `dimples` = {"k":"fill","target":[0,2,4,null,4,2,0,null]}
- **Stored solution:** 0:C(r0) 1:E(r2) 2:G(r4) 3:rest 4:G(r4) 5:E(r2) 6:C(r0) 7:rest
- **Hints:** 1 "Some columns stay empty. Look for the gaps."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren seats the pins."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . . . . . .
G   . . o . o . . .
F   . . . . . . . .
E   . o . . . o . .
D   . . . . . . . .
C   o . . . . . o .
    0 1 2 3 4 5 6 7
```

#### 1.4 Hot Cross Buns (chapter 1, d3)

- **New idea:** Listen first, then pin: the ear can read a tune.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Hum target (no dimples):** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest
- **Lamps:** Hum (hum)
- **Rules (the engine's checks):** `hum` = {"k":"fill","target":[2,1,0,null,2,1,0,null]}
- **Stored solution:** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest
- **Hints:** 1 "Press Hum, and listen for the first note."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren seats the pins."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . . . . . .
G   . . . . . . . .
F   . . . . . . . .
E   o . . . o . . .
D   . o . . . o . .
C   . . o . . . o .
    0 1 2 3 4 5 6 7
```

#### 2.1 Mia's Gear (chapter 2, d3, mia)

- **New idea:** A small gear turning a big one is slow; a big gear turning a small one is quick.
- **N:** 8. **Comb:** sun. **Gear:** choose. **Follower:** none.
- **Preset pins (inked: all):** 0:E(r2) 1:D(r1) 2:C(r0) 3:D(r1) 4:E(r2) 5:E(r2) 6:E(r2) 7:rest
- **Lamps:** Quick (quick)
- **Rules (the engine's checks):** `quick` = {"k":"gear","is":"quick"}
- **Stored solution:** 0:E(r2) 1:D(r1) 2:C(r0) 3:D(r1) 4:E(r2) 5:E(r2) 6:E(r2) 7:rest, gear quick
- **Hints:** 1 "Try each gear, and listen."  2 "Count the teeth on each gear."  3 "Watch. Wren picks the gear."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . . . . . .
G   . . . . . . . .
F   . . . . . . . .
E   o . . . o o o .
D   . o . o . . . .
C   . . o . . . . .
    0 1 2 3 4 5 6 7
```

#### 2.2 Bounce (chapter 2, d4, mia)

- **New idea:** Steps and leaps: a bouncy tune jumps.
- **N:** 8. **Comb:** sun. **Gear:** choose. **Follower:** none.
- **Lamps:** Quick (quick); Six notes (notes6); Two jumps (jumps2); A real tune (distinct4 + noRepeat)
- **Rules (the engine's checks):** `quick` = {"k":"gear","is":"quick"}; `notes6` = {"k":"notes","min":6}; `jumps2` = {"k":"leaps","min":2,"size":3}; `distinct4` = {"k":"distinct","min":4}; `noRepeat` = {"k":"noRepeat"}
- **Stored solution:** 0:C(r0) 1:G(r4) 2:E(r2) 3:A(r5) 4:F(r3) 5:C(r7) 6:G(r4) 7:C(r0), gear quick
- **Hints:** 1 "Look at the lamps. Which are still dark?"  2 "Tap the ghost pin to seat it."  3 "Watch. Wren builds a bouncy tune."

```
C   . . . . . o . .
B   . . . . . . . .
A   . . . o . . . .
G   . o . . . . o .
F   . . . . o . . .
E   . . o . . . . .
D   . . . . . . . .
C   o . . . . . . o
    0 1 2 3 4 5 6 7
```

#### 2.3 Two Combs (chapter 2, d4, hugh)

- **New idea:** The moon comb lowers three teeth, and the same pins sound softer, like dusk.
- **N:** 8. **Comb:** choose. **Gear:** choose. **Follower:** none.
- **Preset pins (inked: all):** 0:C(r0) 1:D(r1) 2:Eb(r2) 3:C(r0) 4:C(r0) 5:D(r1) 6:Eb(r2) 7:C(r0)
- **Lamps:** Both combs (bothCombs); Moon comb (moon); Slow (slow)
- **Rules (the engine's checks):** `bothCombs` = {"k":"heardBoth"}; `moon` = {"k":"comb","is":"moon"}; `slow` = {"k":"gear","is":"slow"}
- **Stored solution:** 0:C(r0) 1:D(r1) 2:Eb(r2) 3:C(r0) 4:C(r0) 5:D(r1) 6:Eb(r2) 7:C(r0), comb moon, gear slow
- **Hints:** 1 "Listen on the sun comb, then the moon comb."  2 "Which comb sounds like dusk?"  3 "Watch. Wren chooses the moon comb and the slow gear."

```
C   . . . . . . . .
Bb  . . . . . . . .
Ab  . . . . . . . .
G   . . . . . . . .
F   . . . . . . . .
Eb  . . o . . . o .
D   . o . . . o . .
C   o . . o o . . o
    0 1 2 3 4 5 6 7
```

#### 2.4 Hugh's Scarf (chapter 2, d5, hugh)

- **New idea:** A feeling is made of several things at once: speed, comb, steps, and where it settles.
- **N:** 8. **Comb:** choose. **Gear:** choose. **Follower:** none.
- **Rules (the engine's checks):** `moon` = {"k":"comb","is":"moon"}; `slow` = {"k":"gear","is":"slow"}; `smooth` = {"k":"smooth","max":2}; `notes5` = {"k":"notes","min":5}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `home` = {"k":"endsHome"}
- **Scarf stripes:** 1 moon; 2 slow; 3 smooth; 4 notes5+distinct3+noRepeat; 5 home
- **Stored solution:** 0:G(r4) 1:F(r3) 2:Eb(r2) 3:F(r3) 4:Eb(r2) 5:D(r1) 6:rest 7:C(r0), comb moon, gear slow
- **Hints:** 1 "Hugh said: slow, soft, and settling."  2 "Wren shows what a dark stripe wants."  3 "Watch. Wren makes a gentle tune."

```
C   . . . . . . . .
Bb  . . . . . . . .
Ab  . . . . . . . .
G   o . . . . . . .
F   . o . o . . . .
Eb  . . o . o . . .
D   . . . . . o . .
C   . . . . . . . o
    0 1 2 3 4 5 6 7
```

#### 3.1 Steps of the Dance (chapter 3, d4, olivia)

- **New idea:** A pattern is a rule you can continue: up two, down one.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Preset pins (inked: 0, 1, 2, 3):** 0:C(r0) 1:E(r2) 2:D(r1) 3:F(r3) 4:rest 5:rest 6:rest 7:rest
- **Lamps:** Pattern (pattern)
- **Rules (the engine's checks):** `pattern` = {"k":"fill","target":[0,2,1,3,2,4,3,5]}
- **Stored solution:** 0:C(r0) 1:E(r2) 2:D(r1) 3:F(r3) 4:E(r2) 5:G(r4) 6:F(r3) 7:A(r5)
- **Hints:** 1 "Say it aloud: up two, down one."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren continues the steps."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . . . . . o
G   . . . . . o . .
F   . . . o . . o .
E   . o . . o . . .
D   . . o . . . . .
C   o . . . . . . .
    0 1 2 3 4 5 6 7
```

#### 3.2 Say It Twice (chapter 3, d5, olivia)

- **New idea:** A tune can say the same thing twice, then say something new: A A B.
- **N:** 9. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Lamps:** Every beat (filled); A again (again); B is new (newB); A real tune (distinct3 + noRepeat); Ends home (home)
- **Rules (the engine's checks):** `filled` = {"k":"filled"}; `again` = {"k":"repeat","a":[0,3],"b":[3,6]}; `newB` = {"k":"differs","a":[0,3],"b":[6,9]}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `home` = {"k":"endsHome"}
- **Stored solution:** 0:C(r0) 1:E(r2) 2:G(r4) 3:C(r0) 4:E(r2) 5:G(r4) 6:A(r5) 7:G(r4) 8:C(r0)
- **Hints:** 1 "A comes first, and again. Then B is new."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren makes an A A B tune."

```
C   . . . . . . . . .
B   . . . . . . . . .
A   . . . . . . o . .
G   . . o . . o . o .
F   . . . . . . . . .
E   . o . . o . . . .
D   . . . . . . . . .
C   o . . o . . . . o
    0 1 2 3 4 5 6 7 8
```

#### 3.3 Mirror (chapter 3, d6, luke)

- **New idea:** Turn a phrase upside down: every step goes the opposite way (inversion).
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Preset pins (inked: 0, 1, 2, 3):** 0:E(r2) 1:G(r4) 2:F(r3) 3:A(r5) 4:rest 5:rest 6:rest 7:rest
- **Lamps:** Mirror (mirror)
- **Rules (the engine's checks):** `mirror` = {"k":"invert","a":[0,4],"b":[4,8]}
- **Stored solution:** 0:E(r2) 1:G(r4) 2:F(r3) 3:A(r5) 4:A(r5) 5:F(r3) 6:G(r4) 7:E(r2)
- **Hints:** 1 "Up becomes down. Down becomes up."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren makes the mirror."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . o o . . .
G   . o . . . . o .
F   . . o . . o . .
E   o . . . . . . o
D   . . . . . . . .
C   . . . . . . . .
    0 1 2 3 4 5 6 7
```

#### 3.4 Question and Answer (chapter 3, d6, luke)

- **New idea:** A question leaves the tune open; the answer comes home.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Lamps:** Asks (asks); Answers (answers); Same start (sameStart)
- **Rules (the engine's checks):** `asks` = {"k":"question","r":[0,4],"min":3}; `answers` = {"k":"answer","r":[4,8],"min":3}; `sameStart` = {"k":"sameStart","a":0,"b":4}
- **Stored solution:** 0:E(r2) 1:G(r4) 2:F(r3) 3:A(r5) 4:E(r2) 5:F(r3) 6:D(r1) 7:C(r0)
- **Hints:** 1 "The question ends high. The answer ends on home."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren asks, and answers."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . o . . . .
G   . o . . . . . .
F   . . o . . o . .
E   o . . . o . . .
D   . . . . . . o .
C   . . . . . . . o
    0 1 2 3 4 5 6 7
```

#### 4.1 Chase (chapter 4, d6, bella)

- **New idea:** A round: the same tune follows itself one whole phrase later, and only some delays sit snug.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** dial 1 to 7. Notches 2, 4 and 6 are snug; only notch 4 waits one whole phrase (the phrase is three pins and a rest, four beats), so trying every notch is not enough: she has to count the phrase. (Review round 1: the first design accepted three notches.)
- **Preset pins (inked: all):** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest
- **Lamps:** A round (snug and afterPhrase, two beads: the first lights when the threads are taut, the second when the comb waits one whole phrase)
- **Rules (the engine's checks):** `snug` = {"k":"round","voices":2}; `afterPhrase` = {"k":"followIs","d":4}
- **Stored solution:** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest, follower 4
- **Hints:** 1 "Taut threads are snug. A phrase is four beats."  2 "Try notch four."  3 "Watch. Wren slides the comb."

```
C   . . . . . . . .
B   . . . . . . . .
A   . . . . . . . .
G   . . . . . . . .
F   . . . . . . . .
E   o . . . o . . .
D   . o . . . o . .
C   . . o . . . o .
    0 1 2 3 4 5 6 7
```

#### 4.2 Two Parts (chapter 4, d7, tristan)

- **New idea:** Write a tune that can sing with itself: pairs four beats apart must sit snug.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** 4.
- **Lamps:** Every beat (filled); Snug (snug); A real tune (distinct3 + noRepeat + smooth3)
- **Rules (the engine's checks):** `filled` = {"k":"filled"}; `snug` = {"k":"round","voices":2,"d":4}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `smooth3` = {"k":"smooth","max":3}
- **Stored solution:** 0:C(r0) 1:D(r1) 2:E(r2) 3:F(r3) 4:G(r4) 5:A(r5) 6:B(r6) 7:C(r7)
- **Hints:** 1 "Watch the threads. Each pair is four beats apart."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren makes a tune that sings together."

```
C   . . . . . . . o
B   . . . . . . o .
A   . . . . . o . .
G   . . . . o . . .
F   . . . o . . . .
E   . . o . . . . .
D   . o . . . . . .
C   o . . . . . . .
    0 1 2 3 4 5 6 7
```

#### 4.3 Three Together (chapter 4, d8, bella)

- **New idea:** Three voices: every column holds a chord of three tunes, and all three pairs must sit snug.
- **N:** 9. **Comb:** sun. **Gear:** walk. **Follower:** 3, 3 voices.
- **Preset pins (inked: 0):** 0:C(r0) 1:rest 2:rest 3:rest 4:rest 5:rest 6:rest 7:rest 8:rest
- **Lamps:** Every beat (filled); All snug (snug3); A real tune (distinct4 + noRepeat + smooth2)
- **Rules (the engine's checks):** `filled` = {"k":"filled"}; `snug3` = {"k":"round","voices":3,"d":3}; `distinct4` = {"k":"distinct","min":4}; `noRepeat` = {"k":"noRepeat"}; `smooth2` = {"k":"smooth","max":2}
- **Stored solution:** 0:C(r0) 1:D(r1) 2:E(r2) 3:G(r4) 4:F(r3) 5:E(r2) 6:G(r4) 7:A(r5) 8:B(r6)
- **Hints:** 1 "A column and its two friends make a trio."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren builds the three voices."

```
C   . . . . . . . . .
B   . . . . . . . . o
A   . . . . . . . o .
G   . . . o . . o . .
F   . . . . o . . . .
E   . . o . . o . . .
D   . o . . . . . . .
C   o . . . . . . . .
    0 1 2 3 4 5 6 7 8
```

#### 5.1 Orlo's Hum (chapter 5, d7, orlo)

- **New idea:** A tune is built of phrases; the ear knows which one comes first and which is home.
- **N:** 16 (pans on screens under about 1190 px wide). **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Tiles** (4 columns each, the phrases of Au Clair de la Lune): `a` 0:C(r0) 1:C(r0) 2:C(r0) 3:D(r1); `b` 0:E(r2) 1:rest 2:D(r1) 3:rest; `c` 0:C(r0) 1:E(r2) 2:D(r1) 3:D(r1); `d` 0:C(r0) 1:rest 2:rest 3:rest. Giver portraits: a Mia, b Hugh, c Olivia, d Bella. **Stored solution:** order a b c d. The 16-column tune (Hum): 0:C(r0) 1:C(r0) 2:C(r0) 3:D(r1) 4:E(r2) 5:rest 6:D(r1) 7:rest 8:C(r0) 9:E(r2) 10:D(r1) 11:D(r1) 12:C(r0) 13:rest 14:rest 15:rest.

#### 5.2 Mend the Round (chapter 5, d9, bella)

- **New idea:** Whether two notes sit snug depends on the real notes: D and A are snug on the sun comb but rub on the moon comb.
- **N:** 9. **Comb:** choose (starts on sun). **Gear:** walk. **Follower:** 3, 3 voices.
- **Preset pins:** 0:D(r1) 1:E(r2) 2:F(r3) 3:D(r1) 4:E(r2) 5:F(r3) 6:A(r5) 7:C(r7) 8:A(r5)
- **Lamps:** Every beat (filled); Moon comb (moon); All snug (snug3); Keep most (keeps6); A real tune (noRepeat + distinct4 + smooth2)
- **Rules (the engine's checks):** `filled` = {"k":"filled"}; `moon` = {"k":"comb","is":"moon"}; `snug3` = {"k":"round","voices":3,"d":3}; `keeps6` = {"k":"keeps","min":6,"preset":"[preset]"}; `noRepeat` = {"k":"noRepeat"}; `distinct4` = {"k":"distinct","min":4}; `smooth2` = {"k":"smooth","max":2}
- **Stored solution:** 0:D(r1) 1:Eb(r2) 2:F(r3) 3:D(r1) 4:Eb(r2) 5:F(r3) 6:D(r1) 7:C(r0) 8:D(r1), comb moon
- **Hints:** 1 "Flip the comb. Which threads go slack?"  2 "The slack threads join D and A flat."  3 "Watch. Wren mends the last phrase."

```
C   . . . . . . . . .
Bb  . . . . . . . . .
Ab  . . . . . . . . .
G   . . . . . . . . .
F   . . o . . o . . .
Eb  . o . . o . . . .
D   o . . o . . o . o
C   . . . . . . . o .
    0 1 2 3 4 5 6 7 8
```

#### 5.3 Thank You (chapter 5, d10, orlo)

- **New idea:** A thank-you in form: A, A, B, A, where B is A turned upside down, and the last A brings you home.
- **N:** 12 (pans on screens under about 1190 px wide). **Comb:** sun. **Gear:** choose. **Follower:** none.
- **Lamps:** Every beat (filled); A A B A (again + return); Mirror (mirror); Ends home (home + bridgeAway); 4 different (distinct4)
- **Rules (the engine's checks):** `filled` = {"k":"filled"}; `again` = {"k":"repeat","a":[0,3],"b":[3,6]}; `return` = {"k":"repeat","a":[0,3],"b":[9,12]}; `mirror` = {"k":"invert","a":[0,3],"b":[6,9]}; `home` = {"k":"endsHome"}; `bridgeAway` = {"k":"notEndHome","r":[6,9]}; `distinct4` = {"k":"distinct","min":4}
- **Stored solution:** 0:E(r2) 1:G(r4) 2:C(r0) 3:E(r2) 4:G(r4) 5:C(r0) 6:A(r5) 7:F(r3) 8:C(r7) 9:E(r2) 10:G(r4) 11:C(r0), gear walk
- **Hints:** 1 "The last A ends the tune, so A ends on home."  2 "Tap the ghost pin to seat it."  3 "Watch. Wren makes the thank-you."

```
C   . . . . . . . . o . . .
B   . . . . . . . . . . . .
A   . . . . . . o . . . . .
G   . o . . o . . . . . o .
F   . . . . . . . o . . . .
E   o . . o . . . . . o . .
D   . . . . . . . . . . . .
C   . . o . . o . . . . . o
    0 1 2 3 4 5 6 7 8 91011
```


### 4.4 Why these puzzles are worth her time

- **One idea each, a steady climb.** Chapter 1 is concrete copying (a dimple is a place; hearing and doing agree). Chapter 2 gives her the three controls a music box really has (speed, comb, the tune) one at a time and then lets her feel their combined meaning. Chapter 3 is form: pattern, repeat, mirror, question and answer. Chapter 4 is harmony, the first thing that is not a property of a single note. Chapter 5 asks her to combine form, mirroring and harmony and to notice that the comb changes what is snug.
- **Discovery over answer-matching.** From 2.2 on, a puzzle is a set of conditions, not a picture of the answer. There is usually a boring solution (repeat one note) and a beautiful one; extra rules (`distinct`, `noRepeat`, `smooth`) rule out the boring ones so that what remains is a tune.
- **Adults pause at 5.2 and 5.3.** 5.2 has exactly one fix and the cause is invisible until she flips the comb and the threads go slack; she has to find *which* pair changed meaning and *why*. 5.3 needs four constraints held together: A must end on home (because A returns last and the tune must end home), B must be the exact mirror of A and fit between rows 0 and 7, B must leave home, and the whole must use four different notes. There are 480 ways, and most first attempts fail one constraint, which the lamps point at.
- **No dead ends.** Any state can be undone; any dark lamp can be asked about with Help; no state is unsolvable, because every inked pin is part of the stored solution (the verifier checks this for all 18), so any arrangement of the unlocked pins can be changed into a solution.

### 4.5 Facts taught, and how each was checked

| Fact (as in the game) | Check |
|---|---|
| A comb is a row of steel teeth; each tooth has its own note; short teeth ring high, long teeth ring low | True for music-box combs (pitch falls with tooth length); the comb art draws teeth in graded lengths (row 7 shortest) |
| A music box cannot hold a note; it rings and fades | True: a plucked tooth only decays |
| A small gear driven by a big gear spins fast; fewer teeth, more turns | True: a 12-tooth driver turns an 8-tooth gear 1.5 times for each of its own turns (ratio 12 : 8) and an 18-tooth gear two thirds of a turn; the game's tempos use exactly these ratios |
| The moon comb lowers three teeth a little; lowered notes are flat; this is a minor key | True: C D E flat F G A flat B flat C is the C natural minor scale; E, A and B are the three lowered teeth |
| A step moves to the next note; a leap jumps over notes | Standard terms; a step is 1 row, a leap is 3 or more rows in the game's rule `leaps` |
| A pattern is a rule you can keep going (up two, down one) | Rows 0, 2, 1, 3, 2, 4, 3, 5 |
| The last note, home, tells the ear the tune is finished | True of tonal tunes: the tonic (here C) is where tunes in C settle |
| A mirror turns every step upside down: inversion | Standard term; interval sizes are kept and directions reversed |
| A question leaves a tune open; the answer comes home | Standard phrase structure (antecedent and consequent), simplified |
| A round is also called a canon; one tune chasing itself a few beats behind | True (a round is a circular canon) |
| Thirds, fifths and sixths sit snug; neighbours rub | Consonance of thirds, fifths and sixths against seconds (neighbours); verified in code (appendix A `SNUG`) |
| Notes sounding together make a chord | True |
| D and A are snug; D and A flat rub | D to A is a perfect fifth (7 semitones, snug); D to A flat is a tritone (6 semitones, rubs) |
| Au Clair de la Lune means by the light of the moon | True translation |
| Hot Cross Buns, Frère Jacques, Au Clair de la Lune are very old tunes | All traditional and public domain |

## 5. What she builds, how it is kept and visited; free play

### 5.1 The cabinet of music boxes

A tall cabinet with pearl-glass doors, set in the light of the last place she has been. It holds every box she has made, each with the figurine she chose, and **Orlo's drawer**. It is built from what she does and nothing is ever taken out of it.

**Shelves.**

| Shelf | Holds | Slots | Appears |
|---|---|---|---|
| Top: *the workshop shelf* | story boxes: the first box (Hot Cross Buns, Wren on the lid, made in chapter 1), Mia's, Hugh's, Olivia's, Tristan's (from Luke), the trio's, Orlo's thank-you | 7 | A box appears (drops in from above, 700 ms, one soft chime) the moment she gives it. Only boxes she has given are drawn: there are no empty story cradles (no teasing) |
| Middle and bottom: *my shelf* | her free-play boxes | 8 (two rows of 4) | Always drawn, with empty pearl cradles, because these are hers to fill |

Slot target 110 x 150 (landscape, 7 across) and 150 x 150 (my shelf, 4 across). In portrait the same shelves stack (section 6.4).

**What a box shows.** A porcelain case (pearl with a rose-gold lid rim, a small plate window showing her real pins as dots in the box's own colour), the figurine standing on the lid with a **lamp** behind it. The lamp is the friend's warmth: fit figurine 1.0 glow (a warm 90 px halo), near 0.7, off 0.45. There is no number and no label for it. The lamp and the figurine are the only things that say "this fits".

**Tapping a box** opens a **box card** (frosted panel over the cabinet; same bench look, small): the globe turns, the figurine sways, and four 84 px buttons: **Hear it** (plays its tune, two laps for rounds, using its comb and gear), **Change** (the figurine drawer slides out: the three gift options for a story box, or all her figurines for a free box), **Make it again** (story box: opens its puzzle again from the start; her old solution stays until she solves it again; free box: opens it on the bench), **Close**.

**Change = mend.** Choosing a different figurine swaps it with a small spin (500 ms). If the new one is the fitting one the lamp swells to full (800 ms), the friend says their `.fit` line again, and the **first time ever** she mends a box the narrator says `sys.mend`. If the new one is not the fitting one the lamp changes to that figurine's warmth and the friend says that figurine's line. Nothing is scored; she can change as often as she likes.

**Orlo's drawer.** A drawer front at the cabinet's base with a brass pull and, on the front, four small glass beads that fill with light as tiles arrive (Mia, Hugh, Olivia, Bella). Tapping it slides it open (600 ms): the four tiles lie on velvet-grey felt, each with the giver's portrait. Tapping a tile plays it. After puzzle 5.1 is solved a fifth thing lies in the drawer, the whole tune as one long strip, and tapping it plays Au Clair de la Lune. The drawer exists from the moment the first tile is given; before that it is not drawn.

**The resting scene** (end of every chapter) is this cabinet in the chapter's light with the new box just placed, one line from the table (`1.rest`, `2.rest`, `3.rest`, `4.rest`) and three equal 84 px buttons: **Stay and look** (taps open box cards, Hear it etc.; Back returns), **Next chapter** (shows "Chapter N: title" under it), **Free play**. At the end of the game the same three buttons are **Stay and look**, **Free play**, **Play a puzzle again** (a picker: the 18 puzzles as round pearl beads grouped by chapter, solved ones filled with their chapter place colour; only the ones she has reached are drawn).

**The soft pause.** In one sitting (since the page loaded), when she arrives at the resting scene after her third completed chapter, the narrator says `sys.pause` once and the ribbon shows it. The buttons stay equal. It is not repeated in that sitting.

### 5.2 How it is kept

Everything in the cabinet derives from the save (section 8): solved puzzles (with their solution), the gift picks, the tiles she was given and her own boxes. The cabinet is rebuilt from that on every visit; there is no separate cabinet state to corrupt.

### 5.3 Free play: the pin bench

Available from the first minute (title button **Free play**, and from every resting scene). The same bench as the puzzles, without lamps, with the ribbon showing `sys.freeplay` once, and these differences:

- **Poly pins**: a hole can hold up to three pins per column (chords). Tap an empty hole to add; tap a pin to lift it.
- **Twelve rows, eight shown**: the free comb has 12 teeth (C4 up to G5, diatonic: C D E F G A B C D E F G). **Higher** and **Lower** (84 px) slide the window by 2 rows (offsets 0, 2, 4). Old saves need the high notes.
- **Length**: **Shorter** and **Longer** step the cylinder through 8, 16, 24, 32 columns (never losing pins: shortening keeps the removed columns in memory for the session so Longer brings them back).
- **Tools appear when she has found them** (never greyed out, never shown early): the **Sun** comb from the start; the **Moon** comb (the same toggle gains its second state) once she has reached puzzle 2.3; **Gear** (one button that cycles slow, walk, quick, showing its gear picture and the word Slow, Walk or Quick) once she has solved 2.1; **2nd comb** (the follower comb; it cycles off, 2, 3, 4, 6, 8 beats behind, the label reading Comb +3 and so on) once she has solved 4.1; **Voices** (2 or 3) once she has solved 4.3. No tool ever appears locked.
- **Tunes** (72 px): a drawer with six old tunes, drawn as six big pearl discs with their names (Hot Cross Buns, Mary Had a Little Lamb, Twinkle Twinkle, Frère Jacques, Au Clair de la Lune, Ode to Joy). Choosing one loads it on the plate (it replaces the current plate, which Undo brings back and which is also kept as `lastDraft`). Data below.
- **Keep** (72 px): asks for a figurine (the free shelf's eight, plus any story figurine she has seen on a gift tray) and puts the box on *my shelf*. If the shelf is full the box card of the oldest free box slides in with the words of `sys.shelfFull`; tapping one brings that box to the bench and the new one takes its slot. Nothing is destroyed: the replaced box returns to the bench.
- **Fresh** (accessible name Fresh cylinder): empties the plate; the old plate becomes `lastDraft` and Undo restores it.
- **Autosave** after every action; the bench always reopens exactly as left.
- No hint, no lamps, no goal; the globe's figurine is the last figurine she chose.

**Free play layout.** The lamp row is replaced by a **tools row** of 72 px squircles: Tunes, Keep, Fresh, Shorter, Longer, Higher, Lower and (when found) Voices. The bottom row (landscape) or the control column (portrait) holds the dish, Undo, the comb toggle, Gear and 2nd comb (72 px each) and Play (84). Landscape 1024 x 768: tools row y 28 to 100, plate y 104 to 632, bottom row y 640 to 724; portrait: the tools row takes the lamp row's place (y 380 to 452) and the control column (dish, Undo, comb, Gear, Chase) sits at the plate's right as in 6.4. The plate never loses rows.

**Free tunes** (all traditional, public domain; rows are diatonic from C4, so every note is true: checked note for note by `test/tunes.test.js`):

| Tune | N | Pins (column:row, rest = empty) |
|---|---|---|
| Hot Cross Buns | 24 | `0:2 1:1 2:0 4:2 5:1 6:0 8:0 9:0 10:0 11:0 12:1 13:1 14:1 15:1 16:2 17:1 18:0` |
| Mary Had a Little Lamb | 32 | `0:2 1:1 2:0 3:1 4:2 5:2 6:2 8:1 9:1 10:1 12:2 13:4 14:4 16:2 17:1 18:0 19:1 20:2 21:2 22:2 23:2 24:1 25:1 26:2 27:1 28:0` |
| Twinkle Twinkle | 16 | `0:0 1:0 2:4 3:4 4:5 5:5 6:4 8:3 9:3 10:2 11:2 12:1 13:1 14:0` |
| Frère Jacques | 16 | `0:0 1:1 2:2 3:0 4:0 5:1 6:2 7:0 8:2 9:3 10:4 12:2 13:3 14:4` |
| Au Clair de la Lune | 16 | `0:0 1:0 2:0 3:1 4:2 6:1 8:0 9:2 10:1 11:1 12:0` |
| Ode to Joy | 16 | `0:2 1:2 2:3 3:4 4:4 5:3 6:2 7:1 8:0 9:0 10:1 11:2 12:2 13:1 14:1` |

The same tunes in letters, to be checked by eye: Hot Cross Buns E D C - E D C - C C C C D D D D E D C; Mary Had a Little Lamb E D C D E E E - D D D - E G G - E D C D E E E E D D E D C; Twinkle C C G G A A G - F F E E D D C; Frère Jacques C D E C, C D E C, E F G -, E F G -; Au Clair C C C D E - D - C E D D C; Ode to Joy E E F G G F E D C C D E E D D.

### 5.4 The flow (screen map)

```
title --Begin--> opening (3 panels) --> chapter card --> beat(s) --> puzzle --> ... --> gift --> beat(s) --> puzzle ... --> rest
title --Continue--> exactly where she was (a half-done puzzle comes back as it was)
title --New game--> asks once (picture + voice sys.newGameAsk): Start again | Keep my story --> title (no save) --> Begin
title --Free play--> bench <--> cabinet (Keep)        title --Grown-ups--> note
rest --Stay and look--> cabinet (box cards)           rest --Next chapter--> chapter card of the next chapter
rest --Free play--> bench                             ending --Play a puzzle again--> picker --> puzzle (ends back at the cabinet)
Back (every screen but the title): story screens go to the title (nothing is lost: autosave); screens she opened herself return to where she came from (cabinet from rest, bench from title, picker from ending)
Home (every screen, same corner, 72 px): onHome(), leaves the game
```

**Beat scenes** (arrivals, dialogue, the opening): full-bleed place illustration, Audrey at the lower left (about 30 percent of screen height), the friend at the lower right (about 40 percent), the ribbon along the bottom (28 px text on a frosted panel, speaker button at its left, the **Next** button 84 px at its right). Lines advance only when she taps Next (or the ribbon). A beat's speaker is shown by the speaker's figure lifting its head and a small speech tail from their mouth area to the ribbon (never over a face).

**Gift scene**: the friend and Audrey at a small table in the chapter's place. The finished box stands open on the table; three figurines on a pearl-grey tray, each a 120 x 150 target; tapping one stands it on the lid and the lamp behind it glows to *its* warmth (so she sees the effect before choosing); the narrator's gift prompt is spoken; **Give** (84 px) confirms. The friend's reply (the `.fit`, `.near` or `.off` line) is spoken and the friend's pose changes (glad for fit and near, kind-and-gentle for off); then the thanks line and the tile line (chapters 2 to 4). The box then slides to the cabinet (1.2 s). Luke's box (3.gift.luke) has no reply now; Tristan's reply is the first beat of 4.2's arrival.

**Continue** shows where she was: *Chapter 2: Snow at the Window*, or *Puzzle 2.2* if she left mid-puzzle, with a small round glass thumbnail of the place. A save with no story progress and no boxes shows **Begin**; a save with only free-play boxes shows **Begin** and **Free play** (Continue appears once the story has begun).

## 6. Art spec

**Direction in one line:** a porcelain workshop under moonlight: pearl glaze, silver steel, rose-gold gears, frosted glass, soft lamp light, small slow snow. Cool and high-key everywhere; the only warm things are lamp light, rose gold and skin. Nothing is beige, wooden or cream; there is no brown anywhere in the palette.

### 6.1 Palette (exact hexes; use these and nothing else)

| Role | Name | Hex |
|---|---|---|
| Porcelain highlight | Moon white | `#FBFAFF` |
| Porcelain | Pearl | `#F4F1F8` |
| Porcelain shade | Mist | `#E9EAF6` |
| Glass | Frost | `#DCE6F7` |
| Glass, cold | Ice | `#BFD8F2` |
| Steel light | Silver | `#C9CFE0` |
| Steel | Steel | `#8C93AD` |
| Steel dark, ink | Pewter | `#5C6385` |
| Sky and accent | Periwinkle | `#8E9CE6` |
| Accent deep | Cornflower | `#5E6BC4` |
| Accent soft | Lavender | `#B9A6E0` |
| Night mid | Dusk violet | `#4B4682` |
| Night | Indigo | `#26254F` |
| Night deep | Midnight | `#15153A` |
| Darkest | Abyss | `#0E0E2B` |
| Metal light | Rose gold light | `#F7D3C9` |
| Metal | Rose gold | `#E3A59B` |
| Metal deep | Rose gold deep | `#B8706A` |
| Metal shadow | Rose gold shadow | `#8A4C4A` |
| Horizon glow (dusk only) | Champagne | `#F2D8C2` |
| Lamp light (only light, never a fill for objects) | Lamp | `#FFE2B0` |
| Lamp outer | Lamp halo | `#FFC98A` (always at 40 percent opacity or less) |
| Skin | `SKIN` from `src/cast.js` | `#F2D0B1` (shade `#D9AE8E`, cheek `#F0A9A0`) |
| Hair | from `src/cast.js` `HAIR` via `CAST[id].hair` | e.g. Audrey `#E2BD5F` |
| Ink (inked pins, outlines of text) | Ink | `#26254F` |

Outfits (cool only; one accent each): Audrey coat Periwinkle with Pearl scarf and Rose gold key pendant, boots Dusk violet, mittens Frost. Mia: plum scarf `#8A4F86`, coat `#7F8FDB`. Hugh: coat `#5C8FA3`, the **scarf** in stripes `#8E9CE6` / `#C9CFE0`. Olivia: coat Lavender, scarf Pearl. Luke: coat `#3E4C9C`, mittens Silver. Tristan: coat `#6E8C7E`, sketchbook Pearl. Bella: coat `#6BA3C7`, buttons Rose gold. Orlo: coat Indigo, scarf Lavender with silver threads. Mommy: coat `#6C7FC9`; Daddy: coat `#4F6FA0`.

Per-place skies (top, middle, horizon): **1 Dusk attic** Dusk violet, Periwinkle, Champagne (a thin warm band). **2 Blue evening shop front** Indigo, Cornflower, Ice, lamp windows. **3 Moonrise hill** Midnight, Dusk violet, Lavender; big moon Moon white low on the right. **4 Pond night** Abyss, Indigo; high moon; ice Frost with Mist mist. **5 Lantern midnight** Midnight, Dusk violet; lanterns Lamp and Rose gold light.

### 6.2 Fonts (two families, Latin subset only, bundled, OFL, same-origin; fetched with `npm pack` in a temporary folder, never added as a dependency)

| Use | Family | Package | Files copied to `public/fonts/` |
|---|---|---|---|
| Display: the game title only | **Great Vibes** 400 | `@fontsource/great-vibes` 5.3.1 | `great-vibes-latin-400-normal.woff2` renamed `great-vibes-400.woff2` (42 800 bytes) |
| Everything else: story and instruction text, labels, numerals | **Quicksand** 600 and 700 | `@fontsource/quicksand` 5.3.1 | `quicksand-latin-600-normal.woff2` renamed `quicksand-600.woff2` (15 864 bytes); `quicksand-latin-700-normal.woff2` renamed `quicksand-700.woff2` (15 124 bytes) |

Licences: copy each package's `LICENSE` to `public/fonts/OFL-Great-Vibes.txt` and `public/fonts/OFL-Quicksand.txt`. Delete `public/fonts/fredoka-700.woff2` and `public/fonts/OFL.txt`. In `public/sw.js` replace `'/fonts/fredoka-700.woff2'` in `REQUIRED` with the three new paths; replace the `@font-face` in `src/style.css` with three (`font-display: swap`; families `"Great Vibes"` and `Quicksand`). After `npm run build` every REQUIRED path must exist in `dist/`.

**Choice made:** the brief names Great Vibes and Quicksand and the bible allows two families, so Andika (the default reading face) is **not** used. Quicksand has single-storey `a` and `g` like children's handwriting and a clear, round shape; its one weakness is that capital I and lowercase l look alike, handled by the rule in section 2.6 (capital I only as a pronoun, never in labels). Ligatures off (`font-variant-ligatures: none`). Numerals in Quicksand (tabular: `font-variant-numeric: tabular-nums`).

| Style | Font | Size (px) | Colour |
|---|---|---|---|
| Title "Music Box" | Great Vibes 400 | 128 landscape, 104 portrait | frost lettering, section 6.4 |
| Chapter card name | Quicksand 700 | 56, letter-spacing 0.02em | Moon white with Indigo 3 px shadow |
| Chapter number on card | Quicksand 700 | 28, letter-spacing 0.2em | Lavender |
| Ribbon line | Quicksand 600 | 24 (28 on beat scenes) | Midnight `#15153A` on frosted glass |
| Place line (cards) | Quicksand 600 | 22 italic is not used: upright | Frost |
| Button label | Quicksand 700 | 17 (19 on 84 px buttons) | Indigo on Pearl glass |
| Lamp label | Quicksand 700 | 17 | Indigo |
| Dialogue speaker name tag | Quicksand 700 | 17, uppercase off | the speaker's coat colour darkened 35 percent |
| Grown-ups note | Quicksand 600 | 22, line height 1.5 | Midnight on frosted glass |
| Note letters on the comb | Quicksand 700 | 15 | Pewter |

Canvas text (the title lettering canvas, if used) waits for `document.fonts.load('400 120px "Great Vibes"')` and `document.fonts.load('700 18px Quicksand')`.

### 6.3 Rendering technique (concrete recipes)

All art is code: SVG for characters, props and scenes, CSS for panels and buttons, one canvas for snow, one small canvas inside the globe. One shared `<svg width="0" height="0">` of `<defs>` is mounted once (`art/defs.js`) so symbols, gradients and filters are reused.

**R1 Porcelain.** Surface fill `radial-gradient(120% 90% at 28% 12%, #FBFAFF 0%, #F4F1F8 38%, #DCE0F0 100%)`; edge: `box-shadow: inset 0 2px 0 rgba(255,255,255,.95), inset 0 -10px 18px rgba(92,99,133,.18), 0 14px 28px rgba(21,21,58,.28)`. Glaze highlight on every large rounded form: an ellipse (rx = 22 percent of width) of `#FFFFFF` at 70 percent fading to 0, placed upper left, plus a 1.5 px rim line `#FFFFFF` at 90 percent inset 2 px along the top edge and a specular streak (a 3 px wide rounded rectangle rotated minus 12 degrees, white 50 percent) near the upper left.

**R2 Craquelure.** `crackle(w, h, seed)` (seeded `mulberry32`): start 10 to 14 hairlines at random points on the edge; each walks inward in 14 px steps, heading changing by a random amount within plus or minus 0.35 radians, for 60 to 140 px, with a 0.08 chance per step to branch; stroke `#8C93AD` at 16 percent opacity, width 0.7, `stroke-linecap: round`, clipped to the shape. Used on the cabinet doors, the plate frame, the title box lid and the chapter card. Generated once per shape size and cached as an SVG `<symbol>`.

**R3 Frosted glass** (ribbons, lamps, buttons, panels): `background: linear-gradient(160deg, rgba(255,255,255,.62), rgba(220,230,247,.30)); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); border: 1px solid rgba(255,255,255,.75); box-shadow: 0 10px 30px rgba(38,37,79,.25), inset 0 1px 0 #FFFFFF, inset 0 -8px 14px rgba(142,156,230,.12);` plus a faint frost grain (SVG `feTurbulence baseFrequency=".9" numOctaves="1" seed="4"` desaturated to 4 percent white). If `backdrop-filter` is unsupported the same gradient at higher opacity (0.82) is the fallback.

**R4 Rose-gold metal** (gears, pins, lid rims, crank, frames' rivets): `linearGradient` at 135 degrees with stops `#F7D3C9 0%, #E3A59B 30%, #B8706A 55%, #F2C3B6 75%, #C98279 100%`; brushed finish by an SVG filter `<filter id="brushed"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>` composited over the shape (streaks run along x). Gear teeth are generated: `gearPath(teeth, rOuter, rRoot, rHub)` with trapezoid teeth (tooth angle 45 percent of pitch), a ring of 6 round holes, a hub, and a 1 px `#8A4C4A` outline at 60 percent.

**R5 The pin** (`<symbol id="pin" viewBox="0 0 40 40">`): contact shadow ellipse (20, 31, rx 9, ry 3.5, `#26254F` at 35 percent); body circle r 10 with `radialGradient` (centre 35/30 percent) `#FBE4DC, #E3A59B 55%, #8A4C4A`; rim stroke `#B8706A` 0.8; specular dot r 2.6 at (16,15) white at 90 percent; a small crescent highlight at the lower right (white 25 percent). **Inked pin** (`#inked`): the same pin in Steel (`#C9CFE0, #8C93AD, #5C6385`) with an Ink ring r 12.5, stroke 2.5. **Ghost pin**: outline only, stroke Periwinkle 2, dash 3 3, pulse 1.6 s.

**R6 The plate.** Pearl-silver brushed panel: fill `linear-gradient(180deg, #E9EAF6, #C9CFE0)` with the `brushed` filter at 10 percent; alternate rows carry a 4 percent Indigo band so rows read; every fourth column boundary has a 1 px Silver line (beats grouped in fours); dimple = `radial-gradient(circle at 40% 35%, #A9B0CC 0 30%, #E4E7F4 31% 70%, transparent 71%)` at 28 px diameter centred in the cell; the dimple's **target glow** is a Lamp halo `0 0 14px 4px rgba(255,226,176,.55)` pulsing as 3.2 item 6 says. Frame: 8 px Pearl porcelain (R1) with Rose gold corner rivets (r 5) and craquelure (R2). A 1 px `rgba(21,21,58,.18)` inner shadow where the plate meets the frame so the plate looks set into it.

**R7 The comb.** Eight steel teeth (`linear-gradient(90deg, #8C93AD, #F4F1F8 45%, #8C93AD)`), lengths `54 - 3 * row` px (row 0 longest: 54, row 7 shortest: 33), 6 px thick, rounded tips; a Rose gold spine 12 px wide with three screws (r 3). The comb strip also carries the note letters (Quicksand 700 15 px Pewter) to the right of the spine. On the **moon** comb rows 2, 5 and 6 get a tiny Pewter lead weight (r 4) on the tip, the tooth is 6 px longer (the glide takes 400 ms), and a small drawn flat sign (a path 7 x 12 px) sits beside the letter. A plucked tooth rotates minus 9 degrees about its root and settles in 260 ms with two oscillations.

**R8 Light.** Key light is moonlight from the upper left (cool Frost) on every scene; a warm Lamp from the lower right or a window gives a rim on right edges (a 2 px inner line `rgba(255,226,176,.45)`). Shadows are long and soft (blur 18 to 28, offset 6 / 14, `#15153A` at 28 percent). Glow = a radial gradient of Lamp with `mix-blend-mode: screen`, or a blurred copy of the shape. The moon is a Moon white disc with a 90 px halo (Frost at 35 percent) and three faint maria circles `#DCE6F7`; it is never covered by text or a face.

**R9 Snow** (canvas, one per screen, pointer-events none): three depth bands, cap 90 flakes total: near (radius 3 to 5, blur 1.5 px, alpha .8, fall 40 px/s), middle (2 to 3, 25 px/s), far (1 to 1.5, 12 px/s); sway `sin(t * 0.6 + phase) * 14 px`; wind per place: attic and shop front 0, hill gusts (a horizontal push of 60 px/s that pulses every 5 s), pond none and fewer flakes (30), square none and flakes stop after Orlo's arrival then restart in the last beat. Under reduced motion the flakes are drawn once and not moved. The loop stops on `visibilitychange` hidden.

**R10 Atmosphere.** Each place has 2 to 3 mist bands (blurred SVG paths, 12 px blur, `#E9EAF6` at 22 percent) drifting 4 to 8 px/s; a vignette `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(14,14,43,.45) 100%)`; a still film-grain layer (`feTurbulence baseFrequency=".85"`, 3 percent). No banding: every sky gradient gets 1 percent noise from the grain.

**R11 Frost lettering** (the title): the title is lettered as frost on a window pane: Great Vibes text rendered with `fill: rgba(251,250,255,.88)`, a 1 px `#FFFFFF` stroke, a blurred copy underneath (blur 6, `#DCE6F7` at 60 percent), tiny ice crystals (6 small six-armed stars of 0.6 px strokes) at letter ends and a diagonal glint that sweeps once every 9 s. See 6.4.

**R12 The snow globe.** A circle (170 px in puzzles, 300 on the title) clipped scene: `radial-gradient(circle at 32% 26%, rgba(255,255,255,.85) 0 6%, rgba(255,255,255,.15) 14%, rgba(191,216,242,.12) 55%, rgba(255,255,255,.35) 98%)` glass over a Dusk violet to Periwinkle interior; a tiny winter scene (a hill, two pines, a street lamp) at the back, the **turntable** (an ellipse disc with a Rose gold rim) at the base rotating by `position / N * 360` degrees with the figurine standing on it; a Rose gold ring base with a pearl pedestal; interior snow 40 flakes that swirl on every pluck (an impulse of 30 px/s on nearby flakes) and settle in 2 s.

**R13 The mini cylinder** (in the box's mechanism, bottom right of the plate frame on wide screens, 150 x 90): a brass drum (Rose gold, R4) seen end-on at a slight angle: a canvas draws the pins around its circumference projected with `x = cx + R sin(theta)` and foreshortened by `cos(theta)`, turning with the sweep, with a tiny comb touching the front. It exists to show the real machine.

**R14 Textures per surface** (so nothing is flat): porcelain gets glaze highlight plus craquelure; steel gets brushed noise; rose gold gets the R4 gradient plus brush; glass gets frost grain plus rim; paper (tiles, the note) is Mist with fibre noise and deckled edges (an SVG displacement filter `feTurbulence baseFrequency=".04" numOctaves="3"` with `feDisplacementMap scale="3"`); snow gets sparkle (one flake in twenty twinkles 0.6 s); skies get grain.

### 6.4 Composition of every scene

All sizes are for 1024 x 768 (landscape) and 768 x 1024 (portrait); scale by `min(width / 1024, height / 768)` for landscape, `min(width / 768, height / 1024)` for portrait, rounded; at 1366 x 1024 and 744 x 1133 the same arrangement with larger gaps (never stretched hit targets: buttons keep their pixel sizes). Safe-area insets are added to every edge. Foreground, middle, background and the light source are named for each.

**Title** *(a full-bleed living illustration)*.
- *Landscape*: Background (full bleed): the attic's round window, 560 px wide, centre at x 66 percent, y 38 percent: inside it a Midnight to Dusk violet sky, the **moon** (150 px, at the window's upper right, the focal point, nothing over it), snow drifting, the village roofs in Indigo and the clock-tower face lit Lamp. Middle: the workbench along the bottom third (Pearl-and-Frost wood-free surface: a slab of pale frosted glass on steel legs), on it the **big open music box** (460 x 250, pearl porcelain, rose-gold lid rim, the cylinder visible, the comb, four turning gears, and the snow globe on the lid with the little hill scene; Wren perched on the lid's edge). Foreground: Audrey, standing at the bench's left end, 330 px tall (43 percent of the height), facing the box in three-quarter view, ponytail swinging, one hand on the crank; she must not cover the moon or the box's globe. The title **"Music Box"** is lettered in frost on the upper left pane of the window (R11), 128 px, left edge x 8 percent, never across a face. Buttons lower right on a frosted glass slab (260 x 300) clear of the art: **Continue** or **Begin** (84, primary, full width of the slab), **New game** (72) and **Free play** (72) below; at the top right three 72 px squircles in a row, **Voice**, **Sound** and **Grown-ups** (a key icon), and **Home** (72) at the top left.
- *Portrait*: the window fills the upper 56 percent (centre x 50 percent), moon at its upper right; the box and globe stand centred on the bench at 62 to 80 percent height; Audrey at the left of the bench, 360 px tall; title across the window's upper pane, 104 px; the button slab runs full width along the bottom (three buttons in a row).
- Light: moonlight from the window, warm rim from the clock-tower glow. Motion: snow, Wren's blink and head turn, the gears turning slowly, the globe's snow settling, a glint on the title every 9 s.

**Opening panels P1 to P3** (full-bleed, 16:9 crop in landscape, 4:5 in portrait, same art re-cropped): P1 the clock shop in the lane at dusk (the attic window lit, a tiny Orlo shape closing the door with a scarf: shown only as a silhouette leaving down the lane, back to us); P2 the bench close up: the iron key on a velvet-grey cloth, the folded note with Orlo's handwriting (Great Vibes is not used: the handwriting is a drawn script path, 6 lines), Orlo's long coat on a peg, Audrey's hands taking the key; P3 the open box on the bench with Wren waking (eyes open, wing unfolding), Audrey leaning in, 340 px tall at the left. **Next** (84) lower right, **Skip** (72) top right (never the same corner as Home). Cross-fade between panels is the frost wipe (6.8).

**Chapter card**: a Pearl porcelain plaque (R1 + craquelure), 620 x 300, centred on the chapter's place illustration (dimmed 35 percent): chapter number (Quicksand 700, Lavender), the name in Quicksand 700 56, then the place line in Quicksand 600 22 px. Light: the place's own. The card frosts in (breath on glass reveal, left to right, 900 ms) and **Next** (84) appears under it after 1.2 s.

**Beat scenes** (arrival and dialogue; five places). Foreground, middle, background per place; Audrey lower left (about 30 percent height), the friend lower right (about 40 percent height), ribbon along the bottom.
1. **Attic workshop** (dusk): back wall of Dusk violet panelling lit by the round window (Champagne band at the bottom of the sky, Periwinkle above); middle: shelves of unfinished boxes, hanging gears, Orlo's coat, a Lamp desk lamp; foreground: the bench. Light: window left, Lamp lower right. Atmosphere: dust motes, snow outside.
2. **Shop front** (blue evening): the shop window glass seen from inside, big (full width), with the street beyond: lamp posts glowing Lamp, snow falling fast (near band dense), the friend outside the window pressing a mitten to the glass, frost fern patterns in the corners of the pane; inside: the bench edge and the box. Light: street lamps (Lamp halos) and the blue evening.
3. **Lantern hill** (moonrise): the crest of a hill at the left, strings of paper lanterns (Lamp and Rose gold light, 12 of them, swaying 3 px) between three posts, a big moon rising at the right (200 px, focal), scarves streaming sideways, snow flurries in gusts; the box case on a stump. Light: moon from the lower right, lanterns warm.
4. **Frozen pond** (deep night): the pond fills the lower half, ice Frost with reflected moon and cracks (white hairlines), mist bands low on the ice, bare reeds in Pewter, a fallen log at the left; the moon high at the top right (focal); fewer flakes. Light: moon, cold; lamp on a lantern post at the right edge.
5. **Village square** (midnight): the clock-tower at the back left (face lit Lamp), snowy rooftops, a crowd of eight unnamed neighbours, children and grown-ups, who each have a face, hands, a scarf, a hat or hood and most a lantern, and who look up at the rising lanterns (`art/villagers.js`; tested: every neighbour drawn has a face; the cabinet scenes leave the crowd out, because the cabinet hides their heads; nobody stands on the empty chair), 20 lanterns rising on thin threads in three sizes, the empty chair, the box on a table in the foreground; snow stops. Light: lanterns, the clock face, the moon above the tower.

**Puzzle bench** (all puzzle screens; the place of the chapter is the backdrop seen **above and behind** the machine; the left column and top strip are the place's illustration, the plate area is a pearl workbench set in front of it).
- *Landscape 1024 x 768* as drawn in section 3.1: left column x 0 to 236: Home and Hear (top), the ribbon panel, the snow globe (170, the friend's miniature on the turntable) and Audrey (270 tall, waist up, hand on the crank wheel 120 px at the left column's bottom edge). The right area: the lamp row (64 high, lamps of 150 px, in a row on a strip of the place's sky), the plate, and the controls row on a frosted glass shelf. The place shows through the gaps: its sky above the lamps, its ground line behind the controls. Light: the place's.
- *Portrait 768 x 1024* (safe insets top 47, bottom 34, so y 47 to 990 is usable): a **scene band** y 47 to 300 holds the place illustration, Audrey (250 px, waist up, centre-left, hand on the crank wheel of 120 px at the band's lower left), the snow globe (150, upper right) and **Play** (84, under the globe, lower right); Home and Hear (72 each) sit at the band's top-left over the sky, clear of Audrey's head. The **ribbon** runs y 304 to 376 (x 12 to 756, 28 px text, up to two lines; the longest line of the game fits in two lines at this width, checked by test). The **lamp row** y 380 to 444 (up to five lamps, 140 px wide each in portrait). The **plate** y 452 to 980 (528 px) at x 12 to 660: comb 56, **9 columns** (576), frame 16, so `W = 9`. A **control column** (72 px buttons, 4 px gaps, x 672 to 756, y 452 to 980) holds from the top: the dish, Undo, Help, then whichever of Hum, the comb toggle and gears 18, 12, 8 the puzzle has (seven items fill it exactly; no puzzle has more). Every story puzzle has at most 9 columns except 5.3 (12), which pans with the pan bead (section 3.6).
- *Phone 390 x 844*: see section 11 (`phoneBench`): cells of 60 px, the squares beside and under the plate, the lamps as two chips to a row, Audrey's bust over the line when the band is tall enough.
- *Phone on its side 844 x 390 and 667 x 375*: see section 11 (`shortBench`): a window of the plate's rows, a left column, a grid of squares at the right.
- *Tile puzzle 5.1*: the bench's top half is the square at midnight; the lower half is the long brass cylinder drawing with four slots (200 x 150 each, landscape; 2 x 2 in portrait), the tile tray on the right (four tiles 120 x 120), Hum and Play below.

**Gift scene**: place of the chapter; a small pearl table at the centre bottom; the finished box open on it (300 wide) with the globe turning; the three figurine targets (120 x 150) on a Mist felt tray in front; Audrey left (30 percent height), the friend right (40 percent), the ribbon below, **Give** (84) at the right of the ribbon. Portrait: the tray under the box, the two figures above the table.

**Cabinet and resting scene**: the cabinet fills 90 percent of the width and 78 percent of the height, centred: Pearl porcelain frame with craquelure, two glass doors swung open to the sides (frost-glass, 30 percent opaque), three shelves with a rose-gold rail each, the interior backed by the place's colours as a soft gradient with a window glow; the story boxes on the top shelf, free cradles on the lower two, Orlo's drawer at the base. Behind: the place's wall (blurred 8 px). The three buttons stand in a row on a frosted shelf under the cabinet (each 84 x 84 plus label; 220 px apart). Audrey at the lower left corner, 30 percent height, glad, looking at the new box; Wren on the cabinet's top edge. Portrait: shelves stacked, the three buttons in a row at the bottom, Audrey at the lower left.

**Free play bench**: the puzzle bench with a tools row where the lamps were (layout in section 5.3); the left column's ribbon shows the line once and then the current tune's name; the globe holds the last figurine. Controls never shrink below 72 px and the plate never loses rows.

**Ending**: the square at midnight, wide, the camera slowly pulling back from 1.12 to 1.0 (14 s, on one layer which holds the art and every figure, so the picture always fills the window and never shows its own edge; reduced motion shows the final 1.0) over a group picture. Audrey and Orlo stand in the middle (about a third of the height). Mia dancing, Hugh with chin up and Olivia counting arrive on the left with line 5.fin5; Luke and Tristan side by side, Bella singing and Mommy arrive on the right with line 5.fin6. The friends are about 0.9 of Audrey's height, in a front and a back row (the back row 12 percent smaller and a little higher) so that every face is clear of every other; their feet are above the ribbon. All of this is `scenes/ending-layout.js`, a pure function tested at twelve window shapes. Then the cabinet, lit, with the card "The cabinet stays open." in Quicksand 700 44.

**Grown-ups note**: a frosted glass panel (620 x 560 landscape, full width minus 48 portrait) over the dimmed title art, a **Close** button (84) at its bottom; the text 22 px; the credits at the foot in 17 px. **New game ask**: a frosted panel with a picture (a closed storybook with a snowflake, beside Wren asleep), the line `sys.newGameAsk` (spoken and shown) and two 84 px buttons, **Start again** and **Keep my story**.

### 6.5 Characters and props (code-drawn SVG, layered so that arms, heads and eyes can be animated)

**Style.** Lightly glazed illustrated children, about four heads tall (not pegs, not dolls): rounded heads with a clear chin, large oval eyes with two highlights, small nose line, a soft mouth, cheeks with a gentle blush, hair in three tones (base, shade 15 percent darker, highlight 25 percent lighter) with a glaze highlight arc, coats with seams and buttons, **hands with thumbs** (mittens drawn with a thumb and a cuff), boots. Outline: none; shapes meet by value; a 1 px Pewter line only around eyes, brows and the mouth. Every character has a soft Indigo drop shadow on the ground and a faint Frost rim light on the moon side.

| Character | Look | States (all drawn, switchable in 250 ms) |
|---|---|---|
| **Audrey** (golden blonde ponytail `#E2BD5F`, a girl of about five or six) | Periwinkle coat with silver buttons, Pearl scarf, Rose gold key pendant, Frost mittens, Dusk violet boots; eyes blue-grey `#6C8FBF`; the ponytail has a Lavender ribbon and swings with every move | idle (breathing 3.6 s, blink every 4 to 6 s), glad (eyes crescents, ponytail bounce, small hop 6 px), thinking (head tilts 8 degrees, a mitten at the chin), listening (head turns to the speaker), cranking (right arm angle follows the crank, left on the bench), giving (both mittens forward holding a box), pointing (one arm out toward Wren's target) |
| **Wren** (clockwork wren, 90 px) | Porcelain body Pearl with Periwinkle wing scallops, Rose gold wing hinges and tail fan, a wind-up key on the back that turns slowly, tiny black bead eyes with Moon white glints, a Silver beak | perched (blink, wing tuck, key turning), chirp (beak opens, two small note rings), flying (wing flap 6 Hz, path along a curve), pointing (hovering, leaning toward the target), wiggle (head tilt plus wing flutter 1.2 s), hum (beak open, soft ring lines), glad (a spin on the spot, 700 ms) |
| **Mia** (black long hair) | Plum scarf, periwinkle coat; tall and quick | idle (bouncing on her toes, 1.1 s), glad (arms up, a twirl), thinking (finger to lips, lifting one foot), **eager** (hands clasped, leaning forward at the window) |
| **Hugh** (auburn short hair) | Slate-teal coat, **the striped scarf** (five stripes, Periwinkle and Silver) wrapped twice, holding a kite string with no kite | idle (head down, string trailing), glad (head up, a small smile, string held out), thinking (looking at the hill), **lifting** (head rises one notch per lit scarf stripe) |
| **Olivia** (pale blonde bun) | Lavender coat, Pearl scarf, a lantern pole in one hand | idle (twisting her scarf), glad (a small curtsey), thinking (counting on fingers), worried (shoulders up) |
| **Luke** (dark brown swept hair) | Blue coat, Silver mittens, hands behind his back | idle (kicking snow), glad (relief, shoulders drop), thinking (looking down), **sorry** (head bowed, mittens together) |
| **Tristan** (sandy short hair) | Moss coat, sketchbook and a pencil, sitting on a log | idle (drawing), glad (looks up, a small smile), thinking (pencil at his mouth), **hurt** (turned away, shoulders in) |
| **Bella** (chestnut long hair) | Cornflower-teal coat, Rose gold buttons, a song sheet | idle (humming, swaying), glad (sings with her mouth open), thinking (tapping her chin with the sheet), **muddled** (hands over her ears, laughing) |
| **Orlo** | A long Indigo coat, a long Lavender scarf, a hat, round spectacles that glint, white whiskers and a kind smiling face (seen close in the finale, so he has one) | walking (a slow stride), standing, listening (head bowed to the box) |
| **Mommy** | In the finale only, with the friends: the same rig as the children, a little taller | idle |
| **Neighbours** | Unnamed small figures in the square (`art/villagers.js`): eyes with a glint, blush, a soft mouth, a coat, scarf, hat or hood, boots, one hand holding a lantern | still; the lanterns rise behind them |

Faces: the eyes lead; **glad** raises the cheeks and curves the eyes; **thinking** lifts one brow and looks up and aside; the mouth never opens wider than a soft O. Hair, eyes and skin always come from `CAST` (the `HAIR` colours and `SKIN`) so each person looks like themselves.

**Figurines** (porcelain miniatures, 60 x 70 px, Pearl with painted details, a glaze highlight and a Rose gold base ring): story gifts, three per gift (ids in backticks): **Mia**: `shoes` dancing shoes (fit; a pair of shoes with ribbons, Periwinkle), `lantern` (near; a paper lantern, Lamp-tinted glass), `snowflake` (off; six-armed, Frost). **Hugh**: `kite` (fit; a diamond with a tail of three bows), `bird` (near; a small bird in flight, Periwinkle), `snowman` (off; Pearl with a Plum scarf). **Olivia**: `dancer` (fit; a girl in a Lavender skirt, one foot raised), `drum` (near; a small drum with Rose gold hoops), `star` (off; five points, Champagne glaze). **Tristan** (from Luke): `easel` with a drawing (fit; a tiny easel holding a painted hill), `brush` paintbrush (near; a brush standing in a jar), `trumpet` (off; Rose gold). **The trio**: `skaters` three skaters holding hands (fit), `bell` (near; Rose gold), `fox` (off; a small fox, Pearl and Periwinkle, no orange). **First box**: Wren. **Orlo's thank-you box**: a tiny clock tower with Lamp windows. **Free shelf**, eight (the ids `sun, moon, bird, leaf, house, boat, star, flower`; the story's `bird` (Hugh) and `star` (Olivia) are the same two pieces as the shelf's): sun (Champagne disc with rays), moon (a crescent with a face-less curve), bird, leaf, house, boat, star, flower (five petals, Lavender). Each figurine has one 3-tone glaze and the lamp halo behind it on the cabinet.

**Props.** The box (porcelain, 3.1 sizes), the crank (a 120 px wheel in R4 rose gold with a 56 px handle and a Pearl bead grip, turning with the finger), the **pin dish** (a shallow Frost-glass dish with 7 loose pins), **gears** (R4; teeth counts 18, 12, 8 with the number engraved), the gear train picture (12-tooth driver and the output gear, meshing, in the box's mechanism bay), the **follower comb** (the same comb in Frost glass instead of steel, with a Cornflower spine), the **follower rail** (a Rose gold rod under the plate, 7 notches as small beads), **threads** (R: 2 px Silver lines, taut with a star, slack with a catenary and two fray ticks), **lamps** (tags: 150 x 64, R3 glass, a bead 28 px at the left, the label at the right), Hugh's scarf for 2.4 (a 5-stripe scarf drawn on Hugh and mirrored as a large version on the lamp row), the **glass pane** for mirror puzzles (a 6 px wide Frost pane between the phrases with a vertical glint), the **pan rail** (a Rose gold axle with a Pearl bead).

### 6.6 Buttons and frames

- **Glass squircle button** (Home, Hear, Undo, Help, Hum, Comb, Pins (the dish), the gears, Close, Tunes, Keep, Fresh, Shorter, Longer, Higher, Lower, Skip, Next, Back, Give; 72 or 84 px square, corner radius 28): R3 glass with a Pearl porcelain rim (4 px) and a Rose gold hairline; the icon (36 px line icon in Indigo, 2.5 px strokes, round caps; drawn in code, no icon font) in the upper part; the word below it **inside the button** in 17 px Quicksand 700, never more than **7 characters** (so at most about 67 px, inside the 76 px of clear width); longer words are shortened for the visible label and kept whole for the accessible name (the comb toggle shows *Sun* or *Moon*, accessible name *Sun comb* or *Moon comb*; the dish shows *Pins*). Pressed: the button sinks 3 px and its shadow tightens; focus: a Periwinkle 3 px outer ring. A control that cannot act is not drawn (never greyed). **Home** is always the same 72 px squircle at the top-left corner (x 12, y 12 plus the safe top inset).
- **Pill button** (Begin, Continue, New game, Free play, Give, Next, Stay and look, Next chapter, Play a puzzle again, Start again, Keep my story; 84 high for primary pills and 72 for secondary ones, at least 200 wide): R3 glass capsule, Rose gold hairline, the icon at the left (36 px) and the label (19 px Quicksand 700, Indigo) at the right, padding 24 px at the ends; the primary pill has a Lamp-tinted inner glow instead of a different colour. Label text is measured: the pill is `max(200, textWidth + 36 + 24 * 3)` wide.
- **Lamps** (tags): 150 x 64 R3 glass, corner radius 32, the bead at the left (28 px), 1 or 2 words (17 px), progress beads under the word (4 px dots).
- **Frames**: Pearl porcelain with craquelure (plate frame, cabinet, chapter card, box card) and R4 rivets at corners.
- **Ribbon**: R3 glass panel, corner radius 24, the speaker as a separate 72 px bead at its top (section 3.1).
- Nothing in this game uses a cream rounded button, a wooden panel or a 3D bevel.

### 6.7 Icons (36 px line icons, drawn in code in `art/icons.js`; Indigo 2.5 px strokes, round caps)

`home` (a small house), `hear` (speaker with two arcs), `play` (a triangle), `stop` (a rounded square), `turn` (a curved arrow around a dot), `undo` (a curved back arrow), `help` (a lantern), `hum` (an ear with a note), `sun` (a disc with rays), `moon` (a crescent), `gear` (a gear), `follower` (two combs one behind the other), `give` (a box with a bow), `keep` (a shelf with a box), `change` (two swapping arrows), `hear-it` (a note in a bubble), `again` (a circular arrow), `stay` (an eye), `next` (a right arrow in a circle), `skip` (a double arrow), `back` (a left arrow), `free` (a pin and a comb), `tunes` (a music box with a note), `fresh` (a blank plate), `longer` / `shorter` (a plate with arrows), `higher` / `lower` (up and down arrows beside teeth), `grown` (a key), `sound` (a bell), `voice` (a mouth with arcs), `close` (an x). Tag glyphs (lamp icons) from section 4.1: `dimple`, `ear`, `hare`, `turtle`, `moon`, `combs`, `dots`, `leap`, `palette`, `nodup`, `steps`, `house`, `wave`, `row`, `again`, `spark`, `mirror`, `qmark`, `tick`, `flag`, `knot`, `knot3`, `pin`, `return`, `door`.

### 6.8 Motion list and transitions

| Motion | Spec |
|---|---|
| Idle breathing (characters) | 3.6 s sine, 1.5 px scale |
| Blink | every 4 to 6 s random, 140 ms |
| Pin seat | spring 220 ms, 2 px overshoot, ease `cubic-bezier(.2,1.4,.4,1)` |
| Pin lift | 140 ms ease-out, rise 6 px, fade |
| Tooth pluck | rotate -9 degrees then settle, 260 ms, two oscillations |
| Comb sweep | linear at the gear's tempo; the plate does not move |
| Turntable | continuous: angle = position / N * 360 |
| Gear swap | roll 600 ms ease-in-out, mesh nudge 120 ms |
| Lamp lights | 400 ms fill, star pops 200 ms |
| Ghost pin | pulse 1.6 s, scale 0.94 to 1.06 |
| Wren fly | quadratic curve, 900 ms ease-in-out, wings 6 Hz |
| Wren wiggle | 1.2 s, head tilt 12 degrees, wing flutter |
| Snow | continuous, bands as in R9 |
| Mist | drifting 4 to 8 px/s |
| Globe snow | impulse on pluck, settles in 2 s |
| Solve glow | radial warm light wells in the globe in 600 ms, holds 2.4 s |
| Box into cabinet | 1.2 s curve, slight spin, lands with a soft shadow and a chime |
| Figurine mend | spin 500 ms, lamp swell 800 ms |
| **Frost wipe** (scene transition) | 500 ms: a frost vignette grows from the centre (a radial mask expanding from 0 to 120 percent while the old scene cross-fades to the new one); never a slide |
| Chapter card | breath-on-glass reveal left to right 900 ms; Next appears after 1.2 s |
| Reduced motion (`prefers-reduced-motion: reduce`) | no snow motion (static flakes), no mist drift, no wiggle, no frost wipe (plain 150 ms cross-fade), no pulsing dimples (a steady 0.55 glow), the sweep, crank, plucks and turntable remain because they are the game's meaning (short 120 ms versions of pluck and pin seat) |
| Hidden page | `visibilitychange`: pause snow, mist, globe loops, Wren; stop sounds and the sweep |

### 6.9 Icon, favicon, hub tile, manifest

- **App icon** (`scripts/make-icons.mjs`, rewritten with its existing primitives `fillSolid`, `fillCircle`, `fillEllipse`, `fillPoly`; gradients are built from 24 stacked fills): background a vertical Dusk violet (`#4B4682`) to Midnight (`#15153A`) gradient; a **snow globe** (a circle of radius 36 percent of the icon, centre at 50 percent, 44 percent) with a Frost to Periwinkle interior gradient, a tiny Moon white crescent at its upper right, a small hill (an ellipse in Pearl) and a pine (a triangle in Dusk violet) inside, a white glass highlight arc; a **rose-gold base** (ellipse, 46 percent wide) with three gear teeth hinted at its sides; five tiny Moon white flakes. Maskable variant: the same with the globe radius 30 percent so it survives the circular crop. Sizes as the current outputs (180, 192, 512, 512 maskable).
- **`public/favicon.svg`** (64 x 64): `<rect rx="14" fill="#26254F"/>`, a circle (cx 32, cy 28, r 18) filled with a Periwinkle radial gradient, a crescent in `#FBFAFF` at (40, 20), an ellipse base (cx 32, cy 50, rx 16, ry 6) `#E3A59B`, a tiny pine polygon `#4B4682` at (28, 36).
- **Hub tile** (`meta.js`, `viewBox="0 0 160 150"`): a rounded rectangle plate `#26254F` as the background; a pearl porcelain box (x 22 to 138, y 70 to 124, rx 12, `#F4F1F8`, rim `#E3A59B`); a snow globe on its lid (circle cx 80, cy 52, r 34, interior gradient Periwinkle to Frost, a crescent moon, a hill, a pine, highlight arc); a rose-gold crank (circle cx 142, cy 104 r 13 `#E3A59B` with a handle line and bead); five dots of pins on the box front (`#E3A59B`, r 3.4) as a pin row. `id: 'music-box'`, `name: 'Music Box'`, `tone: 'periwinkle'` (check whether the hub uses `tone`; if the hub only knows old tones, keep `'oak'` there and say so in the commit).
- **Manifest**: `name: "Music Box"`, `short_name: "Music Box"`, `description: "Pins, a comb and a snow globe: make music for friends."`, `background_color: "#15153A"`, `theme_color: "#26254F"`. **index.html**: `<meta name="theme-color" content="#26254F">`, description the same, `html, body { background: #15153A; }`, apple title `Music Box`. **README.md**: one paragraph describing the game (story, pins, rounds), the controls, and that tunes are public domain, plus the existing Develop and Test sections.

### 6.10 Look-and-improve process (required)

Build the title, a puzzle bench and the cabinet first as flat layouts; screenshot at 1024 x 768 and 768 x 1024 (the gate does this); look at each with the Read tool; fix the worst problem; repeat. **At least four full rounds**: (1) layout, hit targets and no clipping; (2) values and light (the moon and lamp read as focal points; no flat areas); (3) texture (glaze, craquelure, brushed metal, frost grain, mist); (4) characters (faces, hands, poses, states) and motion. At each round check: no text overlaps art, no label touches its frame, every figure is large enough to love, no large empty area, no emoji, nothing clipped at any of the six viewports.

## 7. Sound spec

**Character.** Glass, steel and felt in a quiet snowy room. High-key, soft attack, long gentle tails; nothing sharp, nothing above gain 0.06 per voice, no fanfares, no noise longer than a second. Everything goes through `withMix(audio, (ctx, dest, time) => ...)` with the existing helpers (`amp`, `tone`, `tick`, `noiseBuffer`, `track`, `silence`, `stopSounds`). One `AudioContext`, the shared mixer. `noise(freq, type, dur, gain)` below is a filtered-noise burst made with `tick`; `tone(f, type, dur, gain, delay, slideTo)` is `tone`.

**The comb itself** (the notes are the game). A column is struck with `strikeAt` on one sample; the number of simultaneous pins scales each by `1 / sqrt(count)` (kept).

| Voice | Recipe |
|---|---|
| **Sun comb** | the existing `comb` timbre: partials ratio 1 (gain 1, decay 1.16 s), 2.003 (0.15, 0.64 s), 4.97 (0.05, 0.18 s), click bandpass 1900 Hz Q 1.3, 18 ms; peak 0.07 |
| **Moon comb** | the same partials with gains 1 / 0.6 / 0.4, decays times 1.1, a lowpass at 3400 Hz on the sum and a quieter click (0.12); peak 0.066: warmer and rounder |
| **Follower and Hum** | the existing `bells` timbre: ratios 1 (0.9, 1.4 s), 2.01 (0.3, 1.02 s), 2.76 (0.16, 0.7 s), highpass click 2400 Hz; peak 0.05 (follower) or 0.055 (Hum) |
| **Frequencies** | sun: 261.63 293.66 329.63 349.23 392.00 440.00 493.88 523.25 Hz for rows 0 to 7; moon: rows 2, 5, 6 become 311.13, 415.30, 466.16 Hz; free-play rows 8 to 11 are D5 587.33, E5 659.25, F5 698.46, G5 783.99 (E flat 5 622.25 on moon) |

**Effects** (all parameters final):

| Cue | Recipe |
|---|---|
| UI press (buttons) | tone 988 Hz sine 0.04 s gain 0.015 + noise(3000, highpass, 0.02, 0.01) |
| `pinSeat` | noise(3200, bandpass Q 4, 0.02, 0.05) + tone 1568 sine 0.05 s gain 0.02 |
| `pinLift` | noise(2400, highpass, 0.02, 0.03) + tone 1175 sine 0.04 s gain 0.015 |
| Crank ratchet | noise(1400, bandpass Q 6, 0.012, 0.03) at every 45 degrees of turn |
| Play (motor) | noise(220, lowpass, 0.35 s, rising 0.004 to 0.015) |
| `lamp` | tone 1318 sine 0.35 s gain 0.03, then tone 1760 sine 0.3 s delay 0.09 gain 0.02 |
| `combSwap` | tone 2200 sliding to 1800 Hz sine 0.08 s gain 0.02 + a tiny tink tone 3520 0.03 s gain 0.01 |
| `gearMesh` | noise(1200, bandpass, 0.25 s, 0.02) + three ticks tone 900 triangle 0.02 s, 40 ms apart, gain 0.015 |
| `solve` | tones 523.25, 659.25, 783.99, then 1046.5 (sine plus triangle at 0.4), 0.8 s each, delays 0, 0.16, 0.32, 0.48, gain 0.045 each + sparkle noise(7000, highpass, 0.35 s, 0.008) |
| `chirp` (Wren) | tone 2100 sliding to 2800 sine 0.07 s gain 0.02 with a 30 Hz, 20 Hz vibrato, then tone 2600 to 3300 0.09 s delay 0.09 |
| Wren wiggle tick | tone 3000 sine 0.02 s gain 0.008 |
| Chapter card | tones 261.63 and 392 sine swelling over 1.4 s gain 0.03, plus tone 1046.5 triangle 0.4 s delay 0.5 gain 0.012 |
| Frost wipe | noise(1800 rising to 4200, bandpass, 0.5 s, 0.012) |
| Page (opening) | noise(900, lowpass, 0.25 s, 0.02) |
| Box into cabinet | tones 1568 and 2093 sine 0.5 s gain 0.025, delay 0.9 |
| Mend | tone 659.25 sliding to 783.99 sine 0.3 s gain 0.03 + tone 2637 sine 0.15 s delay 0.1 gain 0.01 |
| Slack thread (touch) | tone 330 sliding to 311 triangle 0.12 s gain 0.012, never a buzzer |
| Figurine placed on lid | tone 1760 sine 0.06 s gain 0.02 |

**Ambient bed** (on by default at very low level; off with **Sound**). Three layers, all through `withMix`, restarted on each place change with a 2 s cross-fade: (a) **snow hush** noise through bandpass 500 Hz Q 0.5, gain 0.008, with a 0.07 Hz LFO at 40 percent depth; (b) **room tone** by place: attic, a clock ticking once a second (tone 1800 sine 0.008 s gain 0.004) and a low wood-less hum (sine 60 Hz gain 0.004); shop front, muffled street (noise 300 lowpass, gain 0.006) plus a distant shop bell every 40 to 90 s (partials 1318, 1760, gain 0.01); hill, wind gusts (noise bandpass 700 with a 0.15 Hz LFO at 70 percent depth, gain 0.012); pond, near silence with an ice ping every 8 to 15 s (tone 1800 sine 0.4 s gain 0.006); square, a distant bell (partials 392, 987, gain 0.008) every 20 to 40 s, and during the finale a soft sustained pad (sine 196 and 294 Hz, gain 0.012); (c) nothing else. The bed pauses when the page is hidden.

**Voice.** `createVoice({ audio, game: 'music-box' })` from `src/sound.js`; the narrator is `'music-box'` in `src/voice/speakers.js` (add `'music-box': { voice: 'F3', speed: 0.8, pitch: 1 }`, the only edit allowed in `src/voice/**`); characters speak with `who` set to their cast id. Lines of a chapter (the ids in section 2.6 for that chapter, plus its puzzle lines) are given to `voice.prepare` when the chapter card appears, so the first spoken line is ready. A line is spoken when it appears on the ribbon; **Hear** and tapping the ribbon repeat it; **Voice off** (the title toggle, or long-press on Hear) stops speech and the lines are only shown; **Sound off** mutes the ambient bed and every effect except the notes of the tune she is making. Nothing waits for speech to finish (the gate runs with the voice model blocked): `speak()` is fire-and-forget, `Next` works at any time and cancels the current line. When **Sound** is off and puzzle 1.4 or 5.1 is open, the Hum target is also shown (dimples for 1.4; the correct slot number as a small bead on each tile for 5.1), so the game stays playable silent.

## 8. Save schema with migration from the current key

**Key:** `sparkle-music-box` (kept). It is the **only** string in `src/games/music-box/` that begins with `sparkle-` (the gate writes junk to every such literal it finds; a guard test greps for others). **Version:** `v: 3`.

```json
{
  "v": 3,
  "story": {
    "began": true, "scene": "puzzle", "chapter": 2, "beat": 4, "puzzle": "2.2",
    "solved": { "1.1": { "pins": [null,4,null,null], "comb": "sun", "gear": "walk", "follow": 0, "order": [] } },
    "gifts": { "mia": "shoes", "hugh": "kite", "olivia": "dancer", "luke": "easel", "trio": "skaters" },
    "tiles": ["a", "b"], "mended": false, "done": false
  },
  "work": { "puzzle": "2.2", "pins": [0,4,2,null,3,7,null,null], "comb": "sun", "gear": "quick", "follow": 0,
            "heard": false, "played": { "sun": false, "moon": false }, "order": [], "view": 0 },
  "free": { "n": 16, "pins": [[0],[2],[4]], "comb": "sun", "gear": "walk", "follow": 0, "voices": 2, "rowOffset": 0, "tone": "comb", "figurine": "sun" },
  "lastDraft": null,
  "boxes": [ { "id": "box-1", "figurine": "sun", "n": 16, "pins": [[0],[2]], "comb": "sun", "gear": "walk", "follow": 0, "voices": 2, "tone": "comb" } ],
  "nextBox": 2,
  "settings": { "voice": true, "sound": true }
}
```

Field rules (every one is cleaned by whitelist; nothing is spread from input): `story.scene` one of `opening, card, beat, puzzle, gift, rest, ending`; `chapter` integer 1 to 5; `beat` integer 0 to 99; `puzzle` a known id or null; `solved` is kept only for known ids whose stored state passes `solved(puzzle, state)` in `rules.js` with `played` taken as `{ sun: true, moon: true }` and `heard` as true (so 2.3 survives a reload; a corrupt or edited solution is dropped, so the cabinet and later chapters can never be unlocked by junk); `gifts` keys from `mia, hugh, olivia, luke, trio` with values among that gift's three figurine ids; `tiles` a subset of `a b c d`; `work` only if its puzzle is the current one or an unsolved reachable one, with `pins` of length `N` and rows 0 to 7 or null; `free` and `boxes` pins are arrays (length `n`) of up to three sorted distinct rows 0 to 11; `n` one of 8, 16, 24, 32; `follow` 0 to `n - 1`; `rowOffset` 0, 2 or 4; `tone` `comb` or `bells`; `figurine` one of the 8 free figurines or a given story figurine; `boxes` at most 8, ids unique and of the form `box-<n>`; `nextBox` an integer 1 to 99 999.

**`parseSave(raw)`** never throws: it accepts a string or object; invalid JSON, a non-object, an array, `null` or anything else returns a fresh save; unknown keys are ignored (`__proto__`, `constructor`, `prototype` are never read); numbers are coerced with `Number`, checked with `Number.isInteger`, and clamped. The gate's two junk payloads (`{"v":99,"x":[1,` and `{"v":2,"chapter":"zz","done":7,"progress":null}`) both return a fresh save and the game opens on the title with **Begin**. **`loadSession`** wraps `localStorage.getItem` in `try/catch`; **`saveSession`** wraps `setItem` (a private browser or a blocked store makes it a no-op, the game plays on). Writes are debounced 150 ms and flushed on `pagehide` and `visibilitychange`.

**Migration from the current payload** (unversioned): the old shape is `{ draft: { roll, comb, position }, rolls: [{ id, stamp, roll, comb }], next }` where `roll` is 32 columns, each an array of row numbers 0 to 7 (the old pentatonic pitches) or 8 to 10 (drum, woodblock, shaker). If the parsed object has no `v` (or `v` is 1) and has `draft` or `rolls`, convert it, then write it back as v3 on the next save (so it never runs twice). The mapping:

| Old row | Old note | New row (diatonic from C4) | New note |
|---|---|---|---|
| 0 | C4 | 0 | C4 |
| 1 | D4 | 1 | D4 |
| 2 | E4 | 2 | E4 |
| 3 | G4 | 4 | G4 |
| 4 | A4 | 5 | A4 |
| 5 | C5 | 7 | C5 |
| 6 | E5 | 9 | E5 |
| 7 | G5 | 11 | G5 |
| 8, 9, 10 | drum, woodblock, shaker | dropped | the new box has no percussion |

- A column that held more than three pitched holes keeps **three**: the highest (the tune) and the two lowest; the rest are dropped.
- `draft` becomes `free` with `n: 32`, `comb: 'sun'`, `gear: 'walk'`, `follow: 0`, `voices: 2`, `rowOffset: 0`; its old `comb` id becomes `tone` (`bells` stays `bells`; `comb`, `marimba` and `organ` become `comb`). `position` is dropped. A draft with no pins is replaced by the default free draft.
- each old `rolls[i]` (at most the first 8) becomes `boxes[i]` with `id: 'box-' + (i + 1)` (the old id is dropped), `figurine: stamp` (the old stamps `sun, moon, bird, leaf, house, boat, star, flower` are exactly the eight free figurines), `n: 32`, the same mapped pins, `tone` as above, `comb 'sun'`, `gear 'walk'`, `follow 0`, `voices 2`. A roll whose stamp is unknown is dropped.
- `nextBox` = number of boxes + 1.
- `story` is fresh (`began: false`), so the title shows **Begin** and **Free play**; the migrated creations are on *my shelf* and on the bench. Nothing the child made is lost except the drum, woodblock and shaker holes, which the new machine cannot play, any pitched hole beyond the third in a column, and the old crank position; this is stated in the commit message that adds the migration.

**New game**: sets `story` and `work` to fresh, keeps `free`, `lastDraft`, `boxes`, `nextBox` and `settings` (her own boxes stay, as `sys.newGameAsk` says). **Continue resolution** (`resolveContinue(save)`): `work` present and unsolved gives scene `puzzle` (label *Puzzle 2.2*); else `story.scene` and `chapter` (label *Chapter 2: Snow at the Window*); `story.done` gives `ending`; no story progress gives **Begin**.

## 9. Module plan and test plan

### 9.1 Modules (`src/games/music-box/`)

```
game.js        mount(root, api): builds the app, keeps the dev shortcut (?musicbox=scene, dev server only)
meta.js        the hub tile (6.9)
app.js         scene router, frost wipe, back stack, the sitting counter for the soft pause
store.js       in-memory state, undo stacks, debounced autosave, the current puzzle state
save.js        SAVE_KEY, parseSave, migrate, loadSession, saveSession, resolveContinue (pure except storage)
rules.js       SEMIS, NAMES, SNUG, GEARS, test(), solved() (appendix A, first file)
puzzles.js     PUZZLES, META, LAMPS, TAGS (appendix A, second file) + lampState(puzzle, state)
hints.js       suggest(puzzle, state, limit) with the node-limited search (3.5)
tunes.js       the five free tunes and the Au Clair tiles
lines.js       every line of 2.6 by id: { who, text }, plus respell
story.js       the chapter scripts: ordered scenes (card, beat, puzzle, gift, rest) and next(save)
sweep.js       the kept maths (pointerAngle, angleDelta, moveByAngle, stepsCrossed, positionAfter, columnTime, armWindow, stepSeconds, LOOKAHEAD_SEC)
crank.js       kept (followPosition, dragSpin)
layout.js      pure geometry: benchLayout(w, h, insets) for puzzle, bench, cabinet, beat; W; hit tests (cellFromLocal kept)
board.js       the plate: virtualized DOM cells, pin gestures (tap, drag, dish, tap-tap), ghost pins, threads, pan bead
comb.js        comb and follower drawing, pluck animation, comb toggle
machine.js     gear train, mini cylinder canvas, globe turntable and globe snow
sound.js       the kept helpers plus the new timbres and cues (section 7)
ambient.js     per-place beds
voice.js       createVoice wrapper: say(id), prepare(chapter), repeat(), off switch, respell
art/           defs.js, porcelain.js (glaze, crackle, glass), scenes.js (title, panels, 5 places), characters.js, figurines.js, icons.js, snow.js
scenes/        title.js, opening.js, card.js, beat.js, puzzle.js, tiles.js, gift.js, cabinet.js, bench.js, ending.js, overlays.js
game.css       all styles
```
Delete: `view.js`, `art.js`, `play.js`, `logic.js` (split into `sweep.js` and `rules.js`), `src/kit/wood.js`, `test/kit-wood.test.js` (if unused), `test/music-box.test.js` (replaced). Edit outside the game folder: `src/voice/speakers.js` (narrator entry), `src/style.css` (fonts), `public/sw.js` (REQUIRED fonts), `public/fonts/*`, `public/manifest.webmanifest`, `public/favicon.svg`, `index.html`, `scripts/make-icons.mjs`, `README.md`. Do not touch `src/sound.js`, `src/audio.js`, `src/gesture.js`, `src/guards.js`, `src/pwa.js`, `public/voice/**`, `vercel.json`. Budget: JS under 150 kB minified; first paint is the title (inline SVG, no image request).

### 9.2 `window.__sparkleTest`

Installed by `mount()`, removed by `destroy()`. It reads state and returns screen positions; its only effects are view-only (scrolling the plate) and test-only (speed, showing a line). It never solves anything.

| Member | Returns / does |
|---|---|
| `state()` | `{ scene, chapter, beat, puzzle, n, pins, comb, gear, follow, heard, played, order, lamps: [{ tag, ok, have, need }], ready, solved: [ids], hasStory, hasSave, view, W, playing, voice, sound, boxes: n }` |
| `solution()` | the stored solution of the current puzzle: `{ pins, comb, gear, follow, order }` |
| `steps()` | the ordered list of actions that takes the **current** state to the stored solution, each with **client coordinates** of its target centre: `{ type: 'pin', col, row, x, y }`, `{ type: 'comb', x, y }`, `{ type: 'gear', gear, x, y }`, `{ type: 'follow', notch, x, y }`, `{ type: 'tile', id, slot, from: { x, y }, to: { x, y } }`, `{ type: 'play', x, y }`. A `pin` step may first scroll the plate (`view`) so its cell is visible |
| `cellXY(col, row)` | the cell centre in client coordinates, or `null` if not visible |
| `rect(testId)` | the bounding rectangle of the element with `data-test="testId"` |
| `setSpeed(k)` | multiplies sweep speed by `k` for this page (not saved); the play script uses 6 |
| `showLine(idOrText)` | shows a line on the ribbon (for the text-fit check) |
| `lines()` | all line ids and texts |

`data-test` ids (every control carries one; they are the contract with `scripts/play.mjs`): `begin, continue, new-game, new-game-confirm` (Start again), `new-game-keep, free-play, grownups, back, home, hear, next, skip, play, stop, undo, help, hum, comb, gear-18, gear-12, gear-8, dish, crank, follower, pan, lamp-<tag>, cell-<col>-<row>, tile-<id>, slot-<n>, give, fig-<id>, rest-stay, rest-next, rest-free, rest-again, box-<id>, drawer, close, voice-toggle, sound-toggle`.

### 9.3 `scripts/play.mjs` (the gate contract)

Exports `async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` and returns `{ solved, continued, reset }`; the gate needs `solved >= 2`, `continued` true, `reset` true. It runs in four cells at once (Chromium and WebKit, landscape and portrait) under a six-minute limit, with **mouse-driven pointer events** (Pointer Events fire for mouse), so:

1. `await page.evaluate(() => __sparkleTest.setSpeed(6))`.
2. Title: `shot('title')`; tap `begin`; while `state().scene` is `opening`, tap `skip`; while the scene is `card` or `beat`, tap `next` (space button taps by **450 ms**: `press.js` locks a button for 350 ms and swallows ghost clicks; spaces cell taps by 120 ms). Use `rect(testId)` for coordinates.
3. Puzzle 1.1: for each of `steps()` (pins): `tap(x, y)`; then tap `play`; wait (`page.waitForFunction`, 20 s) for `solved` to contain the id; `shot('solved-1.1')`; tap `next` until the scene is `puzzle` again. `solved = 1`.
4. Puzzle 1.2: the same, but place the first pin by **dragging** from the dish (`drag(dish -> cell)`) to prove drag; `solved = 2`.
5. Puzzle 1.3: place the first two pins only; `shot('mid')`; `reload()`; assert the `continue` button exists and its text contains `Puzzle 1.3`; tap it; assert `state().pins` equals the two pins and the plate restored (`continued = true`); finish the puzzle and play; `solved = 3`.
6. Text-fit: for the 5 longest line ids, `showLine(id)` and assert the ribbon's `scrollHeight <= clientHeight` and that no button label is clipped (`scrollWidth <= clientWidth` for every `button`).
7. Back to the title with `back`; tap `new-game`, then `new-game-confirm`; assert `begin` exists and `continue` does not and `state().hasStory` is false (`reset = true`).

Taps use the 12 CSS-px safe area: never tap within 8 px of an edge. The script reads no timers from the game; it never waits for speech.

### 9.4 Tests (`npm test`, node:test)

| File | What it proves |
|---|---|
| `rules.test.js` | every rule's pass and fail cases; the full 8 x 8 snug table on both combs equals the table in appendix A; semitones and frequencies; gear ratios |
| `puzzles.test.js` | for all 18: the stored solution solves; no puzzle starts solved; preset pins agree with the stored solution (except 5.2, `mend`); locked pins are in the solution; lamps: at most 5, every rule tag is in a lamp, every lamp tag exists; hints: 3 per puzzle, each at most 12 words; N at most 9 except 5.1 (16) and 5.3 (12); solution counts equal section 4.2 for every puzzle with at most 5 million states (the five 43-million-state ones run under `SLOW=1`); 4.2's scale and 4.3's example are solutions |
| `hints.test.js` | from an empty state and from three deliberately bad states, `suggest()` returns a step consistent with a solution, never throws, finishes in under 200 ms (500 ms on CI) |
| `lines.test.js` | every id of section 2.6 exists in `lines.js`; at most 12 words (13 for the listed exemptions); only Latin-1 characters in the subset (`è` allowed); no `wrong`, `incorrect`, `try again`; no line mentions a score |
| `save.test.js` | round trip; the legacy migration with the exact mapping table (old row 3 becomes 4, row 7 becomes 11, percussion dropped); the gate's two junk payloads; wrong types, huge numbers, `__proto__`, arrays where objects belong; a `solved` entry with a wrong solution is dropped; `New game` keeps boxes; storage that throws on get and on set; idempotence (migrate, save, parse again gives the same); the source guard (`grep` finds exactly one `sparkle-` literal in `src/games/music-box`) |
| `story.test.js` | each chapter script runs card, beats, puzzles, gift, rest in order; every referenced line id exists; `next(save)` never skips a puzzle; the rest scene always has three equal buttons; the pause is offered once per sitting; the ending has no Next chapter; Continue labels |
| `layout.test.js` | for the eight viewports in `IPAD_VIEWS` plus 390 x 844: `W` as in section 3.1 and 6.4; cell at least 64; rectangles (ribbon, lamps, plate, controls, left column) lie inside the safe area and do not overlap; every control at least 64 px, Play and the main actions 84; the longest line fits the ribbon at the font metrics measured by the Playwright text check (step 6 above) |
| `sweep.test.js`, `crank.test.js` | the kept maths (crossing columns forward and backward, angle wrap, `armWindow` lookahead, crank weight) adapted from the old tests |
| `sound.test.js` | timbre tables (partials), `strikeAt` schedules every partial on the same time, the moon comb's frequencies, cue recipes exist |
| `tunes.test.js` | the five tunes note for note (letters in section 5.3), rows below 12 |
| `villagers.test.js`, `ending-layout.test.js`, `wall.test.js`, `cabinet-trim.test.js` | the finale's crowd has faces; the finale's group picture at twelve window shapes; the wall beside a narrow plate; the cabinet's trim (section 10) |
| kept | `press.test.js`, `kit-motion.test.js`, `kit-touch.test.js`, voice tests (unchanged) |

Browser checks (not in `npm test`): `node ../sparkle-studio/qa/gate.mjs music-box` (the gate) and the text-fit step inside `play.mjs`.

### 9.5 Build order (each line is a commit, in this order; commit as each lands)

1. `rules.js`, `puzzles.js` and their tests from appendix A (copy, then test). 2. `lines.js` and its test. 3. `save.js` v3 with migration and tests. 4. `layout.js` and test. 5. Fonts, `style.css`, `sw.js`, `speakers.js`. 6. `art/defs.js`, porcelain helpers, glass panel CSS. 7. Title scene (art, buttons, Begin/Continue/New game, grown-ups note). 8. Opening panels. 9. Chapter card. 10. Puzzle bench with the plate, pins, comb and Play (chapter 1). 11. Crank, sweep and sound cues. 12. Lamps and the solved moment. 13. Hint ladder and Wren. 14. Chapter 1 end to end with the resting scene and the cabinet. 15. Gears (2.1, 2.2). 16. Comb toggle and Hugh's scarf (2.3, 2.4). 17. Gift scene and figurines. 18. Pattern, form, mirror, question and answer (chapter 3). 19. Follower comb and threads (chapter 4). 20. Tiles (5.1), mend (5.2), thank-you and the ending (5.3). 21. Free play bench and tunes. 22. Mini cylinder and globe polish. 23. Ambient beds and voice preparation. 24. `__sparkleTest` and `play.mjs`. 25. Icons, manifest, README, meta tile. 26. Four look-and-improve rounds (commit each). 27. Delete the old files and tests. 28. Gate pass.

## Appendix A. Reference implementation: rules, puzzle data, lamps and hints text

Copy these two files into `src/games/music-box/` as `rules.js` plus `puzzles.js` (the first file splits at the line `export const solved`; everything above is `rules.js`, everything below is `puzzles.js`; `puzzles.js` imports `test` and `solved` back) and `meta-data.mjs` as the `TAGS`, `META` and `LAMPS` exports of `puzzles.js`. They run under plain Node with no imports, which is how the verifier and the tests use them.

### A.1 `puzzles.mjs` (rules, constants, the 18 puzzles with stored solutions)

```js
// Music Box puzzles: rules, data, stored solutions. Self-contained: no imports.
// Rows 0..7 are C4 D4 E4 F4 G4 A4 B4 C5 on the sun comb. The moon comb lowers rows 2, 5 and 6 by a semitone.
export const SEMIS = { sun: [0, 2, 4, 5, 7, 9, 11, 12], moon: [0, 2, 3, 5, 7, 8, 10, 12] };
export const NAMES = { sun: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], moon: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb', 'C'] };
/** Intervals (in semitones, octaves folded) that sit snug together: unison/octave, thirds, fifth, sixths. */
export const SNUG = new Set([0, 3, 4, 7, 8, 9]);
export const snug = (comb, a, b) => SNUG.has(Math.abs(SEMIS[comb][a] - SEMIS[comb][b]) % 12);
export const GEARS = { slow: { teeth: 18, ms: 750 }, walk: { teeth: 12, ms: 500 }, quick: { teeth: 8, ms: 333 } };

const pinsOf = (s) => s.pins.map((row, col) => ({ col, row })).filter((p) => p.row !== null && p.row !== undefined);
const rowsOf = (s) => pinsOf(s).map((p) => p.row);
const slice = (s, [a, b]) => s.pins.slice(a, b);
const lastPin = (s, [a, b]) => { const r = slice(s, [a, b]).filter((x) => x !== null); return r.length ? r[r.length - 1] : null; };
const lastStep = (s, [a, b]) => { const r = slice(s, [a, b]).filter((x) => x !== null); return r.length > 1 ? r[r.length - 1] - r[r.length - 2] : 0; };
const steps = (rows) => rows.slice(1).map((r, i) => r - rows[i]);
const mod = (n, m) => ((n % m) + m) % m;

/**
 * State shape: { pins, comb, gear, follow, played: { sun, moon }, order }.
 * `played` is sticky per puzzle (a full pass was played on that comb at least once); the separate flag
 * `heard` (a full pass since the last change) is a game flag, not a rule input: a puzzle is solved when
 * every rule holds AND heard is true.
 */
/** One rule. Returns { ok, have, need } where have/need make the lamp's progress dots. */
export function test(rule, s) {
  const N = s.pins.length;
  switch (rule.k) {
    case 'fill': {
      let have = 0;
      for (let i = 0; i < N; i += 1) if ((s.pins[i] ?? null) === (rule.target[i] ?? null)) have += 1;
      return { ok: have === N, have, need: N };
    }
    case 'gear': return { ok: s.gear === rule.is, have: s.gear === rule.is ? 1 : 0, need: 1 };
    case 'comb': return { ok: s.comb === rule.is, have: s.comb === rule.is ? 1 : 0, need: 1 };
    case 'heardBoth': { const h = (s.played?.sun ? 1 : 0) + (s.played?.moon ? 1 : 0); return { ok: h === 2, have: h, need: 2 }; }
    case 'notes': { const n = pinsOf(s).filter((p) => p.col >= (rule.from ?? 0) && p.col < (rule.to ?? N)).length; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'leaps': { const n = steps(rowsOf(s)).filter((d) => Math.abs(d) >= (rule.size ?? 3)).length; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'smooth': { const bad = steps(rowsOf(s)).filter((d) => Math.abs(d) > rule.max).length; return { ok: bad === 0, have: bad === 0 ? 1 : 0, need: 1 }; }
    case 'endsHome': { const l = lastPin(s, [0, N]); return { ok: l === 0, have: l === 0 ? 1 : 0, need: 1 }; }
    case 'noRepeat': { let bad = 0; for (let i = 1; i < N; i += 1) if (s.pins[i] !== null && s.pins[i] === s.pins[i - 1]) bad += 1; return { ok: bad === 0, have: bad === 0 ? 1 : 0, need: 1 }; }
    case 'keeps': { let n = 0; rule.preset.forEach((v, i) => { if (v !== null && s.pins[i] === v) n += 1; }); return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'filled': { const n = pinsOf(s).length; return { ok: n === N, have: n, need: N }; }
    case 'distinct': { const n = new Set(rowsOf(s)).size; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'repeat': { const [a0, a1] = rule.a; const [b0] = rule.b; let have = 0; for (let i = 0; i < a1 - a0; i += 1) if ((s.pins[a0 + i] ?? null) === (s.pins[b0 + i] ?? null)) have += 1; return { ok: have === a1 - a0, have, need: a1 - a0 }; }
    case 'differs': { const [a0, a1] = rule.a; const [b0] = rule.b; const len = a1 - a0; let same = true; for (let i = 0; i < len; i += 1) if ((s.pins[a0 + i] ?? null) !== (s.pins[b0 + i] ?? null)) same = false; const filled = s.pins.slice(b0, b0 + len).every((x) => x !== null); return { ok: !same && filled, have: !same && filled ? 1 : 0, need: 1 }; }
    case 'invert': {
      const [a0, a1] = rule.a; const [b0] = rule.b; const len = a1 - a0;
      const A = s.pins.slice(a0, a1); const B = s.pins.slice(b0, b0 + len);
      if (A.includes(null) || B.includes(null)) return { ok: false, have: B.filter((x) => x !== null).length, need: len };
      let have = 1; for (let i = 1; i < len; i += 1) if (B[i] - B[i - 1] === -(A[i] - A[i - 1])) have += 1;
      return { ok: have === len, have, need: len };
    }
    case 'question': { const l = lastPin(s, rule.r); const st = lastStep(s, rule.r); const n = slice(s, rule.r).filter((x) => x !== null).length; const ok = n >= (rule.min ?? 3) && l !== null && l !== 0 && st > 0; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'answer': { const l = lastPin(s, rule.r); const st = lastStep(s, rule.r); const n = slice(s, rule.r).filter((x) => x !== null).length; const ok = n >= (rule.min ?? 3) && l === 0 && st < 0; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'sameStart': { const ok = s.pins[rule.a] !== null && s.pins[rule.a] === s.pins[rule.b]; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'phraseNotes': { let have = 0; for (const r of rule.ranges) if (slice(s, r).filter((x) => x !== null).length >= rule.min) have += 1; return { ok: have === rule.ranges.length, have, need: rule.ranges.length }; }
    case 'notEndHome': { const l = lastPin(s, rule.r); return { ok: l !== null && l !== 0, have: l !== null && l !== 0 ? 1 : 0, need: 1 }; }
    case 'round': {
      // Voices enter d columns apart on a cylinder that goes round, so column c is heard with c-d, c-2d ...
      const d = rule.d ?? s.follow; const voices = rule.voices ?? 2;
      if (!d || (rule.d == null && !s.follow)) return { ok: false, have: 0, need: N };
      let good = 0; let all = 0;
      for (let t = 0; t < N; t += 1) {
        let fine = true;
        for (let v = 0; v < voices; v += 1) for (let w = v + 1; w < voices; w += 1) {
          const a = s.pins[mod(t - v * d, N)]; const b = s.pins[mod(t - w * d, N)];
          if (a !== null && b !== null && !snug(s.comb, a, b)) fine = false;
        }
        all += 1; if (fine) good += 1;
      }
      return { ok: good === all, have: good, need: all };
    }
    case 'followIs': return { ok: s.follow === rule.d, have: s.follow === rule.d ? 1 : 0, need: 1 };
    case 'order': { const ok = JSON.stringify(s.order) === JSON.stringify(rule.target); const have = s.order.filter((x, i) => x === rule.target[i]).length; return { ok, have, need: rule.target.length }; }
    default: throw new Error(`unknown rule ${rule.k}`);
  }
}
export const solved = (p, s) => p.rules.every((r) => test(r, s).ok);

const _ = null;

/**
 * Fields: id, ch, n (columns), friend, idea, d (difficulty 1-10), comb/gear/follow: 'fixed' value or 'choose',
 * preset: locked pins (inked, cannot move), dimples: show target as dimples, hum: target is heard not shown,
 * rules, solution: { pins, comb, gear, follow, order }, free: which columns she fills (for the verifier).
 */
export const PUZZLES = [
  { id: '1.1', ch: 1, n: 4, friend: null, idea: 'A pin makes its tooth sing when it passes the comb.', d: 1, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _], dimples: [_, 4, _, _],
    rules: [{ k: 'fill', target: [_, 4, _, _], tag: 'dimples' }],
    solution: { pins: [_, 4, _, _] } },
  { id: '1.2', ch: 1, n: 4, friend: null, idea: 'Higher on the plate is a higher note; left is first, right is later.', d: 1, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _], dimples: [0, 1, 2, 3],
    rules: [{ k: 'fill', target: [0, 1, 2, 3], tag: 'dimples' }],
    solution: { pins: [0, 1, 2, 3] } },
  { id: '1.3', ch: 1, n: 8, friend: null, idea: 'An empty beat is a rest: the comb is quiet.', d: 2, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _, _, _, _, _], dimples: [0, 2, 4, _, 4, 2, 0, _],
    rules: [{ k: 'fill', target: [0, 2, 4, _, 4, 2, 0, _], tag: 'dimples' }],
    solution: { pins: [0, 2, 4, _, 4, 2, 0, _] } },
  { id: '1.4', ch: 1, n: 8, friend: null, idea: 'Listen first, then pin: the ear can read a tune.', d: 3, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _, _, _, _, _], hum: true,
    rules: [{ k: 'fill', target: [2, 1, 0, _, 2, 1, 0, _], tag: 'hum' }],
    solution: { pins: [2, 1, 0, _, 2, 1, 0, _] } },

  { id: '2.1', ch: 2, n: 8, friend: 'mia', idea: 'A small gear turning a big one is slow; a big gear turning a small one is quick.', d: 3, comb: 'sun', gear: 'choose', follow: 0,
    preset: [2, 1, 0, 1, 2, 2, 2, _], locked: true,
    rules: [{ k: 'gear', is: 'quick', tag: 'quick' }],
    solution: { pins: [2, 1, 0, 1, 2, 2, 2, _], gear: 'quick' } },
  { id: '2.2', ch: 2, n: 8, friend: 'mia', idea: 'Steps and leaps: a bouncy tune jumps.', d: 4, comb: 'sun', gear: 'choose', follow: 0,
    preset: [_, _, _, _, _, _, _, _],
    rules: [{ k: 'gear', is: 'quick', tag: 'quick' }, { k: 'notes', min: 6, tag: 'notes6' }, { k: 'leaps', min: 2, size: 3, tag: 'jumps2' }, { k: 'distinct', min: 4, tag: 'distinct4' }, { k: 'noRepeat', tag: 'noRepeat' }],
    solution: { pins: [0, 4, 2, 5, 3, 7, 4, 0], gear: 'quick' } },
  { id: '2.3', ch: 2, n: 8, friend: 'hugh', idea: 'The moon comb lowers three teeth, and the same pins sound softer, like dusk.', d: 4, comb: 'choose', gear: 'choose', follow: 0,
    preset: [0, 1, 2, 0, 0, 1, 2, 0], locked: true,
    rules: [{ k: 'heardBoth', tag: 'bothCombs' }, { k: 'comb', is: 'moon', tag: 'moon' }, { k: 'gear', is: 'slow', tag: 'slow' }],
    solution: { pins: [0, 1, 2, 0, 0, 1, 2, 0], comb: 'moon', gear: 'slow', played: { sun: true, moon: true } } },
  { id: '2.4', ch: 2, n: 8, friend: 'hugh', idea: 'A feeling is made of several things at once: speed, comb, steps, and where it settles.', d: 5, comb: 'choose', gear: 'choose', follow: 0, hidden: true,
    preset: [_, _, _, _, _, _, _, _],
    rules: [{ k: 'comb', is: 'moon', tag: 'moon' }, { k: 'gear', is: 'slow', tag: 'slow' }, { k: 'smooth', max: 2, tag: 'smooth' }, { k: 'notes', min: 5, tag: 'notes5' }, { k: 'distinct', min: 3, tag: 'distinct3' }, { k: 'noRepeat', tag: 'noRepeat' }, { k: 'endsHome', tag: 'home' }],
    solution: { pins: [4, 3, 2, 3, 2, 1, _, 0], comb: 'moon', gear: 'slow' } },

  { id: '3.1', ch: 3, n: 8, friend: 'olivia', idea: 'A pattern is a rule you can continue: up two, down one.', d: 4, comb: 'sun', gear: 'walk', follow: 0,
    preset: [0, 2, 1, 3, _, _, _, _], locked: [0, 1, 2, 3],
    rules: [{ k: 'fill', target: [0, 2, 1, 3, 2, 4, 3, 5], tag: 'pattern' }],
    solution: { pins: [0, 2, 1, 3, 2, 4, 3, 5] } },
  { id: '3.2', ch: 3, n: 9, friend: 'olivia', idea: 'A tune can say the same thing twice, then say something new: A A B.', d: 5, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _, _, _, _, _, _],
    ties: [[0, 3]  , [1, 4], [2, 5]],
    rules: [{ k: 'filled', tag: 'filled' }, { k: 'repeat', a: [0, 3], b: [3, 6], tag: 'again' }, { k: 'differs', a: [0, 3], b: [6, 9], tag: 'newB' }, { k: 'distinct', min: 3, tag: 'distinct3' }, { k: 'noRepeat', tag: 'noRepeat' }, { k: 'endsHome', tag: 'home' }],
    solution: { pins: [0, 2, 4, 0, 2, 4, 5, 4, 0] } },
  { id: '3.3', ch: 3, n: 8, friend: 'luke', idea: 'Turn a phrase upside down: every step goes the opposite way (inversion).', d: 6, comb: 'sun', gear: 'walk', follow: 0,
    preset: [2, 4, 3, 5, _, _, _, _], locked: [0, 1, 2, 3],
    rules: [{ k: 'invert', a: [0, 4], b: [4, 8], tag: 'mirror' }],
    solution: { pins: [2, 4, 3, 5, 5, 3, 4, 2] } },
  { id: '3.4', ch: 3, n: 8, friend: 'luke', idea: 'A question leaves the tune open; the answer comes home.', d: 6, comb: 'sun', gear: 'walk', follow: 0,
    preset: [_, _, _, _, _, _, _, _],
    rules: [{ k: 'question', r: [0, 4], min: 3, tag: 'asks' }, { k: 'answer', r: [4, 8], min: 3, tag: 'answers' }, { k: 'sameStart', a: 0, b: 4, tag: 'sameStart' }],
    solution: { pins: [2, 4, 3, 5, 2, 3, 1, 0] } },

  { id: '4.1', ch: 4, n: 8, friend: 'bella', idea: 'A round: the same tune follows itself a few beats later, and some delays sit snug.', d: 6, comb: 'sun', gear: 'walk', follow: 'choose',
    preset: [2, 1, 0, _, 2, 1, 0, _], locked: true,
    rules: [{ k: 'round', voices: 2, tag: 'snug' }],
    solution: { pins: [2, 1, 0, _, 2, 1, 0, _], follow: 4 } },
  { id: '4.2', ch: 4, n: 8, friend: 'tristan', idea: 'Write a tune that can sing with itself: pairs four beats apart must sit snug.', d: 7, comb: 'sun', gear: 'walk', follow: 4,
    preset: [_, _, _, _, _, _, _, _],
    rules: [{ k: 'filled', tag: 'filled' }, { k: 'round', voices: 2, d: 4, tag: 'snug' }, { k: 'distinct', min: 3, tag: 'distinct3' }, { k: 'noRepeat', tag: 'noRepeat' }, { k: 'smooth', max: 3, tag: 'smooth3' }],
    solution: { pins: [0, 1, 2, 3, 4, 5, 6, 7] } },
  { id: '4.3', ch: 4, n: 9, friend: 'bella', idea: 'Three voices: every column holds a chord of three tunes, and all three pairs must sit snug.', d: 8, comb: 'sun', gear: 'walk', follow: 3, voices: 3,
    preset: [0, _, _, _, _, _, _, _, _], locked: [0],
    rules: [{ k: 'filled', tag: 'filled' }, { k: 'round', voices: 3, d: 3, tag: 'snug3' }, { k: 'distinct', min: 4, tag: 'distinct4' }, { k: 'noRepeat', tag: 'noRepeat' }, { k: 'smooth', max: 2, tag: 'smooth2' }],
    solution: { pins: [0, 1, 2, 4, 3, 2, 4, 5, 6] } },

  { id: '5.1', ch: 5, n: 16, friend: 'orlo', idea: 'A tune is built of phrases; the ear knows which one comes first and which is home.', d: 7, comb: 'sun', gear: 'walk', follow: 0,
    tiles: { a: [0, 0, 0, 1], b: [2, _, 1, _], c: [0, 2, 1, 1], d: [0, _, _, _] },
    rules: [{ k: 'order', target: ['a', 'b', 'c', 'd'], tag: 'hum' }],
    solution: { order: ['a', 'b', 'c', 'd'] } },
  { id: '5.2', ch: 5, n: 9, friend: 'bella', idea: 'Whether two notes sit snug depends on the real notes: D and A are snug on the sun comb but rub on the moon comb.', d: 9, comb: 'choose', gear: 'walk', follow: 3, voices: 3,
    preset: [1, 2, 3, 1, 2, 3, 5, 7, 5], mend: true, startComb: 'sun',
    rules: [{ k: 'filled', tag: 'filled' }, { k: 'comb', is: 'moon', tag: 'moon' }, { k: 'round', voices: 3, d: 3, tag: 'snug3' }, { k: 'keeps', min: 6, preset: [1, 2, 3, 1, 2, 3, 5, 7, 5], tag: 'keeps6' }, { k: 'noRepeat', tag: 'noRepeat' }, { k: 'distinct', min: 4, tag: 'distinct4' }, { k: 'smooth', max: 2, tag: 'smooth2' }],
    solution: { pins: [1, 2, 3, 1, 2, 3, 1, 0, 1], comb: 'moon' } },
  { id: '5.3', ch: 5, n: 12, friend: 'orlo', idea: 'A thank-you in form: A, A, B, A, where B is A turned upside down, and the last A brings you home.', d: 10, comb: 'sun', gear: 'choose', follow: 0,
    preset: [_, _, _, _, _, _, _, _, _, _, _, _],
    ties: [[0, 3], [1, 4], [2, 5], [0, 9], [1, 10], [2, 11]],
    rules: [{ k: 'filled', tag: 'filled' }, { k: 'repeat', a: [0, 3], b: [3, 6], tag: 'again' }, { k: 'repeat', a: [0, 3], b: [9, 12], tag: 'return' }, { k: 'invert', a: [0, 3], b: [6, 9], tag: 'mirror' }, { k: 'endsHome', tag: 'home' }, { k: 'notEndHome', r: [6, 9], tag: 'bridgeAway' }, { k: 'distinct', min: 4, tag: 'distinct4' }],
    solution: { pins: [2, 4, 0, 2, 4, 0, 5, 3, 7, 2, 4, 0], gear: 'walk' } },
];
```

### A.2 `meta-data.mjs` (lamp tags and glyph names, titles, controls, hint lines, lamp groups)

```js
// Presentation data for each puzzle (titles, ui, hint lines). Merged into PUZZLES by the doc generator.
export const TAGS = {
  dimples: ['dimple', 'Dimples'], hum: ['ear', 'Hum'], quick: ['hare', 'Quick'], slow: ['turtle', 'Slow'], moon: ['moon', 'Moon comb'],
  bothCombs: ['combs', 'Both combs'], notes6: ['dots', 'Six notes'], notes5: ['dots', 'Five notes'], jumps2: ['leap', 'Two jumps'],
  distinct3: ['palette', '3 different'], distinct4: ['palette', '4 different'], noRepeat: ['nodup', 'No repeats'],
  smooth: ['steps', 'Smooth'], smooth2: ['steps', 'Small steps'], smooth3: ['steps', 'Gentle'], home: ['house', 'Ends home'],
  pattern: ['wave', 'Pattern'], filled: ['row', 'Every beat'], again: ['again', 'A again'], newB: ['spark', 'B is new'],
  mirror: ['mirror', 'Mirror'], asks: ['qmark', 'Asks'], answers: ['tick', 'Answers'], sameStart: ['flag', 'Same start'],
  tune: ['palette', 'A real tune'], form: ['wave', 'A A B A'],
  snug: ['knot', 'Snug'], snug3: ['knot3', 'All snug'], keeps6: ['pin', 'Keep most'], return: ['return', 'A returns'], bridgeAway: ['door', 'B leaves home'],
};
export const META = {
  '1.1': { title: 'First Pin', ui: [], hints: ['Look at the glowing dimple.', 'Tap the ghost pin to seat it.', 'Watch. Wren seats the pin.'] },
  '1.2': { title: 'Up the Stairs', ui: [], hints: ['Start at the lowest dimple, on the left.', 'Tap the ghost pin to seat it.', 'Watch. Wren seats the pins.'] },
  '1.3': { title: 'A Breath', ui: [], hints: ['Some columns stay empty. Look for the gaps.', 'Tap the ghost pin to seat it.', 'Watch. Wren seats the pins.'] },
  '1.4': { title: 'Hot Cross Buns', ui: ['hum'], hints: ['Press Hum, and listen for the first note.', 'Tap the ghost pin to seat it.', 'Watch. Wren seats the pins.'] },
  '2.1': { title: "Mia's Gear", ui: ['gears'], hints: ['Try each gear, and listen.', 'Count the teeth on each gear.', 'Watch. Wren picks the gear.'] },
  '2.2': { title: 'Bounce', ui: ['gears'], hints: ['Look at the lamps. Which are still dark?', 'Tap the ghost pin to seat it.', 'Watch. Wren builds a bouncy tune.'] },
  '2.3': { title: 'Two Combs', ui: ['combs', 'gears'], hints: ['Listen on the sun comb, then the moon comb.', 'Which comb sounds like dusk?', 'Watch. Wren chooses the moon comb and the slow gear.'] },
  '2.4': { title: "Hugh's Scarf", ui: ['combs', 'gears'], stripes: [['moon'], ['slow'], ['smooth'], ['notes5', 'distinct3', 'noRepeat'], ['home']], hints: ['Hugh said: slow, soft, and settling.', 'Wren shows what a dark stripe wants.', 'Watch. Wren makes a gentle tune.'] },
  '3.1': { title: 'Steps of the Dance', ui: [], hints: ['Say it aloud: up two, down one.', 'Tap the ghost pin to seat it.', 'Watch. Wren continues the steps.'] },
  '3.2': { title: 'Say It Twice', ui: [], hints: ['A comes first, and again. Then B is new.', 'Tap the ghost pin to seat it.', 'Watch. Wren makes an A A B tune.'] },
  '3.3': { title: 'Mirror', ui: ['mirror'], hints: ['Up becomes down. Down becomes up.', 'Tap the ghost pin to seat it.', 'Watch. Wren makes the mirror.'] },
  '3.4': { title: 'Question and Answer', ui: [], hints: ['The question ends high. The answer ends on home.', 'Tap the ghost pin to seat it.', 'Watch. Wren asks, and answers.'] },
  '4.1': { title: 'Chase', ui: ['follower'], hints: ['Watch the threads. Taut means snug.', 'Try notch four.', 'Watch. Wren slides the comb.'] },
  '4.2': { title: 'Two Parts', ui: ['follower-fixed'], hints: ['Watch the threads. Each pair is four beats apart.', 'Tap the ghost pin to seat it.', 'Watch. Wren makes a tune that sings together.'] },
  '4.3': { title: 'Three Together', ui: ['follower-fixed'], hints: ['A column and its two friends make a trio.', 'Tap the ghost pin to seat it.', 'Watch. Wren builds the three voices.'] },
  '5.1': { title: "Orlo's Hum", ui: ['tiles', 'hum'], hints: ['The last phrase ends on home, the lowest C.', 'Tap the ghost tile to place it.', 'Watch. Wren sets the four tiles.'] },
  '5.2': { title: 'Mend the Round', ui: ['combs', 'follower-fixed'], hints: ['Flip the comb. Which threads go slack?', 'The slack threads join D and A flat.', 'Watch. Wren mends the last phrase.'] },
  '5.3': { title: 'Thank You', ui: ['gears', 'mirror'], hints: ['The last A ends the tune, so A ends on home.', 'Tap the ghost pin to seat it.', 'Watch. Wren makes the thank-you.'] },
};

/** Lamps: each is [lamp tag, [rule tags that must all hold]]. At most 5 lamps per puzzle. Ungrouped rules are one lamp each. */
export const LAMPS = {
  '1.1': [['dimples', ['dimples']]], '1.2': [['dimples', ['dimples']]], '1.3': [['dimples', ['dimples']]], '1.4': [['hum', ['hum']]],
  '2.1': [['quick', ['quick']]],
  '2.2': [['quick', ['quick']], ['notes6', ['notes6']], ['jumps2', ['jumps2']], ['tune', ['distinct4', 'noRepeat']]],
  '2.3': [['bothCombs', ['bothCombs']], ['moon', ['moon']], ['slow', ['slow']]],
  '2.4': null,
  '3.1': [['pattern', ['pattern']]],
  '3.2': [['filled', ['filled']], ['again', ['again']], ['newB', ['newB']], ['tune', ['distinct3', 'noRepeat']], ['home', ['home']]],
  '3.3': [['mirror', ['mirror']]],
  '3.4': [['asks', ['asks']], ['answers', ['answers']], ['sameStart', ['sameStart']]],
  '4.1': [['snug', ['snug']]],
  '4.2': [['filled', ['filled']], ['snug', ['snug']], ['tune', ['distinct3', 'noRepeat', 'smooth3']]],
  '4.3': [['filled', ['filled']], ['snug3', ['snug3']], ['tune', ['distinct4', 'noRepeat', 'smooth2']]],
  '5.1': [['hum', ['hum']]],
  '5.2': [['filled', ['filled']], ['moon', ['moon']], ['snug3', ['snug3']], ['keeps6', ['keeps6']], ['tune', ['noRepeat', 'distinct4', 'smooth2']]],
  '5.3': [['filled', ['filled']], ['form', ['again', 'return']], ['mirror', ['mirror']], ['home', ['home', 'bridgeAway']], ['distinct4', ['distinct4']]],
};
```

## Appendix B. The verifier (exhaustive search; counts the solutions in section 4.2)

Run `node verify.mjs` (all, about two minutes) or `node verify.mjs 3.3` (one puzzle). It reports, for each puzzle: the stored solution passes, the start state is not solved, the preset agrees with the stored solution, and the number of solving states by exhaustive depth-first search (with the round rule pruning pairs early and `ties` merging columns that a rule forces equal). `4.3` and `5.2` are counted by the grouped search in `search.mjs` (191 and 1), which enumerates columns that sound together as groups; port either into `hints.js` and the tests.

```js
import { PUZZLES, test, solved, snug } from './puzzles.mjs';
const only = process.argv[2]; const CAP = 5;
const mod = (n, m) => ((n % m) + m) % m;
function base(p, choice = {}) {
  return { pins: p.preset.slice(), comb: p.comb === 'choose' ? choice.comb ?? 'sun' : p.comb, gear: p.gear === 'choose' ? choice.gear ?? 'walk' : p.gear,
    follow: p.follow === 'choose' ? choice.follow ?? 0 : p.follow, played: { sun: true, moon: true }, order: choice.order ?? [] };
}
function lockedSet(p) { if (p.locked === true) return new Set(p.preset.map((v, i) => i)); if (Array.isArray(p.locked)) return new Set(p.locked); return new Set(); }
function* options(p) {
  const forced = (k) => p.rules.find((r) => r.k === k)?.is;
  const combs = p.comb === 'choose' ? (forced('comb') ? [forced('comb')] : ['sun', 'moon']) : [p.comb];
  const gears = p.gear === 'choose' ? (forced('gear') ? [forced('gear')] : ['slow', 'walk', 'quick']) : [p.gear];
  const follows = p.follow === 'choose' ? Array.from({ length: p.n - 1 }, (_, i) => i + 1) : [p.follow];
  for (const comb of combs) for (const gear of gears) for (const follow of follows) yield { comb, gear, follow };
}
function groups(p) {
  const N = p.n; const lock = lockedSet(p); const parent = Array.from({ length: N }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const t of p.ties ?? []) {
    // tie [a, b] = phrase starting at a equals phrase starting at b? Here ties are column pairs.
    parent[find(t[1])] = find(t[0]);
  }
  const map = new Map();
  for (let i = 0; i < N; i += 1) { if (lock.has(i)) continue; const r = find(i); if (!map.has(r)) map.set(r, []); map.get(r).push(i); }
  return [...map.values()];
}
function partialRoundOK(p, s) {
  for (const r of p.rules) if (r.k === 'round') {
    const d = r.d ?? s.follow; const N = s.pins.length; const voices = r.voices ?? 2;
    if (!d) return false;
    for (let t = 0; t < N; t += 1) for (let v = 0; v < voices; v += 1) for (let w = v + 1; w < voices; w += 1) {
      const a = s.pins[mod(t - v * d, N)]; const b = s.pins[mod(t - w * d, N)];
      if (a === undefined || b === undefined) continue;
      if (a !== null && b !== null && !snug(s.comb, a, b)) return false;
    }
  }
  return true;
}
function solve(p) {
  if (p.tiles) {
    const ids = Object.keys(p.tiles); const out = [];
    const perm = (a, rest) => { if (!rest.length) { const s = { pins: [], order: a, played: {} }; if (solved(p, s)) out.push(a); return; } rest.forEach((x, i) => perm([...a, x], rest.filter((_, j) => j !== i))); };
    perm([], ids); return { count: out.length, samples: out, total: 24 };
  }
  const filled = p.rules.some((r) => r.k === 'filled');
  const dom = filled ? [0, 1, 2, 3, 4, 5, 6, 7] : [null, 0, 1, 2, 3, 4, 5, 6, 7];
  const gs = groups(p);
  // order groups so that round partners are decided early: sort by (col mod d)
  const dRound = p.rules.find((r) => r.k === 'round')?.d;
  if (dRound) gs.sort((a, b) => mod(a[0], dRound) - mod(b[0], dRound) || a[0] - b[0]);
  let count = 0; const samples = []; let total = 0;
  for (const opt of options(p)) {
    const s = base(p, opt);
    const lock = lockedSet(p);
    // free columns not locked: start as undefined for pruning, locked stay
    const work = { ...s, pins: s.pins.map((v, i) => (lock.has(i) ? v : undefined)) };
    // columns not in any group and not locked (should not exist)
    const rec = (gi) => {
      if (gi === gs.length) {
        const fin = { ...work, pins: work.pins.map((v) => (v === undefined ? null : v)) };
        total += 1;
        if (solved(p, fin)) { count += 1; if (samples.length < CAP) samples.push({ ...opt, pins: fin.pins.slice() }); }
        return;
      }
      for (const v of dom) {
        for (const c of gs[gi]) work.pins[c] = v;
        if (partialRoundOK(p, work)) rec(gi + 1);
      }
      for (const c of gs[gi]) work.pins[c] = undefined;
    };
    rec(0);
  }
  return { count, samples, total };
}
let bad = 0;
for (const p of PUZZLES) {
  if (only && p.id !== only) continue;
  const t0 = Date.now();
  const sol = { pins: p.solution.pins ?? [], comb: p.solution.comb ?? (p.comb === 'choose' ? 'sun' : p.comb), gear: p.solution.gear ?? (p.gear === 'choose' ? 'walk' : p.gear), follow: p.solution.follow ?? (p.follow === 'choose' ? 0 : p.follow), played: p.solution.played ?? { sun: true, moon: true }, order: p.solution.order ?? [] };
  const storedOK = solved(p, sol);
  const startS = { pins: p.preset ? p.preset.slice() : [], comb: p.comb === 'choose' ? 'sun' : p.comb, gear: p.gear === 'choose' ? 'walk' : p.gear, follow: p.follow === 'choose' ? 0 : p.follow, played: {}, order: [] };
  const startSolved = p.tiles ? false : solved(p, startS);
  // preset must be consistent with stored solution
  let presetOK = true; if (!p.mend) (p.preset ?? []).forEach((v, i) => { if (v !== null && v !== undefined && sol.pins[i] !== v) presetOK = false; });
  const res = ['4.3','5.2'].includes(p.id) ? { count: -1, samples: [], total: 0 } : solve(p);
  if (!storedOK || startSolved || !presetOK || res.count === 0) bad += 1;
  console.log(`${p.id} d${p.d} stored:${storedOK} startSolved:${startSolved} preset:${presetOK} solutions:${res.count} of ${res.total} (${Date.now() - t0} ms)`);
  if (res.samples?.length) console.log('   e.g.', JSON.stringify(res.samples.slice(0, 3)));
}
console.log(bad ? `PROBLEMS ${bad}` : 'ALL OK');
```

### B.1 `search.mjs` (grouped search for the round puzzles)

```js
import { PUZZLES, solved, snug } from './puzzles.mjs';
const mod=(n,m)=>((n%m)+m)%m;
const which = process.argv[2];
const p = PUZZLES.find(x=>x.id===which);
// enumerate triples/pairs by group for d=4 round puzzles with filled melodies
function enumerate(p, comb, limit=200000){
  const N=p.n, V=p.voices??2; const d=p.rules.find(r=>r.k==='round').d; const groups=N/ d; // number of columns in a group = V? for N=8,V=2 ; N=12,V=3
  const out=[];
  const pins=Array(N).fill(null);
  const lock=new Set(Array.isArray(p.locked)?p.locked:[]);
  const colOrder=[]; for(let c=0;c<d;c++) for(let k=0;k<V;k++) colOrder.push(c+k*d);
  const st={pins,comb,gear:p.gear==='choose'?'walk':p.gear,follow:d,played:{sun:true,moon:true},order:[]};
  const rec=(i)=>{
    if(out.length>=limit) return;
    if(i===colOrder.length){ if(solved(p,st)) out.push(pins.slice()); return; }
    const c=colOrder[i];
    const doms = lock.has(c)?[p.preset[c]]:(p.rules.some(r=>r.k==='filled')?[0,1,2,3,4,5,6,7]:[null,0,1,2,3,4,5,6,7]);
    for(const v of doms){
      pins[c]=v;
      // prune pairs within group
      const base=c%d; let ok=true;
      for(let k=0;k<V && ok;k++){const a=pins[base+k*d]; if(a===undefined||a===null) continue; for(let m=k+1;m<V;m++){const b=pins[base+m*d]; if(b!==null&&b!==undefined&&!snug(comb,a,b)){ok=false;break;}}}
      if(ok && p.mend){let ch=0;for(let q=0;q<N;q++){if(pins[q]!==undefined&&pins[q]!==p.preset[q])ch++;} if(ch>3) ok=false;}
      if(ok) rec(i+1);
    }
    pins[c]=undefined;
  };
  pins.fill(null);
  // use undefined for unassigned
  for(let i=0;i<N;i++) if(!lock.has(i)) pins[i]=undefined; else pins[i]=p.preset[i];
  rec(0); return out;
}
const sols=enumerate(p,process.argv[3]||'sun');
console.log(p.id,(process.argv[3]||'sun'),'solutions',sols.length);
const score=(m)=>{let t=0;for(let i=1;i<m.length;i++)t+=Math.abs(m[i]-m[i-1]);return t;};
sols.sort((a,b)=>score(a)-score(b)||new Set(b).size-new Set(a).size);
// nicest: low motion but many distinct
const ranked=sols.map(m=>({m,s:score(m),dist:new Set(m).size})).sort((a,b)=>b.dist-a.dist||a.s-b.s);
console.log(ranked.slice(0,6).map(r=>JSON.stringify(r.m)+' motion '+r.s+' distinct '+r.dist).join('\n'));
```

## 10. Build notes: where the build corrected this design

Written while building and playing it. Each item is a place where the spec could not be followed as written, or where playing it showed a better answer. The rule stayed; the data or the layout changed.

1. **Free tunes are six, not five.** Sections 9.1 and 9.4 say five; 5.3 lists six. There are six (`tunes.js`, `tunes.test.js`).
2. **The kept sweep maths are not 32-column and clamped.** `stepsCrossed`, `armWindow` and `clampPos` hard-coded `STEPS = 32`. The cylinder goes round, so a position is now an absolute count of columns and a column is `k mod n` (`sweep.js`). A round plays two laps, so the follower reads the tail of the roll at the start of lap two.
3. **The follower rail (4.1) had no room.** Landscape had 12 px between plate and controls, portrait 10. It lives in the lamp row, right of the Snug lamp: seven notches, 60 px apart (the lamp row is 64 px high), with a handle that slides on a rose-gold rod. Notches are evenly spaced, not aligned to plate columns, because the lamp takes the first two column positions.
4. **The lamp row is the width of the whole area, and a lamp is as wide as its word.** Five lamps of 150 px cannot sit beside the left column at 1024 px, and `4 different` does not fit 150 px. Lamps are `width: auto`; the longest set (5.3) is about 700 px.
5. **Hear, Back and Home share the top of the left column** (72 px each, 4 px apart), because the story screens need a Back that goes to the title and the play script taps it. Wren perches on the corner of the ribbon instead of beside Hear.
6. **The ribbon grows downward** in landscape (a minimum of 192 px) rather than holding a fixed 192 px: the longest line with a speaker's name needs seven lines. In portrait the name tag sits on the same row as the text so two lines are enough.
7. **The chapter card's text is Indigo on the pearl plaque.** Moon-white text on pearl porcelain cannot be read; the Indigo shadow in the spec became a white lift under the letters.
8. **Cabinet shelves.** In landscape *my shelf* is one row of eight (boxes of about 120 px), in portrait two rows of four. Two rows of four in landscape made boxes 70 px wide in a 920 px cabinet. The story shelf draws only boxes she has given.
9. **The moon on the title is not under the lettering.** The spec put the moon at the window's upper right and the title across the same pane; they collided. The moon sits right of the globe, lower in the glass, and the lettering stays on the upper pane.
10. **Continue holds its caption** (`Chapter 2: Snow at the Window`, `Puzzle 1.3`) inside the button, so the gate can read where she was from the button's own text; the thumbnail is a small round glass.
11. **`steps()` scrolls the plate only for the first pin it lists**; later steps report where their cell is now, or null. Calling it again after each action is how the play scripts follow a panning plate (5.3).
12. **Tile order keeps empty slots as empty strings** so a half-placed 5.1 comes back on reload with each tile in its own slot.
13. **After a puzzle is solved** each tap of Next shows the next line of that puzzle (friend's reply, done, fact) and the last tap moves the story on. The dish, Undo and Help give their three slots to a wide Next; the plate and Play stay live.
14. **Rungs.** The first Help of a sitting speaks `sys.hint.take` and the first rung 1.8 s later. 5.3's second ask line appears by itself after 6.5 s.
15. **A cabinet button on the title** (My boxes) appears once any box exists, so the cabinet can be visited at any time without going through free play.
16. **Hint search** is limited to 60 000 nodes a try (200 000 in the design) and finishes four deliberately bad states in under 200 ms for every puzzle.
17. **The follower's second voice** is the same follower comb read at 2d (section 3.3). With two laps the second lap starts every voice in the middle of the tune, which is what the round rule checks.
18. **Reduced motion** keeps plucks, the sweep, the crank and the turntable and stops snow, mist, hanging gears, the glint, hop and the pull-back.

19. **Wren perches on the snow globe** (on top of it, left of the ribbon in landscape, left of the globe in portrait), not beside Hear: Home, Hear and Back fill the top of the left column.
20. **A lamp stays dark until there is something to judge.** Several rules are true of an empty plate (a repeated empty phrase, steps that are all small, no repeated neighbours). The rules engine is unchanged; the bench does not light a lamp or a scarf stripe for those on an empty plate, and the puzzle still cannot be solved by doing nothing.
21. **Play a puzzle again** (from the cabinet or the ending's picker) opens the puzzle in replay: it starts from the inked pins, does not move the story forward or touch her saved work, replaces the stored solution when she solves it, and ends back at the cabinet.
22. **Audrey on the bench stands whole** (review round 2) on tablets, with the puzzle's friend beside her; only the phone keeps the waist-up bust peeking over the ribbon, because nothing else fits in 390 x 844.
23. **Help prefers the designed solution** whenever it agrees with the pins she has put down; the search is only used when it does not. The words of rung 2 ("Try notch four") and what Wren does always agree.
24. **Phones.** (Replaced by section 11: cells are 60 px on a phone standing and at least 56 px on a phone on its side; the phone on its side is a supported view.)
25. **Gate and script.** The gate needed no change. `scripts/play.mjs` waits for a button that appears a moment after its scene (the card's Next), reads the newest visible copy of a control while one scene fades into the next, and waits for the half-second debounce before reloading.

26. **Gear train picture.** There is no separate gear-train drawing in a mechanism bay. The three gear buttons are the gears: the chosen one spins and glows, and tapping one rolls it (a 600 ms turn) with the `gearMesh` sound. The words Slow, Walk and Quick stay hidden until 2.1 is solved, as designed.
27. **The mini cylinder** is built (`machine.js`), shown only where the screen has 190 px or more beside the plate (landscape, wide). It is a side view of the brass drum with the pins turning past a tiny comb; it follows Play and the crank.
28. **Fixed follower.** In 4.2, 4.3 and 5.2 a dashed mark with a numbered bead on the plate shows the column where each following voice enters (4, or 3 and 6); in 4.1 the same mark follows the dial.
29. **Mirror.** A thin glass pane stands where the second phrase begins (column 4 in 3.3, column 6 in 5.3).
30. **Sound off.** The hum target of 1.4 is shown as dimples, and each tile of 5.1 carries the number of its slot, so both are playable in silence.
31. **Size.** The game script is about 250 kB (82 kB gzipped) against the 150 kB the design hoped for; it is well inside the studio's 900 kB, and the first paint is the title, drawn inline.
32. **Frosted glass.** The ribbon, the slab and the panels use a real backdrop blur; the lamps (several, small, over falling snow) use the same frosted gradient without a live blur, so the snow canvas does not make five blurs recompute each frame.

What was left as designed: every puzzle, rule, lamp, hint, line and solution count (tests prove it); the save schema and its migration; the palette; the sound recipes.

## Review round 1: what changed after the two critics

- **The plate is the machine.** A dark enamel bed tinted for each chapter (moon blue, shop plum, hill mauve, pond silver, square indigo), a rose-gold comb strip with teeth that glow when struck, a painted cobalt rim with a hairline of gold, pale dimples that glow when they are targets, pearl and rose pins and inked pins with a pale ring. The ribbon, the lamps and the panels carry the same painted rim.
- **Audrey owns the left column** in landscape (300 px, not hidden by the crank). The crank moved to the right of the button row; when the row is full it stands beside her, never on her. Portrait puts it in the band to the right of her. On a phone there is no crank, Play is in the row, and Audrey peeks over the ribbon.
- **Phones.** The title is lettered on two lines under the button row and the panel is one row (Begin, Free play). Story lines, gifts, the opening and the ending use `phoneStrip`: the ribbon is the full width above a row of Hear (left) and Next (right), 24 px text.
- **People.** Each child has her own coat colour and head shape (pompom, beanie, hood, earmuffs); Olivia no longer looks like Audrey's twin. Orlo has a lit face, spectacles, white whiskers and a smile. The thinking pose smiles. The friends beside the speaker use different poses and the figures sway. The square's crowd is drawn as hooded neighbours with lanterns.
- **Scenes.** The story figures are 42 to 52 percent of the height and stand above the ribbon. Chapter cards are lettered into the sky with Audrey below. The resting cabinet has big boxes on rose-gold plinths under a lamp, no placeholder ovals, and Audrey outside the glass. The gift table puts the box above the tray so nothing covers it. The opening house has Orlo at his lit window, a fence and a chimney.
- **Play.**
  - The 5.1 tray order is not the solution order, and the Same tune beads count only after she has played.
  - The gift tray order differs for each gift, so the fitting figurine is not always first (cabinet Change tray too).
  - Reloading after solving a puzzle or giving a gift moves on instead of asking again.
  - An extra pin beside a filled dimple pulses and the ribbon says it has no dimple.
  - The round lamp (4.3, 5.2) waits for three of her own pins.
  - 4.1 needs the delay that waits one whole phrase (one solution, not three).
  - The ending says "Turn the key, Audrey", a tap turns the key a quarter, and the key pulses after five seconds.
  - Rung 2 of 2.4 shows the rule as a picture chip, and the ghost pin is a visible blush pin.
  - The three resting buttons have equal weight.
  - Free play says Slow, Walk or Quick with the gear picture, and "2nd comb"; a fourth pin in a column says three fit.
- The plate keeps 24 px from the screen edge, so a 12-beat plate shows 10 columns at 1024 wide and scrolls.


## Review round 2: what changed after the two critics

Both reviews were reproduced first; what was wrong was fixed, and one claim is answered below.

**Play and code**
- **Leak.** The pin dish added an anonymous `window` pointerup and pointercancel listener on every build. It now ends the press on the button itself (pointer capture, `lostpointercapture`) and leaves nothing on `window`. Checked in Chrome: 6 title to puzzle round trips leave 23 window listeners and 739 nodes, as at the start. `test/round2.test.js` counts adds against removes in `bench.js`.
- **A full pass by crank is a pass.** `taps.js` (`crankPass`) records every column crossed forward since the last edit; when the whole lap (two laps with a follower) has been wound, it finishes exactly as Play does (`lapDone`). Verified with a real drag round the wheel: `heard` and solved, Next shown.
- **Double tap.** `seatGuard` ignores a tap that lands on a pin seated less than 350 ms ago. A deliberate drag to the dish is not guarded.
- **Dimples lamp.** The `fill` rule counts only the pins the tune asks for (a rest is not progress) and an extra pin takes a bead away; one wrong pin in 1.1 now shows 0 of 1.
- **Help rung 2** says what the screen shows: the ghost-pin line only when the next step is a pin, otherwise "Tap the glowing gear / comb / notch" or "Lift the glowing pin".
- **2.3 show-me** ends with `sys.both` ("Play it on both combs. Flip the comb, and play again.") and pulses the comb button, because the demonstration only sets the comb it ends on. Played through: solved after the flip.
- **Keep** now opens the cabinet at once with `say: 'sys.keep'` (the old 900 ms delay was cut off by `go()`), and every cabinet visit opens with a line (`sys.boxes`), so its ribbon is never an empty bar.
- **Lamps no longer name the answer.** 2.3 shows "Both combs" and "Dusk" (moon and slow together); in 5.2 the moon comb is a bead inside "All snug", which stays dark until the comb is right. 4.1 keeps one "A round" lamp with a bead for each condition (snug, after a phrase), so a dark bead says which is missing.
- **Labels.** The visible word on the title button is "Adults", so its accessible name now starts with it ("Adults: a note for grown-ups"). The 72 px squircles use 16 px labels that may wrap to two lines; the cabinet plaques are at most 100 percent of the box, two lines high, with an 18 px gap.
- **Grown-ups note** scrolls inside its own panel on a phone or a short screen (one column) and the Close button stays in view.

**Look**
- **High-key.** The attic, the shop and the hill are now pale: a pearl-lavender panelled wall and frosted bench, a blue-hour sky behind the shop window, a lavender moonrise on the hill. The night stays where night belongs (the round window, the pond, the square, the 5.1 square). The plate bed is a periwinkle enamel with a gloss band (a different tint for each chapter), the dimples are deep periwinkle, the snow on pale walls is white with a cool rim. Figures have a rim light, inner ears, a nose, and hair strands.
- **The bench is a scene with people in it.** Audrey and the puzzle's friend (Mia, Hugh, Olivia, Luke, Bella, Tristan, Orlo) stand whole in the left column on tablets, or in the band above the ribbon in portrait; the friend takes the pose of their story beat, listens while the comb plays, and is glad when the tune fits. The instruction hangs on a round window of its own (the ring is concentric with the card, so it is never half hidden), the snow globe stands on its sill and its figurine turns while the comb sweeps or the crank winds.
- **Phone**: Audrey peeks over the ribbon at the right, Wren beside her; the globe steps aside.
- **Rest scene**: the cabinet is a lit display case as wide and as tall as the boxes in it (one box stands large), with a pale lit interior; the window moves to the right when the case is narrow.
- **Title**: no cross over the lettering, the moon clear of the name, no hanging gears behind the buttons, no slab behind the buttons, on a phone the name is one line under the buttons and the box and bird stay inside the width.
- **Chapter cards**: the figures stand below the last line of the plaque, whatever the title's length, and the chapter's first friend stands beside Audrey.
- **5.1**: a pale cylinder strip with four frosted cards, Audrey and Orlo at its two ends, an opaque pearl tray; on a phone two by two with the tray clear below. **Gift**: opaque pearl tray. **Opening**: panel 2 and 3 are the pale workshop, with Audrey beside the key and note.

**Not changed, and why**
- (Superseded by section 11: cells on a phone are 60 px, and a phone on its side has its own bench.)
- No "shelf pager thumb on top of the dots" exists in this build (no pager is drawn); the cabinet's two shelves use rails only.

## 10. Review round after the first release (what changed, and the rules it added)

Found by looking at every screen at 1024x768, 768x1024, 390x844 and 844x390, and fixed at the cause. Each rule below has a test.

- **The finale** (6.4, Ending): the neighbours have faces (`art/villagers.js`, `test/villagers.test.js`), the friends are staged by `scenes/ending-layout.js` (`test/ending-layout.test.js`), the camera never shows the picture's edge.
- **Narrow plates** (6.4, Puzzle bench): when the plate is narrower than the room, `wallGaps()` hands the free wall on each side to the place; the workshop fills it with shelves of unfinished boxes, a pin jar, a loose gear and a hanging gear (`test/wall.test.js`). Portrait dresses the left side only (Orlo's coat hangs on the right).
- **Tune tiles, 5.1** (6.4, Tile puzzle): the slots show the dimples of the cylinder section they carry, the cylinder has riveted end caps, each tile names its giver, and in portrait Audrey and Orlo stand on the ground at the cylinder's two sides.
- **The cabinet** (6.4, Cabinet): `cabinetTrim()` adds a crown with a bead gallery and finial, fluted boards and bun feet (`test/cabinet-trim.test.js`). `storyShelfPlan()` picks one to three rows from the frame (`test/layout.test.js`); when even three do not fit, the shelves scroll inside the frame.
- **Title on a short window**: `titleSlab()` keeps the buttons below the Voice, Sound and Adults squares (a column when it fits, else a grid), and the lettering scales with the window height.
- **Chapter card on a short window**: `cardMetrics()` sizes the title and the place line from the window; the plaque takes no pointer events, so it can never cover Next.
- **Phone bench**: three or more tags are 48 px high, three to a row (`L.tight`); the ribbon is 84 px then; the plate's cells shrink (to 36 px at the least) before the ribbon would cover Home, Hear and Back.
- **Known gap**: closed in section 11.

## 11. Every window shape (controls and words belong to the window)

Every interactive thing is whole, at least 60 px (56 px for a cell of the plate on a phone on its side), not covered by another control and clear of the words, at 1024x768, 768x1024, 1180x820, 1440x900, 1920x1080, 2560x1080, 600x1400, 390x844, 844x390 and 667x375. Only scenery belongs to the picture. The geometry is pure (`layout.js`, `layout-short.js`) and tested at all of these (`test/layout.test.js`, `test/layout-short.test.js`).

- **A phone on its side (`isShortLand`: landscape, under 520 px of height) has its own bench (`shortBench`).** Eight rows of 56 px do not stand in 375 px, so the plate shows a *window of rows*: as many as keep a cell of 56 px or more (six at 390 px, 57 px cells at 375), at most all eight. The window is the lowest rows; **Higher** and **Lower** (two squares of the grid) slide it two rows at a time, and a dot glows on the arrow when something she made, or a dimple, is out of sight in that direction. A puzzle that only ever reaches the low rows (dimples and inked pins: 1.1 to 1.4, 2.1, 2.3, 3.1, 4.1, see `rowsNeeded`) has no arrows at all. A hint, Wren's show-me and the test hook's `steps()` slide the window by themselves to the row they need. The notes keep their order (higher is higher) and every tooth is labelled. The puzzles, their rules and their solutions are unchanged. In free play the same two squares are the old Higher and Lower tools (the saved offset may now be 6).
- **Left column**: Home, Hear and Back in a row (60 px), the line (it shrinks, down to 13 px, until all of it shows: `ribbon.fit`), then the lamps as chips two to a row (free play: the tools, three to a row). **Right**: a grid of two or three columns of 60 px squares, filled row by row: the puzzle's keys, 4.1's seven notches as squares of their own, Earlier and Later when the beats do not all fit, Higher and Lower when the window slides, and Play always the last square. When she has solved the puzzle, Next takes the first row (over the dish, Undo and Help). At 844 px all eight beats of an eight-beat puzzle stand in view (cell 56); at 667 px three or four do. Audrey, the globe, Wren and the crank are not drawn on this bench (the crank is the one thing the picture shows elsewhere that is lost here; the comb is still turned by Play).
- **A phone standing (`isTallPhone`: under 600 px wide) uses `phoneBench`**: cells of 60 px, as many rows as fit with the squares (usually all eight), a column of squares at the plate's right and, when there are more, rows of them under it. Next is a tall pill over the first three squares. The lamps are chips, two to a row.
- **Beats that do not fit (wider shapes too)**: two squares, Earlier and Later, a page of beats each (`L.timeArrows`); the 22 px bead of the old pan rail is gone. In the landscape row the squares are 72 px when the row would be too long, Play stays 84; in portrait they stand left of Play and the crank keeps clear of them.
- **The cabinet turns pages instead of scrolling** where the boxes do not fit whole (`pagedShelfPlan`): the workshop's boxes first, then hers, one to three shelves, boxes of 60 to 110 px, two arrows (at the shelf's ends on a phone on its side, under it on a phone standing). The crown of a standing cabinet is 18 px lower, clear of Home and Back.
- **Sheets** (grown-ups note, new game, Tunes, Keep) shrink their words and keep their buttons on a short or narrow window; the note scrolls inside its panel and Close stays under it. **Title**: the name stands between Home and the three squares and above the buttons on a short window, and below the squares in portrait. **Chapter card**: on a short window the lettering stands right of Home and Back; a long title on a wide window starts below them. **Gift**: on a short window the box, a row of three figurines and the line stand one above the other; the trio's gift is given by Bella, Luke and Tristan together. **5.1**: four slots, the tray and the four buttons in a column on a short window. **Finale**: the moon is placed from the zoomed picture, whole and clear of Home. In 5.x on a standing window two villagers at the window's edges are left out, so none peeks out from behind the button column.
