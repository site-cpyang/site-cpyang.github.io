# site-cpyang.github.io — Hugo version (archived)

This branch preserves the Hugo / Wowchemy (Academic theme) version of the site,
as deployed at `main@9a4ae3c`, before the redesign.

| Path | What it is |
| --- | --- |
| repo root | blogdown + Hugo source: `config/`, `content/`, `assets/`, `themes/` (Wowchemy modules are vendored under `themes/github.com/`) |
| `public/` | The built site, exactly as it was deployed |

To rebuild, use Hugo extended 0.120.4: run `blogdown::build_site()` in R, or `hugo` from the repo root.
Hugo's `resources/` cache and the R package library (`renv/library/`) are not committed.
