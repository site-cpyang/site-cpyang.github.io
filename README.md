# site-cpyang.github.io

Personal site of Chao Péter Yang, served by GitHub Pages from the root of `main`.
The pages are plain HTML generated from one content file; there is nothing to install.

## Updating the site

1. Edit `src/content.js` (news, publications, experience and so on). The comments at its top explain the format.
2. Run `npm run build` (Node 18 or newer). This rewrites the HTML pages at the repository root.
3. Preview with `npm run serve` and open the address it prints (normally http://localhost:4000/; it moves to the
   next port if another program holds that one).
4. Commit everything, including the regenerated pages, and push `main`. GitHub Pages publishes it within a few minutes.

To change the CV, add the PDF to `uploads/` and point `cv` in `src/content.js` at it.

## What is where

- `src/content.js`: all text and links
- `src/render.js`: page templates
- `src/build.js`: writes `index.html`, `publications/`, `projects/`, `experience/`, `education/`, `hobbies/`, `404.html`,
  redirect pages for addresses of the old site (`publication/…`, `project/…`), `sitemap.xml` and `robots.txt`;
  `src/generated.json` lists what it wrote
- `src/serve.js`: local preview server
- `assets/`: stylesheet, script, photo, logos and icons
- `uploads/`: CVs; older ones stay so existing links to them keep working
- `.nojekyll`: tells GitHub Pages to publish the files exactly as they are, without running Jekyll

The previous version of the site (Hugo + Wowchemy, source and build) is archived on the `hugo` branch.
