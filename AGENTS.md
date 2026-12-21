# Agent notes: wwm-gears

Static web app for planning Where Winds Meet gear stats, with saved profiles. Hosted on GitHub Pages from `main`: https://kucinghitam13.github.io/wwm-gears/

## Layout

- `index.html`: page structure, profile bar, martial art bar, gear grid, stat pool, and the dialog.
- `css/styles.css`: layout and theme (light/dark via `prefers-color-scheme`).
- `js/app.js`: all logic (profiles, stat rules, martial arts, storage, rendering).
- `README.md`: user-facing description. Keep it in sync with features.

## Constraints

- No build step and no dependencies. Keep it plain HTML, CSS and JS.
- All state lives in `localStorage` under the key `wwm-gears-profiles`. Do not add a server or any network calls that send user data.
- Do not use `window.prompt` or `window.confirm`. Use the in-page dialog (`openDialog`).
- Set user-supplied or stored text with `textContent`, never `innerHTML`.

## Where things are defined

- **Gear slots:** `GEAR_ROWS` and `GEAR_SLOTS` in `js/app.js`. Two rows of four: Primary, Secondary, Helm, Chestpiece / Disc, Pendant, Greaves, Bracer.
- **Stat rules:** `SLOT_RULES` in `js/app.js`. Each slot has `generic` (rows 2-5), `initial` (row 1), and optional `exclusive` pairs. Repeat limits are in `limitFor` and `countStat`. Validation is `isRowValid`; dropdown filtering is `optionsFor`.
- **Stat pool:** `STATS` is derived from `SLOT_RULES`. It lists every stat any gear can use.
- **Martial arts:** `MARTIAL_ARTS` in `js/app.js` (name, family, weapon). Primary and Secondary gear titles show the weapon, e.g. `Primary (Dual Blades)`.
- **Profiles:** each profile has `id`, `name`, `gears`, and `martialArts`. `normalizeProfile` is the only place stored data gets cleaned up. Run new fields through it.

## Verification

There is no test suite in the repo. Before committing:

- Run `node --check js/app.js`.
- Check any rule change against the rule logic in Node. The helpers are inside the IIFE, so extract them from the source text as in past checks.
- UI changes are not verified by tests. Say so if you could not open the page in a browser.

## Git and deployment

- Commit messages use Conventional Commits, e.g. `feat: Add xyz`, `fix: ...`, `docs: ...`.
- Pushing to `main` redeploys the live site. Do not force-push unless the user asks.
- The repo is public. Do not commit anything from `~/.secrets` or any token.
