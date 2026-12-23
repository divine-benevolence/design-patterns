# CLAUDE.md: Design Patterns guide

Instructions for any assistant (or person) editing this repository.

## Standing rules from the owner

1. **The last page is always the references page.** `sources.md` stays the final entry of `_data/nav.yml`. It is
   generated from `_data/sources.yml`; add a source there and its id to the `src` list of the page that uses it.
2. **The appearance selector is a paint-palette icon, icon only.** Never a label, never "Aa".
3. **Content comes first.** Every chapter has at least one figure or live lab that explains something, a
   "Check yourself", a summary for a ten-year-old with something to try, and its sources.
4. **Nothing appears out of nowhere.** The Big Picture comes first. New terms go in `_data/glossary.yml`.
5. **Numbers are honest.** A number is computed by `assets/js/core.js`, printed by a snippet that ran, or cited.
   Makers' figures about their own systems are called reports. Made-up numbers in a lab are called made up.
6. **Plain words.** Short sentences, no hype, no emoji, no small capital labels over headings.
7. **Every pattern has a "Leave it when".** A seam costs something.

## Build and check

```bash
bundle exec jekyll build --baseurl /design-patterns       # LC_ALL=C.UTF-8
node tools/test_core.js                                   # lab arithmetic, the Swatch Book, numbers quoted in chapters
python3 tools/check_site.py                               # structure, ids, links, sources-last, palette icon
python3 tools/run_snippets.py --check                     # Python examples print what the page shows
node tools/shoot.js http://localhost:4000/design-patterns # render every page at two widths (Playwright)
```

`run_snippets.py` runs a `python` block that is followed at once by a `text` block. It needs the packages in
`tools/requirements.txt` (PyTorch on a processor is enough). A computed number in a chapter is followed by a hidden
check, `<!--n:expression=value-->`, which `test_core.js` evaluates (`C` is `core.js`).

## Layout

- One idea carries the guide: a pattern tells you where to cut, so that a change touches one piece.
- Pages are Markdown with front matter: `sw` (the swatch across the top), `title, tease, dek, hero, quiz, ten, try, src`.
- `_data/patterns.yml` is the Swatch Book (fields explained at its top). Each id has a motif on a 40 × 40 tile in
  `assets/js/swatch.js` that shows how the pattern works, and `w` says in words what it shows.
- `assets/js/jacket.js`: the 21-line script, the twelve pieces and the changes, used by the home page and the Big Picture
  (`bigpic.js`). The script was run; keep it running if you edit it.
- `assets/js/figs.js`: figures (`V.fig`) and labs (`V.lab`); `cutlab` makes a before-and-after lab from data.
  `labs.md` lists every lab; add a new one there too.
- `assets/js/viz.js`, `kit.js`, `assets/css/kit.css` are shared with sibling guides; `site.css` is this guide's identity:
  denim, orange topstitch, pinked cloth, Young Serif and Andada. `warmth.js` is shared byte for byte.
- File names are URLs. Keep them.

## Footer bar and search tags

- `assets/js/footbar.js` adds Star, Bookmark, Share, Cite and the visitor count after the feedback link. The file is the same
  in every guide: change it everywhere at once.
- `_includes/seo.html` writes the canonical address, preview card and citation tags. The preview picture is
  `assets/social.png` (1200 × 630, a screenshot of the home page): retake it after a redesign.
