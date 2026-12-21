# Copilot Instructions

## Project Overview

This is a Jekyll-based personal blog hosted on GitHub Pages at `blog.abcdevelopment.co.uk`. It uses the **Chirpy** theme (`cotes2020/jekyll-theme-chirpy` v7.x) and is deployed via GitHub Actions (`/.github/workflows/pages-deploy.yml`) — not via the `github-pages` gem, because Chirpy is not on the GitHub Pages safe-list.

The project is structured with a Makefile for task automation, and Ruby gems are managed via Bundler. Blog content lives in `_posts/`, navigation tabs in `_tabs/`.

## Instructions

- Defer to [`./AGENTS.md`](../AGENTS.md) as the authoritative repository
  guidance for project workflows, post creation, branch usage, and validation.
  Follow these instructions as a concise supplement; when they conflict,
  `AGENTS.md` takes precedence.
- For any code changes, follow the **Plan → Tasks → Implementation** workflow outlined in `AGENTS.md`.
- Use the Makefile for all build, serve, and maintenance tasks. Refer to `AGENTS.md` for available commands and their usage.
- When creating new posts, use the `make new-post` target to scaffold the file with correct front matter.
- For AI-co-authored posts, pass both `agent` and `agent_url` to `make new-post`
  so the required visible `🤖` AI co-author attribution is scaffolded.
- Adhere to the post front matter convention below for consistency across blog entries.
- Write posts in the author's voice: Northern, English (UK), humorous and
  slightly self-deprecating, with no forced dialect and no invented personal
  details. See the **Voice** section in `AGENTS.md`.
- Treat `gh-pages` as the site source branch. Create content branches from it
  and target it with pull requests; GitHub Actions builds and deploys the
  site after merge.

## Build & Serve Commands

All common tasks are managed via `make`. Run `make` (or `make help`) to see all available targets.

```sh
# Install Ruby gems
make bundle-install

# Build the static site into _site/
make jekyll-build

# Serve locally with livereload at http://localhost:4000
make jekyll-serve

# Pass extra Jekyll flags (e.g. render draft posts)
make jekyll-serve JEKYLL_OPTS="--drafts"

# Clean the built site
make jekyll-clean

# Print Ruby/Bundler environment info
make ruby-info
```

Always use `bundle exec` (or `make` targets) rather than calling `jekyll` directly — the Makefile handles this automatically via `with_bundle`.

Ruby version is pinned to **3.3.13** in `.ruby-version`. The Makefile auto-detects `rbenv` or `rvm` and activates the correct version.

## Creating New Posts

```sh
make new-post title="My Post Title"
# With an explicit slug:
make new-post title="My Post Title" slug="my-post-slug"
# With categories and tags (comma-separated; empty arrays if omitted):
make new-post title="My Post Title" categories="ai, development" tags="agents, claude-code"
# With an AI co-author attribution:
make new-post title="My Post Title" agent="GitHub Copilot" agent_url="https://github.com/features/copilot"
```

This scaffolds a file in `_posts/YYYY-MM-DD-slug.md` with the correct front matter.
When `agent` and `agent_url` are supplied, it also adds a visible attribution
block that must remain in the post.

## Architecture

- `_config.yml` — site-wide settings (title, Chirpy options, plugins, etc.)
- `_posts/` — blog posts as Markdown with Jekyll front matter
- `_tabs/` — Chirpy navigation tab pages: `about.md`, `archives.md`, `categories.md`, `tags.md`
- `CNAME` — sets the custom domain for GitHub Pages
- `common/` — shared Makefile library (not site content):
  - `common/mk/core.mk` — entry point; includes the three mk modules below
  - `common/bin/jekyll.mk` — Jekyll-specific targets
  - `common/bin/ruby.mk` — Ruby/Bundler helpers and callable `make` functions
  - `common/bin/git.mk` — Git/GitHub CLI helpers
- `Makefile` at repo root includes `common/mk/core.mk` to expose all targets
- `.github/workflows/pages-deploy.yml` — GitHub Actions workflow that builds and deploys the site
- `skills-lock.json` — locks Claude/agent skill versions; do not edit manually

## Post Front Matter Convention

```yaml
---
layout: post
title: "Post Title"
date: YYYY-MM-DD HH:MM:SS +0000
categories: [main-category, sub-category]   # max 2 levels for Chirpy
tags: [tag1, tag2, tag3]
---
```

Use `layout: post` for blog entries. Chirpy renders `categories` as a breadcrumb (max 2 recommended) and `tags` as clickable taxonomy links. Both must be YAML arrays.

## Code Blocks

Write code as fenced Markdown blocks with a language identifier (` ```bash `, ` ```hcl `, ` ```python `, ` ```text `). Never hand-write `<pre>`, `<pre class="code-block">` or `<div class="highlight">` HTML in posts: it bypasses Rouge and Chirpy's styling.

If code blocks lose line breaks, indentation or padding, fix `_config.yml`, not the post. Chirpy requires the `kramdown:` block with `syntax_highlighter_opts.block.line_numbers: true`; without it the theme strips the `<pre>` wrapper from every code block. Verify with `make jekyll-build`.
