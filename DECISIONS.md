# Why the table is the way it is

If something on this site makes you wonder "who chose that, and why?", the answer should be here.

**Who decided** is marked on every entry:

- **Preet**: asked for it directly.
- **Both**: Preet set the direction, Claude chose the details. Preet has seen it.
- **Claude**: chosen without asking. These are the ones to challenge first.

## The rules

1. **One pot and you're reading.** Playing is fun, never a gate. Nothing may add a step between a visitor and the work. *(Preet)*
2. **The screen is the table.** Minimal, flat, almost no buttons. *(Preet)*
3. **Phone and laptop matter equally.** Same controls, same physics. Never fix one by breaking the other. *(Preet)*
4. **Text is always readable.** No name, label or button may collide with another or hide under a ball. *(Preet, after a label landed on the big name)*
5. **Every claim is true.** If a repo doesn't back it up, it doesn't go on the site. *(Claude)*
6. **The ConnectWise story is told in Preet's own words, with photos.** No AI polish. *(Preet)*

## How it got here

| Version | What happened |
| --- | --- |
| v0 | Three looks (3D, 2D, pixel), fifteen balls, a roguelike run mode. On a phone it was hard to play, and the looks felt the same. |
| v2 | Rebuilt from nothing: one flat look, five balls, new physics, drag from anywhere. |
| v3 | Modelled sound, live project demos, game poster, four cloths, labels that keep out of the way. |
| Now | **Same Ball.** The ball you pot becomes something on its page. Preet chose it over the other rough versions. |

v0 is still in the first commit.

## Design

| Decision | Why | Who |
| --- | --- | --- |
| One flat look, name huge on the cloth | The three looks felt alike, so one had to be done properly | Preet |
| Schibsted Grotesk, one font everywhere | It was already in Preet's design notes | Both |
| Five scattered balls | Fifteen confused first-timers. Preet asked for a minimum; five came from having five sections | Both |
| No tray or row of balls | Preet disliked it. Score beads were rejected later for the same reason | Preet |
| Numbers 1, 2, 3, 5, 8 | Real pool colours that are easy to tell apart. The 8 is Contact because it ends the game | Claude |
| **Same Ball:** the ball stays on top of the flood and becomes something from its section | The shot leads straight into the work. Preet picked this version; Claude chose what each ball becomes | Preet |
| Projects becomes a ₹ coin, Work a clock, About a chess medal, Contact the @ in the email address | Each comes from a fact already on the site. The clock winds back from 3 hours to 15 minutes, beside ConnectWise | Claude |
| Skills only gets the colour flood | A bolt said nothing about Preet, and a three-pin socket looked like a bowling ball. A plain flood beats a weak trick | Claude |
| The ball's colour floods the page | Links the shot to what it opened, so each section is a poster | Claude |
| Home line: just "Software engineer." | "Generalist by heart and mind" felt cliché. A second line may come later, if Preet finds one that sounds right. The 3 hours to 15 minutes claim stays on the Work page and off the home page | Preet |
| Page titles such as "Things I built" and "Your break" | Plain, with a little pool in them. Claude wrote these, so rewrite any that don't sound like Preet | Claude |
| Projects, Work and About have small titles | The object lands on the first screen instead of below a huge title | Claude |
| ConnectWise comes before Elex Exchange, and Chess before Education | So the clock and the medal are on screen when the ball lands. The dates still show which job is newer | Claude |
| Skills show where each one was used | A list of names proves nothing. It uses each item's `stack`, plus a short list in `js/content.js` with its sources | Claude |
| After a game, the email subject carries your score | An easy way to start a conversation. No shots, no subject | Claude |
| A plain strip behind the × once a page scrolls | Text used to run under the button on phones and smaller windows | Claude |
| The Index link | Some people won't play, and they still need everything | Claude |
| One line of facts beside each section in the Index | It was five bare words, with half a laptop screen empty. All of it is already on the site | Claude |
| "Try the trick shot" in the Index, and no preetjain.com link there | The link would point at the site you are on. It is still on the Contact page | Preet |
| Sections opened from the Index lead to the next one, then back to the Index | The button at the end used to drop readers on the pool table. The × still goes there. Sections you pot are unchanged | Claude |

### The four cloths

| Hours | Cloth | Light |
| --- | --- | --- |
| 5 to 9 | Sage | Morning sun through a window |
| 9 to 17 | Spruce | Plain day |
| 17 to 21 | Burgundy | Low sun through blinds |
| 21 to 5 | Midnight | One lamp in a dark violet room |

- Preet approved cloths that follow the clock. Claude chose the colours and hours. *(Both)*
- The idea comes from *The Hustler*, which describes how a poolroom changes through the day.
- Cloths switch and never blend, because in-between colours looked muddy on a site we studied.
- Tapping the cloth's name changes it. A popup with cloths and music was tried and removed: visitors don't choose the music. Camel and Slate were tried and dropped. *(Preet)*
- Burgundy, the longest name, stays on the top row on narrow phones. *(Preet spotted it)*
- Midnight was navy and felt too close to the rest. It is now violet, with one hard-edged circle of light. The 8 ball gets a thin outline there so it doesn't vanish. *(Preet asked for a bigger difference; Claude chose violet)*
- **Black** is a fifth cloth, only for someone who clears the table in one shot. *(Claude. Preet likes it, but wants a more creative prize)*

## Playing

| Decision | Why | Who |
| --- | --- | --- |
| Drag anywhere, as far as you like | On a phone your thumb shouldn't cover the cue ball | Preet |
| The ring closes at full power | You can see maximum power without a meter | Preet |
| Full power at about a third of the screen's shorter side | Comfortable for a thumb. Pulling further changes nothing | Claude |
| Drag back to the start to cancel | An easy way out. The start is marked with a dashed ring and a × | Both |
| A stretchy band runs from the × to a disc under the thumb | You can see where you started and how hard you're pulling. It bends, wobbles, and turns yellow at full power. Preet pointed to Ultrapool's marker and asked for more life; Claude drew this one | Both |
| The opening balls are spread out and harder to pot | Preet found the old start too easy. Only Projects is a simple shot | Both |
| Several balls in one shot open their pages one after another | The × used to throw away the waiting pages | Both |
| A page starts to open 0.75 s after the drop, and takes 0.8 s | Half a second felt rushed and the sounds piled up. 0.9 s, then 0.95 s to open, felt a tiny bit slow | Preet |
| "Drag anywhere to shoot" comes back after every shot | After the first shot the table went quiet, and a miss left people with nothing to go on | Preet |
| The demo's drag marker finds its own clear spot | At a fixed spot its thumb covered the words in small windows. `tools/labels.cjs` checks it on 84 window sizes | Both |
| **The trick rack:** after a cleared table, "Rack again" sets up a cluster that one straight, hard shot can clear. A miss resets it | Preet wanted potting all five in one shot to be possible, with a surprise. From the opening layout the best of 7,200 simulated shots potted three. It works in every window shape: 3,676 of 3,683 random windows, and the misses are almost perfectly square. The setups in `js/trick.js` depend on the physics, so **changing friction or bounce means finding them again** | Both |
| Tap a ball or its name to open its section | People tap things, and a tap used to do nothing. A drag from the same spot still shoots. On touch the target is 44px wide, because a ball is only about 20px. A mouse shows a pointer over anything you can open | Claude |
| A tapped ball stays on the table | Nothing was potted, so the score and poster don't change, and you can still play for it | Claude |
| Everything but the table disappears while aiming | The shot is the only thing that matters then. The name stays as a faint print | Preet |
| **Aim help** | A shot within about one degree of a pot is nudged towards it. It makes phones forgiving | Claude |
| The aim from just before you let go is used | Thumbs roll as they lift, which used to spoil shots | Claude |
| The first shot always works | Copying the demo pots Projects, tested on eight screen shapes. On very tall, wide or square windows the cue ball starts a little to one side to keep that true (1 miss in 1,197 shapes, down from 89) | Claude |
| No spin control | More to learn, more buttons. It can return with the roguelike | Claude |

## Physics

- **Adapted from [Felt & Brass](https://github.com/marginsystems/felt-and-brass)** (MIT licence). General engines such as matter.js don't model a ball sliding and then gripping the cloth. *(Claude, after Preet asked for research)*
- **The cloth is fast, but less than it was.** Preet felt the cue ball rolled too long, so rolling friction doubled, cushions give back less, and soft shots start a little faster to make up for it. A full-power cue ball travels about 15% less and shots end about 30% sooner. v0's cloth was far too sticky. *(Preet)*
- **Pockets pull slightly at the lip**, so near misses drop more kindly than in real life. *(Claude)*

## Movement

| What moves | Why | Who |
| --- | --- | --- |
| Letters of the name go thin and faint under a ball, for as long as it is there | The name reacts without moving, and the white ball no longer disappears on it | Both |
| The nearest rail dot lights when a ball hits the cushion | A quiet nod to how players aim with those dots | Claude |
| The room lights up on arrival | A pool table's lamp coming on. It never delays playing | Claude |
| The ball grows, rolls, flattens and turns over, in under a second | It has to look like one thing changing, not two pictures swapped. It never blocks a tap | Claude |
| The clock winds back and the medal's ribbon drops, once each | They finish the landing. From the Index, everything is simply there | Claude |
| The demo cue fades out | It used to run through the word "Index" | Claude |

There are no scroll effects. Our research found they put some hiring reviewers off. Visitors who ask their device for less motion get less: pages fade in instead of flooding, with the same pauses and sounds. *(Claude)*

## Sound

- **Made in code, with no audio files.** Preet found the first version clunky. Now each sound is modelled on its material, and harder hits are brighter as well as louder. *(Both)*
- **Each section has its own soft note**, so clearing the table plays a small tune. *(Claude)*
- **The bug to remember:** it was silent on most devices, because the echo only worked at 44.1 kHz and most run at 48 kHz. Always test at 48.
- **Balls: "Softer". Cushion: "Thud and cloth".** Preet picked both by ear. Claude shaped the ball sound to match real recordings on Freesound, by measuring them; no recording is used on the site. *(Preet)*
- **A drop, then a whoosh, then a note, never together.** *(Preet)*
- **Lounge music plays from the first touch**, because browsers block sound before it. "Sound off" stops it, and has a speaker icon beside it. *(Preet)*
- **Three written songs, in order, on repeat:** an easy swing, a warm soul groove and a slow ballad, about 7 minutes in all. Each has an opening, quiet and full parts, and an ending. Before this, one random loop played forever and felt like a single tune. Claude wrote five; a bossa and a waltz were cut because they sounded least like a pool hall, and are still in the git history. *(Preet asked for a playlist, then for two or three; Claude wrote and chose them. **Waiting for Preet's ears**)*
- **The pool hall mix:** an organ holds the chords, the bass is deeper, the room is bigger and darker, and everything is a little slower. The lounge mix is one setting away (`hall` in `js/room.js`). The organ has no spinning speaker, because that is a wobble. *(Preet asked for a pool hall feel; Claude chose how)*
- **No vibraphone.** It twitched in Preet's ear. Its high tick and the volume wobble are both gone: every note starts softly and only fades, and a test checks that. The loudest moment of the top end is 12 dB softer than before. *(Preet)*
- **No drums, brushes, shaker or pool sounds** in the music: Preet found they felt off. *(Preet)*
- **All three songs keep to one or two sharps**, so each section's soft note fits whatever is playing. *(Claude)*
- **Claude can't hear.** Every sound was judged by measurement, then by Preet's ears.

## Labels

A ball's name tries 16 directions, then moves further out, until nothing is in the way. If a ball is boxed in, its name gets a plate in the ball's colour. Controls such as Index slide aside when a ball stops under them.

This exists because "Contact" once printed on top of "Preet". `node tools/labels.cjs` now tries 7,500 random layouts, half of them with the balls piled on the name. It also checks the line under the name against the opening table at ten screen sizes.

## Projects

- **Every project has a small working demo.** Preet approved the idea; Claude designed each one from that repo's own rules. *(Both)*
- **Each project is an object you tap**, drawn from what it does: a cup of chai, a video player, a number token. *(Claude)*
- **One panel is open at a time**, and it opens on a question, with the demo close by and an answer that lands in heavy type. Claude wrote the questions and answers from each project's own rules. *(Claude)*
- **Hackathon winners say so under their name**, so nobody has to open a project to find out. Preet confirmed both ChaiCode wins. *(Both)*
- **An earlier idea was dropped:** a second set of balls inside Projects. Preet called it friction, and was right.
- **The demos are honest about their data.** trace uses the repo's made-up demo payments. lecturelens uses a real question, but the dot positions are illustrative. The hexathlon puzzle follows the repo's rules but was written for this site.
- **Three demo fixes** *(Claude)*: commonplace's citation now opens the ball-of-string line its answer quotes, lecturelens keeps 4 passages because that is what the repo's own result kept for this question, and trace no longer crosses out the correct fees.

**Claims corrected after reading the repos** *(Claude, so check your resume too)*

| Project | Said | Now says |
| --- | --- | --- |
| trace | Finds the GST credit hiding | Finds the GST at risk |
| lecturelens | 1,955+ chunks, reranked to 5 | 1,955 chunks, best 5 or fewer |
| hexathlon | Three timed formats | Three formats (one has no clock) |

**Super selector's "Top 0.15%" is right.** SupeRR Selector picked 16 people first, then another 25 including Preet: 41 of 28,000+. *(Preet)*

## The poster

Clearing the table draws your real shots the way pool coaches do: numbered positions, ball paths, cushion marks. The cloth colour records when you played. Preet approved the idea; the layout is Claude's. *(Both)*

Share, Save and "beat my score" links need the site's own address, so they don't work inside the Claude preview.

## Code

- **Plain HTML, CSS and JavaScript, no build step.** Few things to break, easy to read. *(Claude)*
- **MIT licence.** Preet was happy to open-source it; Claude picked the licence. *(Both)*
- **Credits** are in [THIRD_PARTY.md](THIRD_PARTY.md). Which file does what is in the [README](README.md).

## Not done yet

- **ConnectWise story:** needs Preet's words and photos. Preet is happy with the entry as it is for now.
- **Fresh eyes, done 30 December.** What the review found and nobody has decided on yet *(Claude)*:
  - The home page gives a busy recruiter no facts beyond "Software engineer."
  - Skills is the weakest page: a huge title, tiny "where used" notes, and Python with nothing under it.
- **Music:** Preet has to listen before it is final.
- **Table direction on a laptop:** Preet asked whether it should stand upright, as on a phone. Not decided. Claude would keep it sideways: upright, it would fill under a third of the screen.
- **A better one-shot prize** than the black cloth. *(Preet)*
- **Resume and older portfolio:** Preet will share them once the site is done.
- **Real devices:** checks run in a simulated phone. Only Preet has played it on a real one.
- **Putting it online:** preetjain.com is untouched.

## Ideas for next

Nothing here is agreed yet. All are Claude's suggestions unless marked, in the order Claude would build them.

| Idea | What it is | What it needs |
| --- | --- | --- |
| **1. Play against Preet** | Preet's own recorded game becomes the demo on the homepage and the score to beat. Nobody can copy that | A hidden record mode, and Preet playing a few games |
| **2. The cloth remembers** | Every visitor's shots leave a faint chalk trail. After months, the homepage is a drawing made by everyone who came | A small database, and care that it stays faint |
| **3. ConnectWise as a live incident** | The page opens on an alert at 3:00:00 and falls to 15:00 as you read what the agent did | Preet's story and photos |
| **4. The roguelike** *(Preet's original idea)* | Each cleared table offers a strange new rule: a magnetic 8 ball, a moving pocket. A hidden extra, never in a recruiter's way | A design of its own. v0's run mode is a starting point |

**Smaller touches**

- A page for each poster, so a shared link shows the friend's game before you try to beat it.
- A preview image for links shared on LinkedIn or WhatsApp. Worth doing before launch.
- Something for the Skills ball to become, if a good idea turns up.
- The potted ball rolls down the page's edge as you read, then becomes the full stop at the end.
- Drag the lamp to change the time of day, instead of tapping the cloth's name.

**Built, but not chosen for now** *(Preet)*: pool by post ([#6](https://github.com/PreetMax85/pool-portfolio/pull/6)) and the unfolding shot ([#7](https://github.com/PreetMax85/pool-portfolio/pull/7)).

## Ideas we dropped

Kept here so nobody has to rediscover why.

| Idea | Why not | Could it return? |
| --- | --- | --- |
| Three looks: 3D, 2D, pixel | They felt the same, and split the effort three ways | No. The four cloths give the variety |
| All fifteen balls, racked | Confusing on a first visit | Only inside the roguelike |
| A row of balls at the bottom | Clutter, and Preet disliked it | No |
| Score beads on a wire | Real pool history, but it's a row of balls again | No |
| One ball per project | A second game between a visitor and the work | No. It breaks rule 1 |
| Run mode and power-ups | The core game had to be good first | Yes, as the roguelike |
| Spin control | More to learn, more buttons | Yes, with the roguelike |
| "Play a shot for me" button | The demo and the Index already cover it | Unlikely |
| Music that adds an instrument for every ball potted | Preet liked the plain lounge more | Maybe |
| Arcade jingle when a page opens | Part of why the sound felt clunky | No |
| Pages that animate as you scroll | Our research found they put some hiring reviewers off | No |
| Points, levels, achievements | One designer built all of these into a portfolio, then removed them | No |
| Ready-made physics engines | They don't model cloth | No |
| [tailuge/billiards](https://github.com/tailuge/billiards) code | Good, but its GPL licence would have applied to this site too | No |
| The story of the inventor who asked for more prison time to keep playing | Great, but we found no solid source | If someone finds one |

## Skills worth trying

Marked from [superpowers](https://github.com/obra/superpowers), [Matt Pocock](https://github.com/mattpocock/skills), [Addy Osmani](https://github.com/addyosmani/agent-skills) and [Anthropic](https://github.com/anthropics/skills). Chosen from their descriptions. **None are installed or tested here.**

| When | Skill | What for |
| --- | --- | --- |
| **First, in the next chat** | `doubt-driven-development` (Addy) | A fresh look that argues with the decisions above |
| Before a big idea | `grill-me` (Matt) | Tough questions before anything is built |
| Trying a design | `prototype` (Matt) | A throwaway version to judge by feel |
| Visual work | `frontend-design` (Anthropic) | Avoiding the look of a template |
| A bug | `systematic-debugging` (superpowers) | Finding the cause before fixing |
| Before saying "done" | `verification-before-completion` (superpowers) | Proof first. It might have caught the silent sound |
| Before launch | `accessibility-engineering`, `performance-optimization`, `shipping-and-launch` (Addy) | The final checks |

**Skip installing whole collections.** They overlap, and superpowers asks Claude to look for a skill before every reply, which is heavy for a project this size.
