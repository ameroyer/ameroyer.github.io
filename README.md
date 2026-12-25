[Live at ameroyer.github.io](https://ameroyer.github.io/)

My personal webpage: papers, portfolio, stickers and CV on one page, plus an archive of old paper reading notes. Built with [Astro](https://astro.build).

```bash
npm ci
npm run dev
```

- **Papers:** one file each in `src/content/publications`. `selected: true` shows it by default.
- **Portfolio:** one file each in `src/content/portfolio`. `kind` is `tool`, `explainer` or `quest` (Side Quests); tools can carry `label: CuteAI`.
- **Stickers:** cut out a drawing with `scripts/make_sticker.py`, then add a line to `src/data/stickers.ts`. `back` puts a second drawing on the other side.
- **Magical girl extras:** switch them off with `magic = false` in `src/data/site.ts`.
