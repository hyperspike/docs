# Hyperspike Docs

The source of [docs.hyperspike.io](https://docs.hyperspike.io), built with [Hugo](https://gohugo.io).

The docs themselves live in each project's repository, so edit them there:

| Site | Source |
|---|---|
| `/valkey-operator/` | [`docs/`](https://github.com/hyperspike/valkey-operator/tree/main/docs) |
| `/forge-operator/` | [`docs/`](https://github.com/hyperspike/forge-operator/tree/main/docs) |
| `/pivot/` | [`README.md`](https://github.com/hyperspike/pivot/blob/main/README.md), `TUTORIAL.md` and `docs/` |
| `/crucible/` | [`docs/`](https://github.com/hyperspike/crucible/tree/main/docs) |
| `/gitdb/` | [`docs/`](https://github.com/hyperspike/gitdb/tree/main/docs) |
| `/hagane/` | [`docs/`](https://github.com/hyperspike/hagane/tree/main/docs) |

```sh
./fetch.sh    # get the latest docs into src/
hugo server   # preview at http://localhost:1313
```

- `hugo.toml`: which files are published, and where
- `data/projects.toml`: the menu. A new page is listed under "More" until it's added here. Removing or renaming a page that's listed here fails the build, so update this file too.
- `layouts/_markup/render-link.html`: turns relative links into links to pages here, or to GitHub for files that aren't published. A link to a missing file prints a warning.
- `layouts/home.json`: the search index, with one entry for each heading. `assets/js/search.js` downloads it when someone uses the search box, and searches it in their browser.

GitHub Actions publishes the site on each push to `main`, and once a day to pick up changes in the projects. To publish sooner, run the `pages` workflow by hand. GitHub turns off the daily run after 60 days without activity in this repository; turn it back on from the Actions tab.

The site is on GitHub Pages. DNS needs a `CNAME` record from `docs.hyperspike.io` to `hyperspike.github.io`.
