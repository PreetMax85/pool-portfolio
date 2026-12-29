# Pool portfolio

Preet Jain's portfolio as a playable pool table. Plain HTML, CSS and ES modules: no build step.

- **Table**: pot a ball to open a project, job or skill. Every ball can also be opened from the tray.
- **Run**: a three-table billiards roguelike with score targets and power-ups named after real skills.
- **Just read it**: the same content as a normal page.
- **Looks**: 3D, top-down and pixel. They share one simulation and can be switched mid-shot.

## Run it

    npm start      # any static server works
    npm test       # physics, blocked pockets, power-ups, and simulated win rates

## Where things are

| File | What it holds |
| --- | --- |
| `js/content.js` | All text, links and power-up descriptions. Start here to edit. |
| `js/run.js` | Run mode rules, targets and scoring |
| `js/physics.js` | Simulation, aim prediction, auto player |
| `js/look-3d.js`, `js/look-2d.js`, `js/look-pixel.js` | The three looks. Each has `resize`, `draw`, `project`, `unproject`. |
| `js/main.js` | Input, game loop, cards, navigation |

To keep a single look, trim `LOOKS` and `makers` in `js/main.js` and the switch in `index.html`.

## Credits

Three.js 0.186.1 (MIT, `vendor/`), tree-shaken. Schibsted Grotesk, Pixelify Sans and VT323 (SIL Open Font License).
