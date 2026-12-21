# Agent notes: wwm-gears

Static web app for planning Where Winds Meet gear stats, with saved profiles. Hosted on GitHub Pages from `main`: https://kucinghitam13.github.io/wwm-gears/

## Layout

- `index.html`: page structure, profile bar, martial art bar, gear grid, stat pool, and the dialog. Loads the scripts below in order.
- `css/styles.css`: layout and theme (light/dark via `prefers-color-scheme`).
- `icons/`: favicon files (`favicon.ico`, 16/32px PNG, `apple-touch-icon.png`), linked from `index.html`. Same set as wwm-redeem-codes.
- `js/data/`: static game data, one file per topic (`gear-layout.js`, `martial-arts.js`, `stat-rules.js`).
- `js/core/`: logic without DOM access. `rules.js` (stat rules, dropdown options, validation), `profiles.js` (profile shape, normalizing, localStorage).
- `js/ui/`: reusable UI pieces. `dialog.js` (the in-page dialog), `art-picker.js` (the martial art dropdown with icons).
- `js/app.js`: wiring and rendering (grid, stat pool, profile bar, martial arts, toast).
- `assets/martial-arts/`: one icon per martial art, referenced from `js/data/martial-arts.js`. Files are PNG, except two WebP ones (`trialedge-spear.webp`, `peakwane-spear.webp`).
- `assets/paths/`: one logo per family (the band), shown on the left of each family heading in the dropdown. Referenced from `familyIcons` in `js/data/martial-arts.js`. Files are PNG, named after the family in lowercase with hyphens (e.g. `silkbind-jade.png`).
- `README.md`: user-facing description. Keep it in sync with features.

Everything shares one global, `window.WWM`. Each file adds its part (`WWM.data`, `WWM.rules`, `WWM.profiles`, `WWM.ui`). A file can only use what a file loaded before it defines, so keep the order in `index.html`.

## Constraints

- No build step and no dependencies. Keep it plain HTML, CSS and JS.
- Scripts are classic `<script>` tags, not ES modules. Modules fail under `file://`, and the README says to open `index.html` directly.
- Do not add JSON data loaded with `fetch`. It fails under `file://` for the same reason. If game data ever needs to be JSON, embed it as `<script type="application/json">` or generate the JS file from the JSON.
- All state lives in `localStorage` under the key `wwm-gears-profiles`. Do not add a server or any network calls that send user data.
- Do not use `window.prompt` or `window.confirm`. Use the in-page dialog (`openDialog`).
- Set user-supplied or stored text with `textContent`, never `innerHTML`.

## Where things are defined

- **Gear slots:** `js/data/gear-layout.js` (`rows`, `rowsPerGear`). Two rows of four: Primary, Secondary, Helm, Chestpiece / Disc, Pendant, Greaves, Bracer. `GEAR_SLOTS` is derived in `js/core/profiles.js`.
- **Stat rules:** `js/data/stat-rules.js` (`slotRules`). Each slot has `generic` (rows 2-5), `initial` (row 1), and optional `exclusive` pairs. The shared stat lists (`WEAPON_*`, `ACCESSORY_*`, `DEFENSE_*`, `LEG_ARMOR_INITIAL`) sit at the top of that file. Logic is in `js/core/rules.js`: repeat limits in `limitFor` and `countStat`, validation in `isRowValid`, dropdown filtering in `optionsFor`.
- **Stat pool:** `STATS` in `js/core/rules.js` is derived from `slotRules`. It lists every stat any gear can use.
- **Martial arts:** `js/data/martial-arts.js` (category, family, name, weapon, icon). The dropdown groups arts by category (Bamboocut, Bellstrike, Silkbind, Stonesplit), then by family. To add one, add a line there with its category and family, and put its icon in `assets/martial-arts/`. `artSlots` there maps the primary/secondary keys to gear slots. Primary and Secondary gear titles show the weapon, e.g. `Primary (Dual Blades)`.
- **Martial art dropdown:** `js/ui/art-picker.js`. It is a custom combobox, not a native `<select>`, because native selects cannot show icons. Keep it keyboard-accessible (ARIA select-only combobox pattern). Category headings fold with a mouse or touch click only; folding is not keyboard-operable yet. The same art cannot be both Primary and Secondary: each picker disables the other's choice (`setBlockedValue`, called from `syncArtBlocks` in `js/app.js`), and `normalizeProfile` clears a duplicate Secondary.
- **Profiles:** `js/core/profiles.js`. Each profile has `id`, `name`, `gears`, and `martialArts`. The order of `state.profiles` is the saved order. Tabs are drawn in that order, and drag-and-drop or Alt+Arrow reorders it through `moveProfile`. `normalizeProfile` is the only place stored data gets cleaned up. Run new fields through it. `STORAGE_KEY` is the storage format; changing it orphans saved profiles.
- **Dialog:** `js/ui/dialog.js` (`openDialog`).

## Verification

There is no test suite in the repo. Before committing:

- Run `node --check` on each changed file in `js/`.
- Check any rule change in Node. `js/data/*.js` and `js/core/rules.js` do not touch the DOM, so load them into a `vm` context with `window` set to the context, in the order in `index.html`, then call `window.WWM.rules`.
- UI changes are not verified by tests. Say so if you could not open the page in a browser. The martial art dropdown has not been checked in a browser yet.

## Git and deployment

- Commit messages use Conventional Commits, e.g. `feat: Add xyz`, `fix: ...`, `docs: ...`.
- Pushing to `main` redeploys the live site. Do not force-push unless the user asks.
- The repo is public. Do not commit anything from `~/.secrets` or any token.
