# abuxton.github.io

Source for [blog.abcdevelopment.co.uk](https://blog.abcdevelopment.co.uk), a
Jekyll site using the [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy)
theme.

## Branches

| Branch | Holds | Work here when… |
|--------|-------|-----------------|
| **`gh-pages`** | The site source: `_posts/`, `_tabs/`, `_config.yml`, `Gemfile`, `Makefile`, assets | Writing posts or changing the site. Branch from `gh-pages` and open PRs against `gh-pages`. |
| **`main`** (default) | The shared AI-agent environment (`.agents/`, `AGENTS.md`, `.github/copilot-instructions.md`, `skills-lock.json`), the canonical workflow files, and `CNAME` | Changing agent skills/instructions or CI workflows. |

`gh-pages` is a *source* branch, not generated output. GitHub Pages is set to
deploy from GitHub Actions: `pages-deploy.yml` checks out `gh-pages`, builds with
Bundler, and publishes `_site`.

`CNAME` (`blog.abcdevelopment.co.uk`) is kept on **both** branches for the
GitHub Pages custom domain. Keep the two copies identical.

## Workflows

- `pages-deploy.yml`: builds and deploys the site on every push to `gh-pages`
  (or run it manually from the Actions tab). The copy on `main` is canonical
  because manual runs need it on the default branch.
- `sync-pages-workflow.yml`: copies `pages-deploy.yml` from `main` to
  `gh-pages` when it changes, then dispatches a deploy.
- `sync-agent-environment.yml`: keeps `AGENTS.md`,
  `.github/copilot-instructions.md` and `skills-lock.json` identical on both
  branches. Edit them on either branch.

## Writing a post

```bash
git switch -c feature/my-post origin/gh-pages
make bundle-install
make new-post title="My Post"
make jekyll-serve          # http://localhost:4000
```

Ruby is pinned in `.ruby-version` on `gh-pages` (managed with rbenv).
