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
| Largest puzzle | 10 columns, except 5.3 which has 12. When `N > W` the plate pans (section 3.6) |
| Hit rule | `cellFromLocal(x, y, CELL, 0, SLOP = 18)`: the nearest cell wins; the gap and 18 px past the edge still count |
| Controls | Home 72; Play 84; Undo, Help, Hum, comb switch, gear buttons, dish 84; crank wheel 120 (handle 56); tags 64 high |

Screen layout (landscape 1024 x 768 with safe insets top 24, bottom 21; the same arrangement scales to other sizes as section 6.4 says):

```
x:   0         236                                                      1024
y 28 +----------+------------------------------------------------------+
     |Home|Hear |  LAMPS: up to five frosted glass lamps, 64 tall        |  y 28..92
 100 +----------+------------------------------------------------------+
     | ribbon   |  PLATE: comb strip 56 | 11 columns x 8 rows (64)       |  y 96..624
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
The **ribbon** is a frosted-glass panel 220 px wide and 192 px tall in the left column (text 24 px Quicksand 600, line height 30, at most 6 lines, 196 px of text width, about 15 characters a line); the **Hear** button (the speaker, 72 px) sits beside Home above it and repeats the current line; tapping the ribbon text repeats it too. Audrey (waist up, about 270 px tall) stands at the bottom of the left column with her hand on the crank wheel; the globe is above her. The ribbon is sized for the **longest line of the game** (65 characters, `1.1.fact`-class lines; the longest is checked by `layout.test.js` with real font metrics via the Playwright text check in section 9): if a line needs more than 6 lines at a viewport, the ribbon grows downward into the globe's space (the globe shrinks by the difference, minimum 120 px). No line is ever cut, ellipsized or scrolled.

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
- **Heard flag**: `heard` is true once a full pass has played **after the last change** to pins, comb, gear or follower. A puzzle is solved only when all lamps are lit and `heard` is true, so she always hears her own tune before it counts (`sys.play.first` is shown the first time the lamps are all lit and she has not played).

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

1. **Look here.** Wren flies to the place and chirps; that place glows for 3 s: the unlit lamp (or the first dark scarf stripe, with its rule shown for the moment as icon plus word), the first unfilled dimple, the comb switch, the gear tray, the follower rail, or the first pair of slack threads.
2. **A partial step.** A **ghost pin** (an outlined, pulsing pin) appears at the next cell of a solution that is compatible with what she already has, or the gear, comb or follower button gets a pulsing ring. Tapping the ghost seats it; ignoring it costs nothing.
3. **Show me.** Wren seats every missing piece of that solution, one every 450 ms (pins, gear, comb, dial), narrating nothing more. She still presses **Play** herself, because only her own pass counts.

How the "compatible solution" is found (`hints.js`): run the rule engine's search (appendix B's `solve` logic, depth-first over unlocked columns with the round rule pruning pairs early, limited to 200 000 nodes) with all her current pins treated as fixed. If it finds one, use it. If not, drop her pins one at a time, newest first, until it does; if still none, use the **stored solution**. Every puzzle has a stored solution, so rung 3 can never fail.

**Wiggle.** After 25 s with no input inside a puzzle, Wren tilts her head and flutters her wings once (1.2 s, a tiny tick sound). It happens at most twice per puzzle (second time after another 45 s) and never in free play, the cabinet or story beats. It never speaks and never repeats on a timer.

### 3.6 Panning, resizing, small screens

If `N > W` the plate shows `W` columns and a **pan rail** (64 px, a brass axle under the plate with a pearl bead) slides the view: drag the bead, or drag a pin toward the left or right 40 px of the plate (edge scroll at 220 px/s), or turn the crank (the view follows the comb). The comb never leaves the view while playing. `viewStart` is saved. On 390 x 844 `W` is 4; every puzzle then pans, and the lamps wrap to two rows. Buttons that would fall outside the plate area are never rendered: only visible columns are DOM buttons (virtualized), so no button is ever off-screen.

### 3.7 Puzzle types that are not a plate

- **Gear puzzle (2.1)**: the plate shows Orlo's inked tune; the gear tray (three gears: 18, 12, 8 teeth) is the whole task. Dropping or tapping a gear swaps it onto the output shaft (animation 600 ms: the gear rolls to the shaft and meshes with the 12-tooth driver). The gear train picture turns in step with the tempo. **Play** shows the speed.
- **Comb puzzle (2.3)**: the plate shows Orlo's inked Frère Jacques phrase; two big comb buttons; the **Both combs** lamp fills when she has *played* a full pass on each comb.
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
| Comb switch | the three flat teeth lengthen with small lead weights | `combSwap` |
| Gear swap | gear rolls and meshes | `gearMesh` |
| Solved | glow wells in the globe, friend glad, ribbon line | `solve` (a gentle rising triad) |
| Wren helps | Wren flies and chirps | `chirp` |

## 4. The puzzles

### 4.1 The rules, the lamps and the shared model

**Board model.** `pins`: an array of `N` values, each `null` (a rest) or a row `0..7`. Rows are C4 D4 E4 F4 G4 A4 B4 C5 on the **sun comb**; the **moon comb** lowers rows 2, 5 and 6 (E, A, B) by a semitone (E flat, A flat, B flat). Semitones above C4: sun `0,2,4,5,7,9,11,12`, moon `0,2,3,5,7,8,10,12`. Frequencies (Hz): C4 261.63, D4 293.66, E4 329.63, F4 349.23, G4 392.00, A4 440.00, B4 493.88, C5 523.25; E flat 311.13, A flat 415.30, B flat 466.16. Besides the pins a puzzle state holds `comb` (`sun`|`moon`), `gear` (`slow`|`walk`|`quick`: driven teeth 18, 12, 8; 750, 500, 333 ms per column), `follow` (0 off, else the follower's delay in columns), `heard` (`{ sun, moon }`) and `order` (tile ids, puzzle 5.1).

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
| `snug` | knot | Snug |
| `snug3` | knot3 | All snug |
| `keeps6` | pin | Keep most |
| `return` | return | A returns |
| `bridgeAway` | door | B leaves home |

### 4.2 The list (18 puzzles, 5 chapters; difficulty 1 to 10)

| Id | Title | Friend | N | One new idea | d | Controls | Lamps | Solutions |
|---|---|---|---|---|---|---|---|---|
| 1.1 | First Pin | Wren | 4 | A pin makes its tooth sing when it passes the comb. | 1 | plate | Dimples | 1 |
| 1.2 | Up the Stairs | Wren | 4 | Higher on the plate is a higher note; left is first, right is later. | 1 | plate | Dimples | 1 |
| 1.3 | A Breath | Wren | 8 | An empty beat is a rest: the comb is quiet. | 2 | plate | Dimples | 1 |
| 1.4 | Hot Cross Buns | Wren | 8 | Listen first, then pin: the ear can read a tune. | 3 | hum | Hum | 1 |
| 2.1 | Mia's Gear | mia | 8 | A small gear turning a big one is slow; a big gear turning a small one is quick. | 3 | gears | Quick | 1 |
| 2.2 | Bounce | mia | 8 | Steps and leaps: a bouncy tune jumps. | 4 | gears | Quick, Six notes, Two jumps, 4 different, No repeats | 17,188,658 |
| 2.3 | Two Combs | hugh | 8 | The moon comb lowers three teeth, and the same pins sound softer, like dusk. | 4 | combs gears | Both combs, Moon comb, Slow | 1 |
| 2.4 | Hugh's Scarf | hugh | 8 | A feeling is made of several things at once: speed, comb, steps, and where it settles. | 5 | combs gears | 5 scarf stripes (hidden) | 30,192 |
| 3.1 | Steps of the Dance | olivia | 8 | A pattern is a rule you can continue: up two, down one. | 4 | plate | Pattern | 1 |
| 3.2 | Say It Twice | olivia | 9 | A tune can say the same thing twice, then say something new: A A B. | 5 | plate | Every beat, A again, B is new, 3 different, No repeats, Ends home | 14,364 |
| 3.3 | Mirror | luke | 8 | Turn a phrase upside down: every step goes the opposite way (inversion). | 6 | mirror | Mirror | 5 |
| 3.4 | Question and Answer | luke | 8 | A question leaves the tune open; the answer comes home. | 6 | plate | Asks, Answers, Same start | 189,728 |
| 4.1 | Chase | bella | 8 | A round: the same tune follows itself a few beats later, and some delays sit snug. | 6 | follower | Snug | 3 |
| 4.2 | Two Parts | tristan | 8 | Write a tune that can sing with itself: pairs four beats apart must sit snug. | 7 | follower-fixed | Every beat, Snug, 3 different, No repeats, Gentle | 44,498 |
| 4.3 | Three Together | bella | 9 | Three voices: every column holds a chord of three tunes, and all three pairs must sit snug. | 8 | follower-fixed | Every beat, All snug, 4 different, No repeats, Small steps | 191 |
| 5.1 | Orlo's Hum | orlo | 16 | A tune is built of phrases; the ear knows which one comes first and which is home. | 7 | tiles hum | Hum | 1 |
| 5.2 | Mend the Round | bella | 9 | Whether two notes sit snug depends on the real notes: D and A are snug on the sun comb but rub on the moon comb. | 9 | combs follower-fixed | Moon comb, All snug, Keep most, No repeats, 4 different, Small steps | 1 |
| 5.3 | Thank You | orlo | 12 | A thank-you in form: A, A, B, A, where B is A turned upside down, and the last A brings you home. | 10 | gears mirror | Every beat, A again, A returns, Mirror, Ends home, B leaves home, 4 different | 480 |

The **Solutions** column is the exact number of states (pins plus any comb, gear or follower choice) that satisfy every rule, counted by exhaustive search (appendix B). Chapter 1 has one solution because it is copying; from 2.2 on there are many, and the discovery is the point. **Where there are few, that is by design**: 3.3 has five (the mirror can start on rows 3 to 7), 4.1 has three (delays 2, 4 and 6), 5.2 has exactly one and is the hardest to find, 5.1 has one (the order of Orlo's tune).

**Hidden gems** (never described in the game; they are what a clever child finds): in **4.2** the plain scale up C D E F G A B C is a solution, because every pair four beats apart is a fifth (a scale sings with itself at the fifth); in **4.3** the trio columns come out as chords such as C E G and D F A; in **5.2** the fix replaces the last phrase by D C D; in **3.4** the question may rise by a step or a leap.

### 4.3 Exact data and the stored solution of every puzzle

Notation: column index, note name, row in brackets (for example `1:G(r4)`). `rest` is an empty column. **Inked** pins are `preset` pins marked `locked`; unlocked preset pins start in place but can be moved (only 5.2). Dimples are shown only where stated. Each plate drawing has note names at the left, rows 7 (top) to 0.

#### 1.1 First Pin (chapter 1, d1)

- **New idea:** A pin makes its tooth sing when it passes the comb.
- **N:** 4. **Comb:** sun. **Gear:** walk. **Follower:** none.
- **Dimples shown:** 0:rest 1:G(r4) 2:rest 3:rest
- **Rules (lamps):** `dimples` = {"k":"fill","target":[null,4,null,null]}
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
- **Rules (lamps):** `dimples` = {"k":"fill","target":[0,1,2,3]}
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
- **Rules (lamps):** `dimples` = {"k":"fill","target":[0,2,4,null,4,2,0,null]}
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
- **Rules (lamps):** `hum` = {"k":"fill","target":[2,1,0,null,2,1,0,null]}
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
- **Rules (lamps):** `quick` = {"k":"gear","is":"quick"}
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
- **Rules (lamps):** `quick` = {"k":"gear","is":"quick"}; `notes6` = {"k":"notes","min":6}; `jumps2` = {"k":"leaps","min":2,"size":3}; `distinct4` = {"k":"distinct","min":4}; `noRepeat` = {"k":"noRepeat"}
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
- **Rules (lamps):** `bothCombs` = {"k":"heardBoth"}; `moon` = {"k":"comb","is":"moon"}; `slow` = {"k":"gear","is":"slow"}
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
- **Rules (lamps):** `moon` = {"k":"comb","is":"moon"}; `slow` = {"k":"gear","is":"slow"}; `smooth` = {"k":"smooth","max":2}; `notes5` = {"k":"notes","min":5}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `home` = {"k":"endsHome"}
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
- **Rules (lamps):** `pattern` = {"k":"fill","target":[0,2,1,3,2,4,3,5]}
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
- **Rules (lamps):** `filled` = {"k":"filled"}; `again` = {"k":"repeat","a":[0,3],"b":[3,6]}; `newB` = {"k":"differs","a":[0,3],"b":[6,9]}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `home` = {"k":"endsHome"}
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
- **Rules (lamps):** `mirror` = {"k":"invert","a":[0,4],"b":[4,8]}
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
- **Rules (lamps):** `asks` = {"k":"question","r":[0,4],"min":3}; `answers` = {"k":"answer","r":[4,8],"min":3}; `sameStart` = {"k":"sameStart","a":0,"b":4}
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

- **New idea:** A round: the same tune follows itself a few beats later, and some delays sit snug.
- **N:** 8. **Comb:** sun. **Gear:** walk. **Follower:** dial 1 to 7.
- **Preset pins (inked: all):** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest
- **Rules (lamps):** `snug` = {"k":"round","voices":2}
- **Stored solution:** 0:E(r2) 1:D(r1) 2:C(r0) 3:rest 4:E(r2) 5:D(r1) 6:C(r0) 7:rest, follower 4
- **Hints:** 1 "Watch the threads. Taut means snug."  2 "Try notch four."  3 "Watch. Wren slides the comb."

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
- **Rules (lamps):** `filled` = {"k":"filled"}; `snug` = {"k":"round","voices":2,"d":4}; `distinct3` = {"k":"distinct","min":3}; `noRepeat` = {"k":"noRepeat"}; `smooth3` = {"k":"smooth","max":3}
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
- **Rules (lamps):** `filled` = {"k":"filled"}; `snug3` = {"k":"round","voices":3,"d":3}; `distinct4` = {"k":"distinct","min":4}; `noRepeat` = {"k":"noRepeat"}; `smooth2` = {"k":"smooth","max":2}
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
- **Rules (lamps):** `moon` = {"k":"comb","is":"moon"}; `snug3` = {"k":"round","voices":3,"d":3}; `keeps6` = {"k":"keeps","min":6,"preset":"[preset]"}; `noRepeat` = {"k":"noRepeat"}; `distinct4` = {"k":"distinct","min":4}; `smooth2` = {"k":"smooth","max":2}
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
- **Rules (lamps):** `filled` = {"k":"filled"}; `again` = {"k":"repeat","a":[0,3],"b":[3,6]}; `return` = {"k":"repeat","a":[0,3],"b":[9,12]}; `mirror` = {"k":"invert","a":[0,3],"b":[6,9]}; `home` = {"k":"endsHome"}; `bridgeAway` = {"k":"notEndHome","r":[6,9]}; `distinct4` = {"k":"distinct","min":4}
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
- **No dead ends.** Any state can be undone; any lamp that is dark can be asked about with Help; no state is unsolvable (the verifier proves a solution exists for every legal edit of the unlocked pins, because locked pins are part of the stored solution).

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
