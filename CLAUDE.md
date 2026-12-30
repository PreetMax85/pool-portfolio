# Pool portfolio

Preet Jain's portfolio, played as a game of pool. Read `DECISIONS.md` before changing design, controls, copy or sound: it says what was chosen, why, and by whom. It also lists ideas for next and ideas already dropped, so check there before suggesting something.

## Rules
- One pot and you're reading. Never add a step between a visitor and the work.
- Minimal and flat. No ball tray, no extra buttons.
- Phone and laptop matter equally. Check both.
- No text may overlap other text or sit under a ball.
- Claims about projects must match their repos.
- Preet writes the ConnectWise story. Don't draft it for them.
- Don't start a local server unless Preet asks. The checks below read files from disk.

## Checks
- `npm test`: physics, sounds and songs.
- `node tools/labels.cjs`: label placement on 7,500 random layouts. `bad`, `ctrl` and `off` must be 0; `pair` and `ball` at most a few. It also checks the demo's drag marker, which must say `all clear`.
- `node tools/music.cjs`: renders all three songs and checks for clipping, gaps, ticks and uneven loudness. Must end in `ok`.
- `node tools/shot.cjs`: a touch shot at 48 kHz. Saves screenshots to the temp folder; look at them.
- The `tools/` checks need Playwright and Chromium, which Claude's cloud sessions already have.

## Keep up to date
When a decision changes, edit its entry in `DECISIONS.md` and mark who decided: Preet, Both or Claude.
