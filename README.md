# Pool portfolio

A portfolio you play. The whole screen is a pool table. Pot one of five balls and its section opens.

- Drag anywhere, pull back, let go. The ring around the cue ball closes at full power. Drag back to where you started to cancel.
- Keyboard: arrows aim and set power, space shoots, Shift is finer.
- **Index** lists every section for people who would rather read. Sections have links: `#projects`, `#work`, `#skills`, `#about`, `#contact`.

Plain HTML, CSS and ES modules. No build step.

    npm start      # any static server works
    npm test       # physics, and the opening shot on eight screen shapes

| File | What it holds |
| --- | --- |
| `js/content.js` | All text and links. Start here to edit. |
| `js/layout.js` | Table size per screen and where the balls start |
| `js/physics.js` | Simulation and aiming. Friction and power live in `K`. |
| `js/draw.js`, `js/balls.js` | Table, guide dots, power ring, cue, balls |
| `js/audio.js` | Every sound, synthesised. No audio files. |
| `js/live.js` | The working model inside each project, built from that repo's rules |
| `js/mood.js` | Four cloths that follow the visitor's clock |
| `js/poster.js` | Records a game and draws it as a poster |
| `js/post.js` | Pool by post: rules, and the link that carries a game |
| `js/postgame.js` | Pool by post: the small table on the Contact page |
| `js/main.js` | Input, game loop, section pages |

The first commit holds v0, with 3D and pixel looks and a roguelike run mode.

Why things are the way they are: [DECISIONS.md](DECISIONS.md).

MIT licensed. See [THIRD_PARTY.md](THIRD_PARTY.md) for credits.
