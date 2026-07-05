# A little birthday website 🎀

A single-page, vanilla HTML/CSS/JS birthday experience. No frameworks, no build step — just open `index.html`, or deploy the folder as-is to GitHub Pages.

## Structure

```
birthday-website/
├── index.html          all 13 pages, as sections inside one app shell
├── style.css           design tokens, layout, animations
├── script.js           page flow, interactions, particle effects
├── assets/
│   ├── photos/
│   │   ├── gift1.jpg    → shown in Gift Box 1
│   │   ├── gift2.jpg    → shown in Gift Box 2
│   │   └── gift3.jpg    → shown in Gift Box 3
│   ├── icons/           (empty — reserved for future custom icons)
│   └── doodles/         (empty — reserved for future custom doodles)
└── README.md
```

## Running locally

Just double-click `index.html`, or serve the folder with any static server, e.g.:

```
npx serve .
```

## Deploying to GitHub Pages

1. Create a new repository and push this entire `birthday-website` folder to it (the contents, not a nested folder — `index.html` should sit at the repo root, or inside `/docs` if you prefer that Pages source).
2. In the repo settings → **Pages**, set the source to the branch/folder containing `index.html`.
3. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Customising

- **Passcode**: change `CORRECT_PIN` near the top of `script.js`.
- **Letter text**: edit `LETTER_TEXT` in `script.js`.
- **Reasons cards**: edit the `REASONS` array in `script.js`.
- **Gift photos**: replace the files inside `assets/photos/` — keep the same filenames (`gift1.jpg`, `gift2.jpg`, `gift3.jpg`) or update the `GIFTS` object in `script.js` to point elsewhere.
- **Relationship start date** (Page 12's live counter): edit `getStartDate()` in `script.js`.
- **Heart animation (Page 5)**: this section was intentionally left as a placeholder (`#heartPlaceholder` in `index.html`). Drop your own animation/code where that block is, and remove the dashed border in `style.css` (`.heart-placeholder`) once you do.

## Performance notes

- All continuous motion (confetti, fireworks, shooting stars) runs on `requestAnimationFrame` and stops itself once particles expire — nothing runs forever in the background.
- The floating decorative emoji layer spawns on a fixed interval and each element removes itself from the DOM after its animation ends, so there's no unbounded growth.
- Only the active page is interactive/visible; inactive pages are `visibility:hidden` and `pointer-events:none` so they cost nothing at rest.
- Images are pre-compressed and served at sensible dimensions for web.

Enjoy! 💌
