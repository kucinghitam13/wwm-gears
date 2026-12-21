# WWM Gear Set Planner

A static web page for planning Where Winds Meet gear stats. It has 8 gears, each with up to 5 stat rows, and a stat pool on the right.

Live site: https://kucinghitam13.github.io/wwm-gears/

## Usage

- **Profiles:** each profile is a tab. Click a tab to switch to it. Drag a tab onto another tab to move it there, or select a tab and press Alt+Left or Alt+Right to move it one place. The order is saved.
  - **Add:** the **+** at the end of the tabs creates a profile.
  - **Rename:** double-click the selected tab, type the new name, then press Enter or click away. Escape cancels. F2 also works on a focused tab.
  - **Delete:** the **×** on the selected tab deletes it after a confirmation. The last profile can't be deleted, so its × is hidden.
  - **Clone:** the **Clone** button copies the selected profile.
- **Martial arts:** pick a **Primary** and a **Secondary** martial art. The list is grouped by category (Bamboocut, Bellstrike, Silkbind, Stonesplit) and then by family. Click a category to fold or unfold it. An art chosen for Primary is greyed out in Secondary, and the reverse. Each option shows its icon. The gear titles then show the weapon, e.g. `Primary (Dual Blades)`.
- **Gears:** pick a stat in each row's dropdown and enter its value. Values accept one decimal place (for example `76.1`).
- **Stat pool:** for each stat, **Count** is how many gear rows use it and **Total** is the sum of the values entered.
- **Saving:** every change is saved automatically in this browser's `localStorage`. Nothing is sent to a server, so profiles stay on the device and browser where they were made.

## Stat rules

- Each gear has a list of allowed stats. Helm and Chestpiece, Greaves and Bracer, Pendant and Disc, and the two weapons each have their own list.
- The first row is the **initial stat**. It has its own, shorter list of allowed stats.
- A stat can appear at most once per gear, except the initial stat, which can appear twice.
- A choice that breaks a rule is shown with a red border. The value is kept so you can fix it.

The rules are defined in `js/data/stat-rules.js` (`slotRules`).

## Project layout

```
index.html              page structure
css/styles.css          layout and theme (follows light/dark mode)
assets/martial-arts/    icon for each martial art
js/data/                game data: gear layout, martial arts, stat rules
js/core/                stat rule logic and profile storage (no DOM)
js/ui/dialog.js         in-page dialog
js/ui/art-picker.js     martial art dropdown with icons
js/app.js               rendering and page wiring
```

No build step or dependencies are needed. Open `index.html` in a browser, or serve the folder with any static file server.

## Deployment

GitHub Pages serves the `main` branch from the root folder. Each push to `main` updates the live site after a short build.
