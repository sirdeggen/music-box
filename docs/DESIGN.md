# Music Box: design document

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `## music-box` brief in `docs/BRIEFS.md`. This file turns them into a build. Where this file chooses, it chooses once; there are no options left for the engineer. Every number, string, colour and puzzle below is final unless a test in section 9 proves it unworkable (then fix the data, not the rule, and say so in the commit).

Reference data and code live in two appendices at the end (rules, puzzle data and a verifier). The puzzle data in section 4 was generated from that code and was checked by running the verifier: every stored solution passes, no puzzle starts solved, and solution counts are listed.

## 0. The game in one paragraph

**Music Box** is a calm storybook about empathy and gratitude, played with pins on a brass cylinder. Old Mr. Orlo, who mends music boxes above the clock shop, has gone to see the sea for the winter and left Audrey his key. One by one, friends come to her with a feeling and a small trouble: Mia cannot keep still before Lantern Night, Hugh has lost his kite to the wind, Olivia forgets the dance steps, Luke wants to say sorry to Tristan, and Bella's round keeps turning into a muddle. Audrey listens, sets pins on the cylinder so that the music fits the feeling (fast or slow, sun comb or moon comb, steps or leaps, a pattern, a question and its answer, a round), and gives each friend the box, with a figurine she chose. Each friend gives back a few notes Mr. Orlo once hummed to them. On Lantern Night the notes join into his own tune, and Audrey makes him a box to say thank you. Her cabinet of boxes stays open to visit, mend and play, and free play is a pin bench from the first minute.

Look: **porcelain and moonlight**. Pearl, silver, periwinkle and lavender, frosted glass, rose-gold gears, a snow globe that turns with the melody. Cool and high-key, never beige, never wood.

## 1. Audit: what stays, what goes, and why

I built the current game (`npm run build`, preview at 1024x768 and 768x1024, screenshots of the title and the bench) and read all of `src/games/music-box/`, `src/kit/`, `src/cast.js`, `src/sound.js` and the tests. What exists: a title with five peg-style people and a wooden box, then one screen: a punched **paper roll** of 32 columns by 11 rows (352 buttons, about 56 px each), a vertical comb of brass teeth on the left, a wooden side rail (Home, Comb, Tunes, Shelf, Wind it up), and a six-slot shelf of kept rolls. There is no story, no puzzle, no goal, no voice, no hint, no Continue or New game, and no grown-ups note.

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
- `crank.js` (`FOLLOW`, `DRAG`, `followPosition`, `dragSpin`): the crank has real weight; unchanged.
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
| **Mommy, Daddy** | `CAST.mommy`, `CAST.daddy` | Neighbours in the crowd on Lantern Night. They have **no lines** | none |
| **Mr. Orlo** | invented, fictional | The box-maker. Seen only as a coat on a peg, a handwriting, and on Lantern Night as a figure in a long scarf (backlit, spectacles glinting, no face drawn). His lines are read by the **narrator** | `narrator` |
| **Wren** | invented | A porcelain and clockwork wren who lives on the lid. The helper. Chirps (sound), never speaks | none |
| Narrator | `NARRATORS['music-box']` | add `'music-box': { voice: 'F3', speed: 0.8, pitch: 1 }` in `src/voice/speakers.js` (the only allowed edit there) | F3 |

Pronunciation (`respell` map passed to `voice.speak`): `Orlo: 'Orlow'`, `Frère: 'Frair'`, `Jacques: 'Zhahk'`, `clair: 'clair'`, `lune: 'loon'`, `Quicksand` is never spoken. Lines that contain `Au Clair de la Lune` are spoken as written with `respell: { Clair: 'clair', lune: 'loon' }`.

### 2.3 How the virtue shows in play

- **Listening before acting.** Friends state their feeling in one or two lines and show it in their pose. The tags, the scarf stripes and the hints all point back at the friend, never at a score.
- **Fit, not right/wrong.** A tune is finished when it fits the friend. Every puzzle has many solutions or one clearly reasoned one; none says "wrong".
- **The figurine choice (gift scene).** After each friend's last puzzle Audrey picks one of three figurines for the box. One fits (full glow), one is kind but close (medium glow), one misses (soft glow). The friend answers warmly in all three cases but honestly says what they love. In the **cabinet** she can change any figurine ("Change", the mend); a changed-to-fitting box relights with a new line. Mending is shown as the good act it is: the narrator says one quiet line the first time she mends.
- **Gratitude.** Each friend answers the gift with thanks and a hummed phrase of Mr. Orlo's. Audrey keeps them in Orlo's drawer (four tiles). On Lantern Night the tiles become the tune he hums (5.1), then she makes him a thank-you box in the form A A B A (5.3). Orlo's last line thanks **her**; her reply is an action, not a speech: she turns the crank.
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
| 3.gift.oli.near | olivia | A drum! I can count along. I still want to see the dance. |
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
| 4.1.ask | narrator | Slide the second comb along its rail. Listen for snug. |
| 4.1.done | narrator | One tune, chasing itself a few beats behind, is a round. |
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
| 4.3.ask | narrator | Three voices, four beats apart. Every trio must sit snug. |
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
| 5.bella4 | bella | Tonight the box plays the moon comb. Our round rubs on it! |
| 5.2.ask | narrator | Mend the round for the moon comb. Change only a few pins. |
| 5.2.done | narrator | Mended. A pair can sit snug on one comb and rub on another. |
| 5.2.fact | narrator | D and A are snug. D and A flat rub. |
| 5.arrive2 | narrator | Mr. Orlo is coming across the square. Audrey wants to give him something. |
| 5.3.ask | narrator | Make a thank-you: A, A, B, then A again. |
| 5.3.ask2 | narrator | B is A upside down. The last note comes home. |
| 5.3.done | narrator | A, A, B, A. A thank-you, in four phrases. |
| 5.fin1 | narrator | The bells ring twelve. Someone in a long scarf crosses the square. |
| 5.fin2 | narrator | Mr. Orlo says: Someone has been busy. |
| 5.fin3 | narrator | Mr. Orlo says: A thousand boxes, and nobody made me one. |
| 5.fin4 | narrator | Audrey winds the key. The thank-you begins to play. |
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

Begin, Continue, New game, Home, Next, Skip, Back, Play, Stop, Turn (the crank), Undo, Help, Hum, Sun comb, Moon comb, Slow, Walk, Quick (gears; with tooth counts 18, 12, 8), Follower (the dial), Give, Keep, Change, Hear it, Make it again, Stay and look, Next chapter, Free play, Play a puzzle again, Grown-ups, Sound, Voice, Longer, Shorter, Higher, Lower, Tunes, Fresh cylinder, Start again, Keep my story, Close.

The **I and l** caution: Quicksand's capital I and lowercase l look alike. A capital I is used only as the pronoun (a word on its own, followed by a verb, in a character's speech, set at 24 px with `letter-spacing: 0.04em`), never in a label and never inside a made-up word. The numeral 1 is never used as a letter, and chapter numbers are written as numerals only on cards (`1`, `2`, ...) in Great Vibes.

#### The grown-ups note
(small corner button on the title, and long-press on the title; a frosted panel over the title art; not spoken; 22 px Quicksand 600)

**What this teaches.** Pins on a cylinder are real music notation: time runs left to right, high notes sit higher. Along the way she meets rests, patterns, repeats, mirrors (inversion), questions and answers, rounds, major and minor, chords and gears, and thinks about how a friend feels. Nothing can be lost or wrong; every tune that fits is a good tune.

**Something to talk about.** Hugh was sad, and the happy tune did not suit him. How can you tell what a friend needs? What could you do or give?

**Something to do away from the screen.** Draw dots on lined paper: higher dot, higher note. Hum it back together. Then try Frère Jacques as a round: one of you starts, the other joins when the first reaches the second line.

**Credits.** Tunes: Hot Cross Buns, Frère Jacques and Au Clair de la Lune are traditional and in the public domain. Fonts: Great Vibes and Quicksand, SIL Open Font Licence. Voices: `VOICE_CREDIT` from `src/sound.js` (The voices are made by a computer (Supertonic 3).). Made with love for Audrey.
