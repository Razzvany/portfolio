# Benjamin Ghajiga: portfolio

My portfolio site, live at [benjamin-ghajiga.vercel.app](https://benjamin-ghajiga.vercel.app).

It's plain HTML, CSS and JavaScript, with no framework or build step.

## Run it

```shell
python3 -m http.server 4173
```

Then open http://127.0.0.1:4173.

## Files

- `index.html`: all the page content
- `style.css`: styles, with the dark and light theme colours at the top
- `script.js`: loading screen, project filter, search menu (Ctrl K), question box and theme switch
- `assets/`: images, film and fonts
- `projects/` and `sitemap.xml`: one page per project, so each can be found on Google. After changing a project card in `index.html`, run `python3 tools/build-projects.py` to rewrite them

The question box uses prewritten answers matched by keyword. Edit them in the `answers` list in `script.js`.

The Geist and Geist Mono fonts are licensed under the [SIL Open Font License](assets/fonts/OFL.txt).

## Deploy

Vercel publishes every push to `main`.
